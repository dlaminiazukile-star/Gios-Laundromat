# Supabase setup (shared orders + admin login)

Customer orders are saved in your Supabase database, so every order shows up in the admin portal on any
device. The website itself stays a normal static site, so it can be hosted anywhere (GitHub Pages, Hostinger,
Domains.co.za, Netlify...). No PHP is needed.

## 1. Create the project
1. Sign up at https://supabase.com and click **New project** (pick a region close to South Africa if offered, set a strong
   database password and keep it somewhere safe).
2. Wait until the project finishes setting up.

## 2. Create the tables and security rules
1. Open **SQL Editor > New query**.
2. Paste the whole contents of `supabase/schema.sql` and click **Run**. It is safe to run again later.
   If it shows an error, send me the exact message and the line it mentions.

## 3. Create your admin login
1. **Authentication > Users > Add user > Create new user.** Enter the admin email (any email you can keep, for example the
   Gmail you use now - you can change it later), choose the admin password, and tick **Auto Confirm User**.
2. Back in **SQL Editor**, run this (use the same email):
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'YOUR-ADMIN-EMAIL';
   ```
3. **Authentication > Providers > Email**: switch **off** "Allow new users to sign up" (**Authentication > Sign In / Providers**
   in newer dashboards). This stops strangers creating accounts. Even if someone did, only users listed in `admin_users`
   can see any orders.

## 4. Put the project keys into the website
**Project Settings > API** shows the **Project URL** and the **anon public** key. Put them in a `.env` file next to `package.json`:

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ADMIN_EMAIL=the-email-you-used-in-step-3
```
(`.env.example` lists every setting, including the EmailJS ones.)

- The anon key is designed to be public; the security comes from the rules in step 2.
- **Never** use the `service_role` key anywhere in this project.
- GitHub Pages: add the same three names as repository **Variables** (Settings > Secrets and variables > Actions > Variables).
- These values are baked in when the site is built, so they must exist **before** `npm run build`.

## 5. Build and deploy
`npm install`, then `npm run build`, then upload the contents of `dist` to your host (or push to GitHub for Pages).

## 6. Test
1. Place a test order on the site (use your own phone number).
2. Open `yoursite/#admin` and log in with the admin password. The order should be in the pipeline.
   The admin screen refreshes by itself every 20 seconds.
3. In Track Order, enter the order number AND the phone number to see it.
4. In Supabase **Table Editor > orders** you can see every order too.

## How security works
- Only the signed-in admin user can read, change or delete orders and members (database row level security).
- Customers can only call four limited functions: place an order, track an order (order number + phone number),
  join a membership, and check a membership number (returns no phone, email or address).
- The functions limit how often one connection can place orders, track or sign up, and they refuse orders that try to
  mark themselves weighed, invoiced or paid. A Shoe Spa-only order under 2 pairs is refused.
- Admin session: the login token is kept for one browser tab only (gone when the tab closes) and the portal logs out after
  30 minutes of inactivity. Supabase also rate-limits login attempts. Note this is a browser-side token, not an HttpOnly
  cookie; the database rules are what actually protect the data.
- In **Authentication > Sessions** you can also set a maximum session length if you want a hard server-side limit.

## Known limits
- Prices are worked out in the customer's browser. Staff re-weigh and re-price at pickup, but the database does not
  recalculate booking totals.
- Shoe photos are stored inside the order record (max 6, ~2.5 MB each). If you get many orders, ask me to move them to
  Supabase Storage.
- Back up regularly (Supabase > Database > Backups; free plans have limited backups).
- The free plan pauses projects that have had no activity for a week - open the dashboard to resume it.
