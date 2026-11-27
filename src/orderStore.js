// Shared order store. When the owner is signed in with Supabase, orders live in the
// database. Otherwise (demo login) they live in this browser's localStorage so the
// admin, customer and bench pages still share changes. Same functions either way.
import { mockOrders } from './mockData';
import { api, hasSession } from './supabase';

const KEY = 'ov_orders';
const EVENT = 'orders_updated';
const notify = () => window.dispatchEvent(new Event(EVENT));

// ---------- local (demo) ----------
const readLocal = () => {
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(saved)) return saved; } catch { /* seed */ }
  return mockOrders;
};
const writeLocal = (orders) => {
  try { localStorage.setItem(KEY, JSON.stringify(orders)); } catch { /* blocked */ }
  notify();
};

// ---------- database ----------
const fromRow = (r) => ({
  id: r.id, client: r.client, clientEmail: r.client_email, service: r.service, status: r.status, proof: r.proof,
  personalisation: r.personalisation || {}, changeRequest: r.change_request || '', amount: Number(r.amount),
  date: r.ordered_at, due: r.due || '', token: r.public_token, files: 0,
});
const toRow = (c) => {
  const m = { status: 'status', proof: 'proof', changeRequest: 'change_request', due: 'due', personalisation: 'personalisation' };
  const out = {};
  Object.keys(c).forEach(k => { if (m[k]) out[m[k]] = c[k]; });
  return { ...out, updated_at: new Date().toISOString() };
};

export const usingDatabase = () => hasSession();

export const listOrders = async () => {
  if (!usingDatabase()) return readLocal();
  return (await api('orders?select=*&order=ordered_at.desc,id.desc')).map(fromRow);
};

export const getOrder = async (id) => (await listOrders()).find(o => o.id === id);

export const updateOrder = async (id, changes) => {
  if (!usingDatabase()) {
    const next = readLocal().map(o => o.id === id
      ? { ...o, ...changes, history: [...(o.history || []), { at: Date.now(), status: changes.status ?? o.status }] } : o);
    writeLocal(next);
    return next.find(o => o.id === id);
  }
  const [row] = await api(`orders?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: toRow(changes) });
  if (changes.status) await api('order_events', { method: 'POST', body: { order_id: id, status: changes.status, by: 'admin' } });
  notify();
  return fromRow(row);
};

// ---------- customer (not signed in, uses the private link token) ----------
export const getCustomerOrder = async (id, token) => {
  const rows = await api('rpc/customer_order', { method: 'POST', body: { p_id: id, p_token: token } });
  const r = rows?.[0];
  return r && { id: r.id, service: r.service, status: r.status, proof: r.proof, personalisation: r.personalisation || {}, due: r.due || '' };
};
export const customerDecide = (id, token, approve, note) =>
  api('rpc/customer_decide', { method: 'POST', body: { p_id: id, p_token: token, p_approve: approve, p_note: note || null } });

export const resetOrders = () => writeLocal(mockOrders);

export const onOrdersChange = (fn) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', fn); };
};
