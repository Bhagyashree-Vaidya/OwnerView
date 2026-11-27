// Minimal Supabase client (REST only, no extra dependency).
// The publishable key is designed to be public. It can only do what the
// row level security rules in supabase/schema.sql allow.
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://dilhzlfcnorzwoibjdkq.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_-jQI85k1Uzt_ng-kkOkicQ_gMEkrryP';
const SESSION = 'ov_sb_session';

const readSession = () => { try { return JSON.parse(localStorage.getItem(SESSION)); } catch { return null; } };
const saveSession = (s) => localStorage.setItem(SESSION, JSON.stringify({
  access_token: s.access_token, refresh_token: s.refresh_token,
  expires_at: Date.now() + (s.expires_in - 30) * 1000,
}));

export const signOut = () => localStorage.removeItem(SESSION);
export const hasSession = () => !!readSession();

export const signInWithPassword = async (email, password) => {
  const res = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error_description || body.msg || 'Sign in failed');
  saveSession(body);
  return body;
};

const accessToken = async () => {
  const s = readSession();
  if (!s) return null;
  if (Date.now() < s.expires_at) return s.access_token;
  const res = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: s.refresh_token }),
  });
  if (!res.ok) { signOut(); return null; }
  const body = await res.json();
  saveSession(body);
  return body.access_token;
};

// path example: 'orders?select=*'. Uses the signed-in token when there is one.
export const api = async (path, { method = 'GET', body, headers = {} } = {}) => {
  const token = await accessToken();
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: KEY, Authorization: `Bearer ${token || KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  return res.status === 204 ? null : res.json();
};
