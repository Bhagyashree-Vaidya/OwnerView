import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import StatCard from './StatCard';
import './StatCard.css';

// Live previews of the real screens, built from the app's own components and
// styles. All data here is sample data.

const icon = (children) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{children}</svg>;
const sampleUrl = (id) => `${window.location.origin}${window.location.pathname}#/bench/${id}`;

export const QueuePreview = () => (
  <div>
    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
      <StatCard icon={icon(<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>)} label="Pending" value={4} color="yellow" />
      <StatCard icon={icon(<><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>)} label="Awaiting" value={3} color="purple" />
      <StatCard icon={icon(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />)} label="In Progress" value={4} color="blue" />
      <StatCard icon={icon(<><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>)} label="Overdue" value={1} color="red" />
    </div>
    <div className="table-container">
      <div style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
        <strong style={{ fontSize: '0.85rem' }}>2 selected</strong>
        <span className="btn btn-outline btn-sm">Print run sheet (2 selected)</span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead><tr><th /><th>Item</th><th>Personalisation</th><th>Status</th><th>Due</th></tr></thead>
          <tbody>
            {[
              [true, 'Embroidered Canvas Tote', 'M.L.', 'Block · Navy', 'In Progress', 'badge badge-blue', '4 Dec', false],
              [true, 'Engraved Oak Cutting Board', 'The Nakamura Family', 'Serif', 'Awaiting Approval', 'badge badge-purple', '8 Dec', false],
              [false, 'Custom Neon Sign', 'Ravi Garage', 'Neon · Red', 'In Progress', 'badge badge-blue', '25 Nov', true],
            ].map(([on, item, text, meta, st, cls, due, late]) => (
              <tr key={item}>
                <td><input type="checkbox" checked={on} readOnly style={{ accentColor: 'var(--primary)' }} aria-label={`Select ${item}`} /></td>
                <td style={{ color: 'var(--text-secondary)' }}>{item}</td>
                <td><div style={{ fontWeight: 600 }}>{text}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{meta}</div></td>
                <td><span className={cls}>{st}</span></td>
                <td style={{ color: 'var(--text-secondary)' }}>{due}{late && <div><span className="badge badge-red">Overdue</span></div>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const Pieces = [
  ['The Nakamura Family Est. 2019', 'ORD-101 · Priya Nair', 'Font: Serif · Proof: Approved', 'sample-1'],
  ['Cheers to 40', 'ORD-103 · Sofia Rossi', 'Font: Script · Proof: Approved', 'sample-2'],
  ['For Grandad', 'ORD-117 · Jamie Reid', 'Font: Serif · No proof needed', 'sample-3'],
  ['Mr and Mrs Obi', 'ORD-113 · Amara Obi', 'Font: Script · Proof: Approved', 'sample-4'],
  ['Our first Christmas 2026', 'ORD-115 · Elena Petrova', 'Font: Script · Proof: Approved', 'sample-5'],
];

const SheetRow = ({ text, who, meta, code }) => {
  const [qr, setQr] = useState('');
  useEffect(() => { QRCode.toDataURL(sampleUrl(code), { margin: 1, width: 120 }).then(setQr); }, [code]);
  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.8rem 0', borderBottom: '1px dashed var(--border)' }}>
      <div style={{ width: 64, height: 64, flex: 'none' }}>{qr && <img src={qr} alt="Sample QR code" width={64} height={64} style={{ display: 'block' }} />}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.2 }}>{text}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{who} · {meta}</div>
      </div>
      <div style={{ width: 20, height: 20, border: '2px solid var(--text-primary)', borderRadius: 4, flex: 'none' }} />
    </div>
  );
};

export const RunSheetPreview = () => (
  <div className="card card-padded">
    <strong>Run sheet</strong>
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0.2rem 0 0.4rem' }}>5 pieces · Script ×3, Serif ×2 · Sign off ________</p>
    {Pieces.map(([t, w, m, c]) => <SheetRow key={c} text={t} who={w} meta={m} code={c} />)}
  </div>
);

export const ScanPreview = () => (
  <div className="card card-padded" style={{ maxWidth: 300, width: '100%', margin: '0 auto', textAlign: 'center', alignContent: 'center' }}>
    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ORD-102 · Marcus Lee</p>
    <div style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.4rem 0' }}>M.L.</div>
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Embroidered Canvas Tote · Block · Navy</p>
    <div style={{ margin: '0.8rem 0' }}><span className="badge badge-blue">In Progress</span></div>
    <span className="btn btn-primary" style={{ width: '100%' }}>Mark done</span>
    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.6rem' }}>A scan moves the order on. Undo for one minute.</p>
  </div>
);

export const CustomerPreview = () => {
  const steps = ['Order received', 'Preparing your design', 'Waiting for your approval', 'Being made', 'Finished'];
  return (
    <div style={{ maxWidth: 440, margin: '0 auto' }}>
      <div className="card card-padded" style={{ marginBottom: '0.75rem' }}>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order ORD-101</p>
        <strong style={{ fontSize: '1.05rem' }}>Your order is being prepared</strong>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Expected by 8 Dec. An estimate, not a promise.</p>
      </div>
      <div className="card card-padded">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div><strong>Engraved Oak Cutting Board</strong><div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>The Nakamura Family Est. 2019 · Serif</div></div>
          <span className="badge badge-purple" style={{ alignSelf: 'flex-start' }}>Waiting for your approval</span>
        </div>
        <ol style={{ listStyle: 'none', padding: 0, margin: '1rem 0', display: 'grid', gap: '0.55rem' }}>
          {steps.map((s, i) => (
            <li key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', color: i <= 2 ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: i === 2 ? 700 : 500 }}>
              <span style={{ width: 16, height: 16, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '0.6rem', background: i < 2 ? 'var(--green)' : i === 2 ? 'var(--primary)' : 'var(--gray-100)', color: '#fff' }}>{i < 2 ? '✓' : ''}</span>{s}
            </li>
          ))}
        </ol>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>Check the spelling before we make it. Nothing is made until you approve.</p>
        <div style={{ display: 'flex', gap: '0.5rem' }}><span className="btn btn-primary btn-sm">Approve</span><span className="btn btn-outline btn-sm">Request changes</span></div>
      </div>
    </div>
  );
};

const views = [
  ['owner', 'You: the queue', 'What to make, and what is stuck', ['Every open order with what the customer typed and when it is due.', 'Counts for pending, awaiting approval, in progress and overdue.', 'Tick the orders you want, then print one run sheet.'], <QueuePreview key="q" />],
  ['bench', 'At the bench: run sheet and scan', 'Paper to work from, a code to move it', ['One row per piece with the words to make set large and a QR code.', 'Scan a code and the phone offers the next step. No login screen to find.', 'A proof that is not approved is marked "Do not start" on the sheet.'], <div key="b" className="wl-bench"><RunSheetPreview /><ScanPreview /></div>],
  ['customer', 'Your customer: their order page', 'Where their thing is, without emailing you', ['Each step of the order in plain words, with the expected date.', 'The personalisation exactly as they typed it.', 'They approve the proof or ask for changes right there, no account needed.'], <CustomerPreview key="c" />],
];

export const ThreeViews = () => {
  const [tab, setTab] = useState('owner');
  const v = views.find(x => x[0] === tab);
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div role="tablist" className="wl-tabs">
        {views.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`btn ${tab === id ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="wl-views">
        <div style={{ display: 'grid', gap: 16 }}>
          <h3 style={{ fontSize: '1.1rem' }}>{v[2]}</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
            {v[3].map(t => <li key={t} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t}</li>)}
          </ul>
        </div>
        <div className="wl-stack">
          {views.map(([id, , , , preview]) => (
            <div key={id} className={id === tab ? '' : 'is-off'} aria-hidden={id !== tab} inert={id !== tab}>{preview}</div>
          ))}
        </div>
      </div>
      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>These are the real screens with sample data.</p>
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
        <h3 style={{ fontSize: '1rem', margin: '0.7rem 0 0.3rem' }}>{t}</h3>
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
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.6rem' }}>{a}</p>
      </details>
    ))}
  </div>
);
