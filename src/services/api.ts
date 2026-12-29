import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { LaundryOrder, MemberSubscription } from '../types';

/**
 * Data layer: Supabase (Postgres + Auth). See SUPABASE_SETUP.md and supabase/schema.sql.
 *
 *  - Customers use four locked-down database functions (create_order, track_order, sub_signup, member_lookup).
 *  - Admin data is protected by row level security: only the signed-in admin user can read or change orders.
 *  - The anon key below is meant to be public. NEVER put the service_role key in this project.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL as string | undefined;

export const isBackendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const IDLE_MS = 30 * 60 * 1000; // admin session expires after 30 minutes of inactivity
const ACTIVE_KEY = 'gio_last_active';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The session is kept in sessionStorage: it belongs to one tab and disappears when the tab is closed.
const sb: SupabaseClient | null = isBackendConfigured
  ? createClient(SUPABASE_URL as string, SUPABASE_ANON_KEY as string, {
      auth: {
        storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

const client = (): SupabaseClient => {
  if (!sb) throw new ApiError(500, 'The order system is not connected yet (Supabase settings are missing).');
  return sb;
};

const touch = () => {
  try {
    sessionStorage.setItem(ACTIVE_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
};
const lastActive = (): number => {
  try {
    return Number(sessionStorage.getItem(ACTIVE_KEY) || 0);
  } catch {
    return 0;
  }
};

/** Converts a Supabase error into our ApiError with a customer-friendly message. */
const fail = (error: { message?: string; code?: string; status?: number }): never => {
  const msg = error.message || '';
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    throw new ApiError(0, 'Could not reach the server. Please check your connection.');
  }
  if (error.code === 'P0001') throw new ApiError(422, msg); // our own readable validation messages
  if (error.code === '42501' || error.code === 'PGRST301' || error.status === 401 || error.status === 403) {
    throw new ApiError(401, 'Not logged in or session expired');
  }
  throw new ApiError(500, 'Server error. Please try again.');
};

/** Must be signed in and not idle. `refresh` = this call counts as real user activity. */
const requireAdmin = async (refresh: boolean): Promise<SupabaseClient> => {
  const c = client();
  const { data } = await c.auth.getSession();
  if (!data.session) throw new ApiError(401, 'Not logged in or session expired');
  if (Date.now() - lastActive() > IDLE_MS) {
    await c.auth.signOut();
    throw new ApiError(401, 'Session expired');
  }
  if (refresh) touch();
  return c;
};

export const api = {
  // ----- admin session -----
  login: async (password: string) => {
    const c = client();
    if (!ADMIN_EMAIL) throw new ApiError(500, 'Admin email is not configured (VITE_ADMIN_EMAIL).');
    const { error } = await c.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
    if (error) {
      if (error.status === 429) throw new ApiError(429, 'Too many attempts. Please wait a few minutes and try again.');
      if (/failed to fetch|network/i.test(error.message)) {
        throw new ApiError(0, 'Could not reach the server. Please check your connection.');
      }
      throw new ApiError(401, 'Incorrect admin password.');
    }
    const { data: isAdmin } = await c.rpc('is_admin');
    if (isAdmin !== true) {
      await c.auth.signOut();
      throw new ApiError(401, 'This account is not an admin.');
    }
    touch();
    return { ok: true as const };
  },
  logout: async () => {
    try {
      await sb?.auth.signOut();
      sessionStorage.removeItem(ACTIVE_KEY);
    } catch {
      /* ignore */
    }
  },
  session: async (): Promise<boolean> => {
    if (!sb) return false;
    try {
      const { data } = await sb.auth.getSession();
      if (!data.session) return false;
      if (Date.now() - lastActive() > IDLE_MS) {
        await sb.auth.signOut();
        return false;
      }
      return true;
    } catch {
      return false;
    }
  },
  ping: async () => {
    await requireAdmin(true);
    return { ok: true as const };
  },

  // ----- admin data (protected by row level security) -----
  listOrders: async (background = false): Promise<LaundryOrder[]> => {
    const c = await requireAdmin(!background);
    const { data, error } = await c.from('orders').select('data').order('created_at', { ascending: false }).limit(1000);
    if (error) fail(error);
    return (data || []).map((r: { data: LaundryOrder }) => r.data);
  },
  saveOrder: async (order: LaundryOrder): Promise<LaundryOrder> => {
    const c = await requireAdmin(true);
    const { error } = await c.from('orders').upsert({ id: order.id, data: order });
    if (error) fail(error);
    return order;
  },
  deleteOrder: async (id: string) => {
    const c = await requireAdmin(true);
    const { error } = await c.from('orders').delete().eq('id', id);
    if (error) fail(error);
    return { ok: true as const };
  },
  listSubscriptions: async (background = false): Promise<MemberSubscription[]> => {
    const c = await requireAdmin(!background);
    const { data, error } = await c.from('subscriptions').select('data').order('created_at', { ascending: false }).limit(1000);
    if (error) fail(error);
    return (data || []).map((r: { data: MemberSubscription }) => r.data);
  },
  saveSubscription: async (sub: MemberSubscription): Promise<MemberSubscription> => {
    const c = await requireAdmin(true);
    const { error } = await c
      .from('subscriptions')
      .upsert({ membership_number: sub.membershipNumber.toUpperCase(), data: sub });
    if (error) fail(error);
    return sub;
  },
  deleteSubscription: async (membershipNumber: string) => {
    const c = await requireAdmin(true);
    const { error } = await c.from('subscriptions').delete().eq('membership_number', membershipNumber.toUpperCase());
    if (error) fail(error);
    return { ok: true as const };
  },

  // ----- public (customers) -----
  createOrder: async (order: LaundryOrder): Promise<LaundryOrder> => {
    const { data, error } = await client().rpc('create_order', { p: order });
    if (error) fail(error);
    return data as LaundryOrder;
  },
  trackOrder: async (id: string, phone: string): Promise<LaundryOrder> => {
    const { data, error } = await client().rpc('track_order', { p_id: id, p_phone: phone });
    if (error) fail(error);
    if (!data) throw new ApiError(404, 'Order not found');
    return data as LaundryOrder;
  },
  signupMember: async (sub: MemberSubscription): Promise<MemberSubscription> => {
    const { data, error } = await client().rpc('sub_signup', { p: sub });
    if (error) fail(error);
    return data as MemberSubscription;
  },
  lookupMember: async (number: string): Promise<MemberSubscription> => {
    const { data, error } = await client().rpc('member_lookup', { p_number: number });
    if (error) fail(error);
    if (!data) throw new ApiError(404, 'Membership not found');
    return data as MemberSubscription;
  },
};
