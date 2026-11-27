import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { listOrders } from '../orderStore';

// Printable sheet for the bench: one row per piece, words set large,
// a QR code that opens the bench page for that order.

const benchUrl = (id) => `${window.location.origin}${window.location.pathname}#/bench/${id}`;

const Row = ({ order }) => {
  const [qr, setQr] = useState('');
  useEffect(() => { QRCode.toDataURL(benchUrl(order.id), { margin: 1, width: 120 }).then(setQr); }, [order.id]);
  const p = order.personalisation || {};
  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem 0', borderBottom: '1px dashed var(--border)', breakInside: 'avoid' }}>
      {qr && <img src={qr} alt={`QR code for ${order.id}`} width={84} height={84} />}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.2 }}>{p.text || '—'}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
          {order.id} · {order.client} · {order.service}
        </div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          {[p.font && `Font: ${p.font}`, p.colour && `Colour: ${p.colour}`, `Proof: ${order.proof}`].filter(Boolean).join(' · ')}
        </div>
        {!['Approved', 'Not needed'].includes(order.proof) && (
          <div style={{ marginTop: '0.3rem' }}><span className="badge badge-red">Proof not approved yet. Do not start</span></div>
        )}
      </div>
      <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
        <div style={{ color: 'var(--text-muted)' }}>Needed by</div>
        <strong>{order.due}</strong>
        <div style={{ width: 22, height: 22, border: '2px solid var(--text-primary)', borderRadius: 4, marginLeft: 'auto', marginTop: '0.5rem' }} />
      </div>
    </div>
  );
};

const RunSheet = () => {
  const [params] = useSearchParams();
  const ids = params.get('ids')?.split(',').filter(Boolean);
  const [all, setAll] = useState([]);
  useEffect(() => { listOrders().then(setAll).catch(() => {}); }, []);
  const orders = (ids ? all.filter(o => ids.includes(o.id)) : all.filter(o => o.status === 'In Progress'))
    .sort((a, b) => (a.personalisation?.font || '').localeCompare(b.personalisation?.font || ''));
  const fonts = orders.reduce((m, o) => { const f = o.personalisation?.font || 'No font'; m[f] = (m[f] || 0) + 1; return m; }, {});

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '2rem 1rem' }}>
      <style>{'@media print { .no-print { display: none !important; } body, div { background: #fff !important; } }'}</style>
      <div className="card card-padded" style={{ maxWidth: 780, margin: '0 auto' }}>
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <a href="#/orders" className="btn btn-ghost btn-sm">Back to Orders</a>
          <button className="btn btn-primary btn-sm" onClick={() => window.print()}>Print</button>
        </div>
        <h1 style={{ fontSize: '1.3rem' }}>Run sheet</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.25rem 0 0.75rem' }}>
          Printed {new Date().toLocaleDateString()} · {orders.length} piece{orders.length !== 1 && 's'} · {Object.entries(fonts).map(([f, n]) => `${f} ×${n}`).join(', ') || 'nothing to make'}
        </p>
        {orders.length === 0
          ? <p className="empty-state">Nothing is in production. Move an order to In Progress first.</p>
          : orders.map(o => <Row key={o.id} order={o} />)}
        <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Scan a code on your phone to move that order to its next status. Sign off ______________ Date ________</p>
      </div>
    </div>
  );
};

export default RunSheet;
