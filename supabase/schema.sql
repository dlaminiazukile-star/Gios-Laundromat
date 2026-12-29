-- =====================================================================
-- Gio's Laundromat - Supabase schema
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- It is safe to run more than once.
-- =====================================================================

-- ---------- tables ----------
create table if not exists public.orders (
  id          text primary key,
  phone_key   text not null default '',
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.subscriptions (
  membership_number text primary key,
  data              jsonb not null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.rate_limits (
  rl_key text not null,
  ts     timestamptz not null default now()
);
create index if not exists rate_limits_idx on public.rate_limits (rl_key, ts);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ---------- lock everything down (row level security) ----------
alter table public.orders        enable row level security;
alter table public.subscriptions enable row level security;
alter table public.rate_limits   enable row level security;
alter table public.admin_users   enable row level security;

revoke all on public.orders, public.subscriptions, public.rate_limits, public.admin_users from anon;
revoke all on public.rate_limits, public.admin_users from authenticated;
grant select, insert, update, delete on public.orders, public.subscriptions to authenticated;

-- ---------- helpers ----------
create or replace function public.digits(s text) returns text
language sql immutable as $$ select regexp_replace(coalesce(s, ''), '\D', '', 'g') $$;

create or replace function public.phone_key(s text) returns text
language sql immutable as $$ select right(public.digits(s), 9) $$;

create or replace function public.safe_num(j jsonb, k text, lo numeric, hi numeric) returns numeric
language plpgsql immutable as $$
declare v numeric;
begin
  begin v := (j ->> k)::numeric; exception when others then v := 0; end;
  if v is null then v := 0; end if;
  return least(greatest(v, lo), hi);
end $$;

create or replace function public.pick(j jsonb, keys text[]) returns jsonb
language sql immutable as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
  from jsonb_each(j) e where e.key = any (keys)
$$;

create or replace function public.client_ip() returns text
language sql stable as $$
  select coalesce(
    nullif(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1), ''),
    'unknown')
$$;

create or replace function public.rate_check(bucket text, max_hits int, window_secs int) returns void
language plpgsql security definer set search_path = public as $$
declare k text := bucket || ':' || public.client_ip(); c int;
begin
  select count(*) into c from public.rate_limits
   where rl_key = k and ts > now() - make_interval(secs => window_secs);
  if c >= max_hits then
    raise exception 'Too many requests. Please wait a few minutes and try again.';
  end if;
  insert into public.rate_limits (rl_key, ts) values (k, now());
  if random() < 0.02 then
    delete from public.rate_limits where ts < now() - interval '1 day';
  end if;
end $$;
revoke execute on function public.rate_check(text, int, int) from public, anon, authenticated;

-- keep phone_key and updated_at correct on every write
create or replace function public.orders_before_write() returns trigger
language plpgsql as $$
begin
  new.phone_key := public.phone_key(new.data ->> 'phone');
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists orders_before_write on public.orders;
create trigger orders_before_write before insert or update on public.orders
  for each row execute function public.orders_before_write();

create or replace function public.subs_before_write() returns trigger
language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists subs_before_write on public.subscriptions;
create trigger subs_before_write before insert or update on public.subscriptions
  for each row execute function public.subs_before_write();

-- ---------- admin check ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid())
$$;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "admin full access orders" on public.orders;
create policy "admin full access orders" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin full access subscriptions" on public.subscriptions;
create policy "admin full access subscriptions" on public.subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- public: customer places an order ----------
create or replace function public.create_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  o jsonb; items jsonb := '[]'::jsonb; it jsonb; ph jsonb; photos jsonb := '[]'::jsonb;
  sid text; pairs numeric := 0; all_shoe boolean := true;
  oid text; tries int := 0; mn text;
  nm text; tel text; addr text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'Invalid order.'; end if;
  if length(p::text) > 10000000 then raise exception 'Order is too large.'; end if;
  perform public.rate_check('order', 8, 3600);

  nm   := btrim(coalesce(p ->> 'customerName', ''));
  tel  := btrim(coalesce(p ->> 'phone', ''));
  addr := btrim(coalesce(p ->> 'address', ''));
  if nm = '' or length(nm) > 100 then raise exception 'Please enter your name.'; end if;
  if length(public.digits(tel)) not between 9 and 15 then raise exception 'Please enter a valid phone number.'; end if;
  if addr = '' or length(addr) > 300 then raise exception 'Please enter your address.'; end if;
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 30 then
    raise exception 'Please choose at least one service.';
  end if;
  if coalesce(p ->> 'privacyAcceptedAt', '') = '' then
    raise exception 'Please accept the Privacy Policy to place an order.';
  end if;

  for it in select * from jsonb_array_elements(p -> 'items') loop
    if jsonb_typeof(it) <> 'object' then continue; end if;
    sid := left(coalesce(it ->> 'serviceId', ''), 60);
    if sid not like 'shoe-spa%' then all_shoe := false; end if;
    pairs := pairs + public.safe_num(it, 'quantity', 0, 500);
    items := items || jsonb_build_array(jsonb_build_object(
      'serviceId', sid,
      'serviceName', left(coalesce(it ->> 'serviceName', ''), 120),
      'quantity', public.safe_num(it, 'quantity', 0, 500),
      'unitPrice', public.safe_num(it, 'unitPrice', 0, 20000),
      'unit', left(coalesce(it ->> 'unit', ''), 20),
      'total', public.safe_num(it, 'total', 0, 100000)));
  end loop;
  if jsonb_array_length(items) = 0 then raise exception 'Please choose at least one service.'; end if;
  if all_shoe and pairs < 2 then raise exception 'Shoe Spa bookings need a minimum of 2 pairs of shoes.'; end if;

  if jsonb_typeof(p -> 'shoePhotos') = 'array' then
    for ph in select * from jsonb_array_elements(p -> 'shoePhotos') limit 6 loop
      if jsonb_typeof(ph) = 'object'
         and coalesce(ph ->> 'dataUrl', '') like 'data:image/%'
         and length(ph ->> 'dataUrl') <= 2500000 then
        photos := photos || jsonb_build_array(jsonb_build_object(
          'id', left(coalesce(ph ->> 'id', ''), 60),
          'dataUrl', ph ->> 'dataUrl',
          'fileName', left(coalesce(ph ->> 'fileName', ''), 120),
          'notes', left(coalesce(ph ->> 'notes', ''), 500)));
      end if;
    end loop;
  end if;

  o := public.pick(p, array[
    'email','suburb','city','pickupDate','pickupTimeSlot','specialInstructions','createdAt','estimatedDelivery',
    'isExpress','paymentMethod','timeline','isFirstTimeCustomer','memberNumber','membershipTier',
    'isMemberBooking','memberKgCovered','memberOverageKg','memberOverageFee','privacyAcceptedAt',
    'marketingConsent','marketingConsentAt']);

  o := o || jsonb_build_object(
    'customerName', nm, 'phone', tel, 'address', addr, 'items', items,
    'subtotal', public.safe_num(p, 'subtotal', 0, 100000),
    'deliveryFee', public.safe_num(p, 'deliveryFee', 0, 100000),
    'expressFee', public.safe_num(p, 'expressFee', 0, 100000),
    'total', public.safe_num(p, 'total', 0, 100000),
    -- customers can never self-issue invoices, weigh, or mark an order paid
    'status', 'new_request', 'paymentStatus', 'outstanding', 'isWeighed', false, 'invoiceIssued', false);
  if jsonb_array_length(photos) > 0 then o := o || jsonb_build_object('shoePhotos', photos); end if;

  -- the server decides whether the proposed order id is usable
  oid := coalesce(p ->> 'id', '');
  if oid !~ '^[A-Za-z0-9-]{4,30}$' or exists (select 1 from public.orders where id = oid) then
    oid := null;
    while oid is null and tries < 20 loop
      tries := tries + 1;
      oid := 'GIO-' || (case when tries > 8 then floor(random() * 900000 + 100000) else floor(random() * 9000 + 1000) end)::int::text;
      if exists (select 1 from public.orders where id = oid) then oid := null; end if;
    end loop;
    if oid is null then raise exception 'Could not create order. Please try again.'; end if;
  end if;
  o := o || jsonb_build_object('id', oid);

  insert into public.orders (id, data) values (oid, o);

  -- count the booking against the member plan (done here so it cannot be faked)
  mn := upper(coalesce(o ->> 'memberNumber', ''));
  if mn <> '' then
    update public.subscriptions
       set data = jsonb_set(data, '{usedBookingsCount}',
                            to_jsonb(coalesce((data ->> 'usedBookingsCount')::int, 0) + 1))
     where membership_number = mn;
  end if;

  return o;
end $$;

-- ---------- public: track an order (needs order number AND the phone used) ----------
create or replace function public.track_order(p_id text, p_phone text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare oid text; r record;
begin
  perform public.rate_check('track', 15, 600);
  oid := ltrim(upper(btrim(coalesce(p_id, ''))), '#');
  if oid ~ '^\d{3,6}$' then oid := 'GIO-' || oid; end if;
  if oid = '' or length(public.phone_key(p_phone)) < 9 then return null; end if;
  select o.data, o.phone_key into r from public.orders o where o.id = oid;
  if not found or r.phone_key <> public.phone_key(p_phone) then return null; end if;
  return r.data - 'shoePhotos';
end $$;

-- ---------- public: join a membership ----------
create or replace function public.sub_signup(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s jsonb; num text; tries int := 0;
begin
  if p is null or jsonb_typeof(p) <> 'object' or length(p::text) > 20000 then raise exception 'Invalid request.'; end if;
  perform public.rate_check('signup', 5, 3600);
  if btrim(coalesce(p ->> 'customerName', '')) = '' or length(public.digits(p ->> 'phone')) < 9 then
    raise exception 'Please enter your name and phone number.';
  end if;
  loop
    tries := tries + 1;
    num := 'GIO0' || floor(random() * 9000 + 1000)::int::text;
    exit when not exists (select 1 from public.subscriptions where membership_number = num);
    if tries > 20 then raise exception 'Could not create membership. Please try again.'; end if;
  end loop;
  s := p || jsonb_build_object(
    'membershipNumber', num, 'usedKg', 0,
    'remainingKg', public.safe_num(p, 'totalKgAllowance', 0, 1000),
    'usedBookingsCount', 0, 'overageKgUsed', 0, 'overageCharges', 0);
  insert into public.subscriptions (membership_number, data) values (num, s);
  return s;
end $$;

-- ---------- public: check a membership number (no contact details returned) ----------
create or replace function public.member_lookup(p_number text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n text; m jsonb;
begin
  perform public.rate_check('member', 30, 600);
  n := upper(regexp_replace(coalesce(p_number, ''), '[^A-Za-z0-9]', '', 'g'));
  if n <> '' and n not like 'GIO%' then n := 'GIO' || n; end if;
  select s.data into m from public.subscriptions s where s.membership_number = n;
  if m is null then return null; end if;
  return (m - 'notes' - 'paymentMethod') || jsonb_build_object(
    'customerName', split_part(btrim(coalesce(m ->> 'customerName', '')), ' ', 1),
    'phone', '', 'email', '', 'address', '');
end $$;

-- ---------- who may call what ----------
revoke execute on function public.create_order(jsonb)       from public;
revoke execute on function public.track_order(text, text)   from public;
revoke execute on function public.sub_signup(jsonb)         from public;
revoke execute on function public.member_lookup(text)       from public;
grant  execute on function public.create_order(jsonb)       to anon, authenticated;
grant  execute on function public.track_order(text, text)   to anon, authenticated;
grant  execute on function public.sub_signup(jsonb)         to anon, authenticated;
grant  execute on function public.member_lookup(text)       to anon, authenticated;

-- =====================================================================
-- AFTER running this file, create the admin login (see SUPABASE_SETUP.md):
--   1. Authentication > Users > Add user (email + password, tick "Auto confirm")
--   2. Run:  insert into public.admin_users (user_id)
--            select id from auth.users where email = 'YOUR-ADMIN-EMAIL';
-- =====================================================================
