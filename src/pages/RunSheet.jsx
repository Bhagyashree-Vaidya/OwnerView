import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { listOrders, updateOrder } from '../orderStore';
import { ToastContainer, useToast } from '../components/Toast';

// Sheet for the bench: one row per piece, words set large, a QR code that opens the bench page.
// Tick the pieces you have made, then click "Mark done". Prints cleanly with the buttons hidden.

const benchUrl = (id) => `${window.location.origin}${window.location.pathname}#/bench/${id}`;
const proofOk = (o) => ['Approved', 'Not needed'].includes(o.proof);

const Row = ({ order, ticked, done, onTick }) => {
  const [qr, setQr] = useState('');
  useEffect(() => { QRCode.toDataURL(benchUrl(order.id), { margin: 1, width: 120 }).then(setQr); }, [order.id]);
  const p = order.personalisation || {};
  const blocked = !proofOk(order) && !done;
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '16px 0', borderBottom: '1px dashed var(--border)', breakInside: 'avoid', opacity: done ? 0.6 : 1 }}>
      <div style={{ width: 84, height: 84, flex: 'none' }}>{qr && <img src={qr} alt={`QR code for ${order.id}`} width={84} height={84} style={{ display: 'block' }} />}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.2, textDecoration: done ? 'line-through' : 'none' }}>{p.text || '—'}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>{order.id} · {order.client} · {order.service}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          {[p.font && `Font: ${p.font}`, p.colour && `Colour: ${p.colour}`, `Proof: ${order.proof}`].filter(Boolean).join(' · ')}
        </div>
        {blocked && <div style={{ marginTop: 4 }}><span className="badge badge-red">Proof not approved yet. Do not start</span></div>}
        {done && <div style={{ marginTop: 4 }}><span className="badge badge-green">Done</span></div>}
      </div>
      <div style={{ textAlign: 'right', fontSize: '0.85rem', flex: 'none' }}>
        <div style={{ color: 'var(--text-muted)' }}>Needed by</div>
        <strong>{order.due}</strong>
        <label style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <input type="checkbox" aria-label={`Tick ${order.id} when made`} disabled={blocked || done} checked={ticked || done} onChange={(e) => onTick(order.id, e.target.checked)}
            title={blocked ? 'The customer has not approved the proof yet' : undefined}
            style={{ width: 24, height: 24, accentColor: 'var(--primary)', cursor: blocked || done ? 'not-allowed' : 'pointer' }} />
        </label>
      </div>
    </div>
  );
};

const RunSheet = () => {
  const [params] = useSearchParams();
  const ids = params.get('ids')?.split(',').filter(Boolean);
  const [all, setAll] = useState([]);
  const [ticked, setTicked] = useState([]);
  const [doneNow, setDoneNow] = useState([]);
  const [saving, setSaving] = useState(false);
  const { toasts, addToast, removeToast } = useToast();
  useEffect(() => { listOrders().then(setAll).catch(() => {}); }, []);

  // Orders finished from this sheet stay visible, marked Done, so the effect is clear.
  const orders = (ids ? all.filter(o => ids.includes(o.id)) : all.filter(o => o.status === 'In Progress' || doneNow.includes(o.id)))
    .sort((a, b) => (a.personalisation?.font || '').localeCompare(b.personalisation?.font || ''));
  const fonts = orders.reduce((m, o) => { const f = o.personalisation?.font || 'No font'; m[f] = (m[f] || 0) + 1; return m; }, {});

  const tick = (id, on) => setTicked(t => (on ? [...t, id] : t.filter(x => x !== id)));

  const markDone = async () => {
    setSaving(true);
    try {
      for (const id of ticked) await updateOrder(id, { status: 'Completed' });
      setDoneNow(d => [...d, ...ticked]);
      addToast(`${ticked.length} piece${ticked.length > 1 ? 's' : ''} marked done.`, 'success');
      setTicked([]);
      setAll(await listOrders());
    } catch {
      addToast('Could not save that. Are you signed in?', 'error');
    }
    setSaving(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '2rem 1rem' }}>
      <style>{'@media print { .no-print { display: none !important; } body, div { background: #fff !important; } }'}</style>
      <div className="card card-padded" style={{ maxWidth: 780, margin: '0 auto' }}>
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <a href="#/orders" className="btn btn-ghost btn-sm">Back to Orders</a>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>Print</button>
            <button className="btn btn-primary btn-sm" disabled={!ticked.length || saving} onClick={markDone}>
              {saving ? 'Saving…' : ticked.length ? `Mark done (${ticked.length})` : 'Mark done'}
            </button>
          </div>
        </div>
        <h1 style={{ fontSize: '1.3rem' }}>Run sheet</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0 12px' }}>
          Printed {new Date().toLocaleDateString()} · {orders.length} piece{orders.length !== 1 && 's'} · {Object.entries(fonts).map(([f, n]) => `${f} ×${n}`).join(', ') || 'nothing to make'}
        </p>
        <p className="no-print" style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 4 }}>Tick the pieces you have made, then click Mark done.</p>
        {orders.length === 0
          ? <p className="empty-state">Nothing is in production. Move an order to In Progress first.</p>
          : orders.map(o => <Row key={o.id} order={o} ticked={ticked.includes(o.id)} done={doneNow.includes(o.id) || o.status === 'Completed'} onTick={tick} />)}
        <p style={{ marginTop: 24, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Scan a code on your phone to move that order to its next status. Sign off ______________ Date ________</p>
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default RunSheet;
