import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import StatCard from './StatCard';
import OrderDetailModal from './OrderDetailModal';
import CustomerOrderView from './CustomerOrderView';
import './StatCard.css';

// Playable previews of the real screens, built from the app's own components and styles.
// The three tabs share one set of sample orders, so what you do in one shows up in the others.

const icon = (children) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{children}</svg>;
const sampleUrl = (id) => `${window.location.origin}${window.location.pathname}#/bench/${id}`;
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const today = () => day(0);
const isLate = (o) => o.due < today() && !['Completed', 'Cancelled'].includes(o.status);

const seed = () => [
  { id: 'ORD-101', client: 'Priya Nair', service: 'Engraved Oak Cutting Board', personalisation: { text: 'The Nakamura Family Est. 2019', font: 'Serif' }, status: 'Awaiting Approval', proof: 'Sent', date: day(-3), due: day(8), changeRequest: '' },
  { id: 'ORD-102', client: 'Marcus Lee', service: 'Embroidered Canvas Tote', personalisation: { text: 'M.L.', font: 'Block', colour: 'Navy' }, status: 'In Progress', proof: 'Approved', date: day(-5), due: day(4), changeRequest: '' },
  { id: 'ORD-103', client: 'Sofia Rossi', service: 'Whisky Glass Set', personalisation: { text: 'Cheers to 40', font: 'Script' }, status: 'Pending', proof: 'Not sent', date: day(-1), due: day(12), changeRequest: '' },
  { id: 'ORD-106', client: 'Ravi Patel', service: 'Custom Neon Sign', personalisation: { text: 'Ravi Garage', font: 'Neon', colour: 'Red' }, status: 'In Progress', proof: 'Approved', date: day(-12), due: day(-2), changeRequest: '' },
  { id: 'ORD-107', client: 'Chloe Martin', service: 'Printed Photo Mug', personalisation: { text: 'Best Mum Ever', font: 'Rounded' }, status: 'Awaiting Approval', proof: 'Sent', date: day(-2), due: day(6), changeRequest: '' },
  { id: 'ORD-111', client: 'Mei Tanaka', service: 'Monogram Tote', personalisation: { text: 'M.T.', font: 'Block', colour: 'Gold' }, status: 'In Progress', proof: 'Approved', date: day(-6), due: day(3), changeRequest: '' },
];

const badgeOf = { 'Pending': 'badge badge-yellow', 'Awaiting Approval': 'badge badge-purple', 'In Progress': 'badge badge-blue', 'Completed': 'badge badge-green', 'Cancelled': 'badge badge-red' };

// Smoothly slides rows to their new place when the order changes.
const useFlip = (orderKey) => {
  const nodes = useRef(new Map());
  const last = useRef(new Map());
  useLayoutEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = new Map();
    nodes.current.forEach((el, id) => now.set(id, el.getBoundingClientRect().top));
    if (!calm) {
      now.forEach((top, id) => {
        const before = last.current.get(id);
        const el = nodes.current.get(id);
        if (before != null && el && Math.abs(before - top) > 1) {
          el.animate([{ transform: `translateY(${before - top}px)` }, { transform: 'none' }], { duration: 380, easing: 'ease' });
        }
      });
    }
    last.current = now;
  }, [orderKey]);
  return (id) => (el) => { if (el) nodes.current.set(id, el); else nodes.current.delete(id); };
};

const cards = [
  ['Pending', 'Pending', 'yellow', <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>],
  ['Awaiting Approval', 'Awaiting', 'purple', <><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>],
  ['In Progress', 'In Progress', 'blue', <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />],
  ['Overdue', 'Overdue', 'red', <><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>],
];

const matches = (o, focus) => (focus === 'Overdue' ? isLate(o) : o.status === focus);

export const QueuePreview = ({ orders, focus, setFocus, onOpen, picked, setPicked, onReset }) => {
  const ranked = focus ? [...orders].sort((a, b) => Number(!matches(a, focus)) - Number(!matches(b, focus))) : orders;
  const flip = useFlip(ranked.map(o => o.id).join('|'));
  const count = (k) => orders.filter(o => matches(o, k)).length;

  return (
    <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12, marginBottom: 0 }}>
        {cards.map(([key, label, color, shape]) => (
          <button key={key} type="button" className={`wl-pick${focus === key ? ' is-picked' : ''}`} aria-pressed={focus === key} onClick={() => setFocus(focus === key ? null : key)}>
            <StatCard icon={icon(shape)} label={label} value={count(key)} color={color} />
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <p aria-live="polite" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          {focus ? `${focus} orders are at the top. Click the card again to clear.` : 'Click a card to bring those orders to the top. Click an order to open it.'}
        </p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>Reset demo</button>
      </div>
      <div className="table-container">
        <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
          <strong style={{ fontSize: '0.85rem' }}>{picked.length} selected</strong>
          <span className="btn btn-outline btn-sm">{picked.length ? `Print run sheet (${picked.length} selected)` : 'Print run sheet'}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th /><th>Item</th><th>Personalisation</th><th>Status</th><th>Due</th></tr></thead>
            <tbody>
              {ranked.map((o) => {
                const hot = focus && matches(o, focus);
                const p = o.personalisation;
                return (
                  <tr key={o.id} ref={flip(o.id)} tabIndex={0} style={{ cursor: 'pointer', background: hot ? 'var(--primary-lighter)' : undefined }}
                    onClick={() => onOpen(o.id)} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(o.id); }} aria-label={`Open ${o.service}`}>
                    <td onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" aria-label={`Select ${o.id}`} style={{ accentColor: 'var(--primary)' }}
                        checked={picked.includes(o.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, o.id] : picked.filter(x => x !== o.id))} />
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{o.service}</td>
                    <td><div style={{ fontWeight: 600 }}>{p.text}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{[p.font, p.colour].filter(Boolean).join(' · ')}</div></td>
                    <td>
                      <span className={badgeOf[o.status]}>{o.status}</span>
                      {o.proof === 'Changes requested' && <div style={{ marginTop: 4 }}><span className="badge badge-yellow">Changes requested</span></div>}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{o.due}{isLate(o) && <div><span className="badge badge-red">Overdue</span></div>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const seedPieces = () => [
  ['The Nakamura Family Est. 2019', 'ORD-101 · Priya Nair', 'Font: Serif · Proof: Approved', 'sample-1'],
  ['Cheers to 40', 'ORD-103 · Sofia Rossi', 'Font: Script · Proof: Approved', 'sample-2'],
  ['For Grandad', 'ORD-117 · Jamie Reid', 'Font: Serif · No proof needed', 'sample-3'],
  ['Mr and Mrs Obi', 'ORD-113 · Amara Obi', 'Font: Script · Proof: Approved', 'sample-4'],
  ['Our first Christmas 2026', 'ORD-115 · Elena Petrova', 'Font: Script · Proof: Approved', 'sample-5'],
].map(([text, who, meta, code]) => ({ text, who, meta, code, done: false }));

const SheetRow = ({ piece, ticked, onTick }) => {
  const [qr, setQr] = useState('');
  useEffect(() => { QRCode.toDataURL(sampleUrl(piece.code), { margin: 1, width: 120 }).then(setQr); }, [piece.code]);
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '12px 0', borderBottom: '1px dashed var(--border)', opacity: piece.done ? 0.55 : 1 }}>
      <div style={{ width: 64, height: 64, flex: 'none' }}>{qr && <img src={qr} alt="Sample QR code" width={64} height={64} style={{ display: 'block' }} />}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.2, textDecoration: piece.done ? 'line-through' : 'none' }}>{piece.text}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{piece.who} · {piece.meta}</div>
        {piece.done && <div style={{ marginTop: 4 }}><span className="badge badge-green">Done</span></div>}
      </div>
      <input type="checkbox" aria-label={`Tick ${piece.text} when made`} disabled={piece.done} checked={ticked || piece.done} onChange={(e) => onTick(piece.code, e.target.checked)}
        style={{ width: 24, height: 24, flex: 'none', accentColor: 'var(--primary)', cursor: piece.done ? 'not-allowed' : 'pointer' }} />
    </div>
  );
};

export const RunSheetPreview = ({ pieces, ticked, onTick }) => (
  <div className="card card-padded">
    <strong>Run sheet</strong>
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '4px 0 8px' }}>{pieces.length} pieces · Tick the ones you have made · Sign off ________</p>
    {pieces.map((p) => <SheetRow key={p.code} piece={p} ticked={ticked.includes(p.code)} onTick={onTick} />)}
  </div>
);

export const ScanPreview = ({ ticked, remaining, onMarkDone, onUndo, canUndo }) => (
  <div className="card card-padded" style={{ maxWidth: 300, width: '100%', margin: '0 auto', textAlign: 'center', alignContent: 'center', display: 'grid', gap: 12 }}>
    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>At the bench</p>
    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{remaining === 0 ? 'All done' : `${ticked} ticked`}</div>
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
      {remaining === 0 ? 'Every piece on the sheet is made.' : ticked ? 'Ready to mark as made.' : 'Tick a piece on the sheet, then mark it done. A scan does the same.'}
    </p>
    <button type="button" className="btn btn-primary" style={{ width: '100%' }} disabled={!ticked} onClick={onMarkDone}>{ticked ? `Mark done (${ticked})` : 'Mark done'}</button>
    {canUndo && <button type="button" className="btn btn-outline btn-sm" onClick={onUndo}>Undo</button>}
    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>You get a minute to undo a mis-tap.</p>
  </div>
);

const tabs = [
  ['owner', 'You: the queue', 'What to make, and what is stuck', ['Every open order with what the customer typed and when it is due.', 'Click a status card and those orders jump to the top.', 'Click an order to open it, approve a proof or move it on.']],
  ['bench', 'At the bench: run sheet and scan', 'Paper to work from, a code to move it', ['One row per piece with the words to make set large and a QR code.', 'Tick a piece when it is made, then click Mark done. A scan on your phone does the same.', 'A proof that is not approved is marked "Do not start" on the sheet.']],
  ['customer', 'Your customer: their order page', 'Where their thing is, without emailing you', ['Approve the proof and watch the order start. Request changes and it halts.', 'Then switch to "You: the queue" to see what the shop sees.', 'No account needed. They open the link you send.']],
];

export const ThreeViews = () => {
  const [tab, setTab] = useState('owner');
  const [orders, setOrders] = useState(seed);
  const [focus, setFocus] = useState(null);
  const [picked, setPicked] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [started, setStarted] = useState(false);
  const [pieces, setPieces] = useState(seedPieces);
  const [ticked, setTicked] = useState([]);
  const [undoCodes, setUndoCodes] = useState([]);

  // Before the visitor touches anything, the queue plays itself: each status card is "clicked"
  // in turn and those orders jump to the top. It stops the moment they click the overlay.
  useEffect(() => {
    if (started || tab !== 'owner') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const steps = ['Pending', 'Awaiting Approval', 'In Progress', 'Overdue'];
    let i = 0;
    setFocus(steps[i++]);
    const timer = setInterval(() => { setFocus(steps[i % steps.length]); i += 1; }, 1700);
    return () => clearInterval(timer);
  }, [started, tab]);

  const begin = () => { setStarted(true); setFocus(null); setPicked([]); };

  const patch = (id, changes) => setOrders(list => list.map(o => (o.id === id ? { ...o, ...changes } : o)));
  const approve = (id) => patch(id, { status: 'In Progress', proof: 'Approved', changeRequest: '' });
  const reset = () => { setOrders(seed()); setFocus(null); setPicked([]); setOpenId(null); setPieces(seedPieces()); setTicked([]); setUndoCodes([]); };
  const tick = (code, on) => setTicked(t => (on ? [...t, code] : t.filter(x => x !== code)));
  const markDone = () => { setPieces(ps => ps.map(p => (ticked.includes(p.code) ? { ...p, done: true } : p))); setUndoCodes(ticked); setTicked([]); };
  const undo = () => { setPieces(ps => ps.map(p => (undoCodes.includes(p.code) ? { ...p, done: false } : p))); setUndoCodes([]); };
  const open = orders.find(o => o.id === openId);
  const customerOrder = orders.find(o => o.id === 'ORD-101');
  const t = tabs.find(x => x[0] === tab);

  const close = () => setOpenId(null);
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div role="tablist" className="wl-tabs">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`btn ${tab === id ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="wl-views">
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <h3 style={{ fontSize: '1.1rem' }}>{t[2]}</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
            {t[3].map(x => <li key={x} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{x}</li>)}
          </ul>
        </div>
        <div className="wl-demo">
        <div className="wl-stack" inert={!started}>
          <div className={tab === 'owner' ? '' : 'is-off'} aria-hidden={tab !== 'owner'} inert={tab !== 'owner'}>
            <QueuePreview orders={orders} focus={focus} setFocus={setFocus} onOpen={setOpenId} picked={picked} setPicked={setPicked} onReset={reset} />
          </div>
          <div className={tab === 'bench' ? '' : 'is-off'} aria-hidden={tab !== 'bench'} inert={tab !== 'bench'}>
            <div className="wl-bench"><RunSheetPreview pieces={pieces} ticked={ticked} onTick={tick} /><ScanPreview ticked={ticked.length} remaining={pieces.filter(p => !p.done).length} onMarkDone={markDone} onUndo={undo} canUndo={undoCodes.length > 0} /></div>
          </div>
          <div className={tab === 'customer' ? '' : 'is-off'} aria-hidden={tab !== 'customer'} inert={tab !== 'customer'}>
            <div style={{ maxWidth: 480, width: '100%', margin: '0 auto' }}>
              <CustomerOrderView
                as="h3"
                order={customerOrder}
                onApprove={async () => approve('ORD-101')}
                onRequestChanges={async (note) => patch('ORD-101', { status: 'Pending', proof: 'Changes requested', changeRequest: note })}
              />
            </div>
          </div>
        </div>
        {!started && (
          <button type="button" className="wl-overlay" onClick={begin} aria-label="Try it yourself: start the interactive demo">
            <span className="wl-overlay-pill">
              <svg className="wl-hand" width="28" height="28" viewBox="0 0 24 24" fill="#fff" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.2-.9a1.5 1.5 0 0 1 3 .4l.1.8.3-.5a1.4 1.4 0 0 1 2.5 1l-.1 1.6a1.5 1.5 0 0 1 1.3 1.5V15c0 3.5-2.2 6-5.8 6h-1.3c-2.1 0-3.4-.8-4.6-2.4L5 15.6a1.5 1.5 0 0 1 2.3-1.8L9 15.4z" />
              </svg>
              Try it yourself
            </span>
          </button>
        )}
        </div>
      </div>
      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>These are the real screens with sample data. Nothing here is saved or sent.</p>
      <OrderDetailModal
        order={open}
        hideShare
        onClose={close}
        onApproveProof={(o) => { approve(o.id); close(); }}
        onStatusChange={(o, status) => { patch(o.id, { status }); close(); }}
        onResendProof={(o) => { patch(o.id, { status: 'Awaiting Approval', proof: 'Sent', changeRequest: '' }); close(); }}
      />
    </div>
  );
};

export const HowItWorks = () => (
  <div className="stats-grid" style={{ marginBottom: 0 }}>
    {[
      ['Connect your store', 'Paste your Shopify details once. Your orders appear with what each customer typed.'],
      ['Check the proof', 'Send the customer their link. They approve the spelling or ask for changes.'],
      ['Print and make', 'Tick the orders, print one run sheet, and scan the code at the bench as you go.'],
      ['Customers stay informed', 'They open their link and see where their order is. You stop answering the same email.'],
    ].map(([t, d], i) => (
      <div key={t} className="card card-padded">
        <span className="badge badge-purple">Step {i + 1}</span>
        <h3 style={{ fontSize: '1rem', margin: '12px 0 4px' }}>{t}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{d}</p>
      </div>
    ))}
  </div>
);

export const Faq = () => (
  <div className="wl-faq-list">
    {[
      ['Do my customers need an account?', 'No. They open the link you send them and see their order. Approving a proof needs no sign-up.'],
      ['Does it change my Shopify store?', 'Today it only reads your orders. It does not edit them or your store.'],
      ['What does it cost?', 'The first 10 businesses use everything free. Before any price applies to you, you will hear it from us first, and you can walk away.'],
      ['What if I stop using it?', 'Your orders stay in Shopify, where they always were. Nothing is locked in.'],
      ['Who is it not for?', 'If you need inventory, invoicing, POS or several stores in one place, this is not your tool yet.'],
    ].map(([q, a]) => (
      <details key={q} className="card" style={{ padding: '16px 24px' }}>
        <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{q}</summary>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 12 }}>{a}</p>
      </details>
    ))}
  </div>
);
