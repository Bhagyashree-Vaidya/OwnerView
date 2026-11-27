import React, { useState } from 'react';

// The customer's order page. Used by the real page (#/status/...) and by the product page demo,
// so both behave the same: Approve shows a loading step, Request changes halts the order.

const steps = ['Order received', 'Preparing your design', 'Waiting for your approval', 'Being made', 'Finished'];

const stepOf = (o) => (o.status === 'Completed' ? 4 : o.status === 'In Progress' ? 3 : o.status === 'Awaiting Approval' ? 2 : 1);

const badges = {
  'Pending': ['badge badge-yellow', 'Preparing your design'],
  'Awaiting Approval': ['badge badge-purple', 'Waiting for your approval'],
  'In Progress': ['badge badge-blue', 'Being made'],
  'Completed': ['badge badge-green', 'Finished'],
  'Cancelled': ['badge badge-red', 'Cancelled'],
};

const Spinner = ({ size = 16 }) => (
  <span role="status" aria-label="Loading" style={{ width: size, height: size, borderRadius: '50%', border: '2px solid var(--primary)', borderTopColor: 'transparent', display: 'inline-block', animation: 'spin 0.7s linear infinite', flex: 'none' }} />
);

const wait = (ms) => new Promise(r => setTimeout(r, ms));

const CustomerOrderView = ({ order, onApprove, onRequestChanges, as = 'h1' }) => {
  const Title = as;
  const [phase, setPhase] = useState('idle'); // idle | approving | sending
  const [changeMode, setChangeMode] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const p = order.personalisation || {};
  const cancelled = order.status === 'Cancelled';
  const halted = order.proof === 'Changes requested' && !cancelled && order.status !== 'Completed';
  const approving = phase === 'approving';
  const idx = approving ? 3 : stepOf(order);
  const [badgeClass, badgeText] = halted ? ['badge badge-yellow', 'Changes requested'] : approving ? badges['In Progress'] : badges[order.status];
  const title = cancelled ? 'This order was cancelled'
    : halted ? 'Your order is on hold'
    : order.status === 'Completed' ? 'Your order is finished'
    : 'Your order is being prepared';

  const approve = async () => {
    setError('');
    setPhase('approving');
    try { await Promise.all([onApprove(), wait(1100)]); }
    catch { setError('Something went wrong. Please try again, or reply to your confirmation email.'); }
    setPhase('idle');
  };

  const send = async () => {
    setError('');
    setPhase('sending');
    try { await onRequestChanges(note.trim()); setChangeMode(false); setNote(''); }
    catch { setError('Something went wrong. Please try again, or reply to your confirmation email.'); }
    setPhase('idle');
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="card card-padded">
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order {order.id}</p>
        <Title style={{ fontSize: '1.3rem', margin: '4px 0' }}>{title}</Title>
        {!cancelled && order.due && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            {halted ? 'We will send you a new date with the updated proof.' : `Expected by ${order.due}. This is an estimate, not a promise.`}
          </p>
        )}
      </div>

      <div className="card card-padded">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <strong>{order.service}</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              {p.text}{(p.font || p.colour) && ` · ${[p.font, p.colour].filter(Boolean).join(' · ')}`}
            </div>
          </div>
          <span className={badgeClass} style={{ alignSelf: 'flex-start' }}>{badgeText}</span>
        </div>

        {!cancelled && (
          <ol style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'grid', gap: 12 }}>
            {steps.map((s, i) => {
              const done = i < idx;
              const current = i === idx;
              return (
                <li key={s} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.88rem', color: i <= idx ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: current ? 700 : 500, minHeight: 20 }}>
                  {current && approving ? <Spinner /> : (
                    <span style={{ width: 18, height: 18, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '0.65rem', flex: 'none', background: done ? 'var(--green)' : current ? (halted ? 'var(--yellow)' : 'var(--primary)') : 'var(--gray-100)', color: '#fff' }}>
                      {done ? '✓' : current && halted ? '‖' : ''}
                    </span>
                  )}
                  {s}{current && halted ? ' (paused)' : ''}{current && approving ? ' (starting now)' : ''}
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {halted && (
        <div className="card card-padded">
          <h2 style={{ fontSize: '1rem', marginBottom: 4 }}>We have your changes</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Nothing is being made while we update your proof. You will get a new proof to approve.
            {order.changeRequest && <> You asked: <strong>{order.changeRequest}</strong></>}
          </p>
        </div>
      )}

      {(order.status === 'Awaiting Approval' || approving) && !halted && (
        <div className="card card-padded">
          <h2 style={{ fontSize: '1rem', marginBottom: 4 }}>Check the spelling before we make it</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 16 }}>
            You asked for: <strong>{p.text}</strong>{p.font && <> in <strong>{p.font}</strong></>}. Nothing is made until you approve.
          </p>
          {changeMode ? (
            <div style={{ display: 'grid', gap: 12 }}>
              <textarea className="form-input" rows={3} placeholder="What should we change?" value={note} onChange={(e) => setNote(e.target.value)} disabled={phase === 'sending'} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" disabled={!note.trim() || phase === 'sending'} onClick={send}>
                  {phase === 'sending' ? <><Spinner size={12} /> Sending</> : 'Send changes'}
                </button>
                <button className="btn btn-outline btn-sm" disabled={phase === 'sending'} onClick={() => setChangeMode(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" disabled={approving} onClick={approve}>{approving ? 'Approving…' : 'Approve'}</button>
              <button className="btn btn-outline btn-sm" disabled={approving} onClick={() => setChangeMode(true)}>Request changes</button>
            </div>
          )}
          {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginTop: 12 }}>{error}</p>}
        </div>
      )}
    </div>
  );
};

export default CustomerOrderView;
