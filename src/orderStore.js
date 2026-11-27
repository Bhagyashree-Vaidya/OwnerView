// Shared order store. Today it lives in localStorage, so the admin pages and
// the customer pages see the same changes in one browser. To move to a real
// database later, replace the four functions below; nothing else needs to change.
import { mockOrders } from './mockData';

const KEY = 'ov_orders';
const EVENT = 'orders_updated';

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved;
  } catch { /* fall through to seed data */ }
  return mockOrders;
};

const write = (orders) => {
  try { localStorage.setItem(KEY, JSON.stringify(orders)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
};

export const listOrders = () => read();
export const getOrder = (id) => read().find(o => o.id === id);

export const updateOrder = (id, changes) => {
  const next = read().map(o => o.id === id
    ? { ...o, ...changes, history: [...(o.history || []), { at: Date.now(), status: changes.status ?? o.status }] }
    : o);
  write(next);
  return next.find(o => o.id === id);
};

export const resetOrders = () => write(mockOrders);

export const onOrdersChange = (fn) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', fn); };
};
