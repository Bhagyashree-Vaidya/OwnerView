import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getOrder, updateOrder, getCustomerOrder, customerDecide } from '../orderStore';
import { ToastContainer, useToast } from '../components/Toast';

// Customer-facing page: opened from a link in the order email.
// No sidebar, no admin controls. Sample data only for now.

const steps = ['Order received', 'Preparing your design', 'Waiting for your approval', 'Being made', 'Finished'];

const currentStep = (o) => {
  if (o.status === 'Completed') return 4;
  if (o.status === 'In Progress') return 3;
  if (o.status === 'Awaiting Approval') return 2;
  return 1;
};

const badge = {
  'Pending': 'badge badge-yellow',
  'Awaiting Approval': 'badge badge-purple',
  'In Progress': 'badge badge-blue',
  'Completed': 'badge badge-green',
  'Cancelled': 'badge badge-red',
};

const label = {
  'Pending': 'Preparing your design',
  'Awaiting Approval': 'Waiting for your approval',
  'In Progress': 'Being made',
  'Completed': 'Finished',
  'Cancelled': 'Cancelled',
};

const OrderStatus = () => {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const token = params.get('t');
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [changeMode, setChangeMode] = useState(false);
  const [note, setNote] = useState('');
  const { toasts, addToast, removeToast } = useToast();

  const load = () => (token ? getCustomerOrder(orderId, token) : getOrder(orderId))
    .then(o => { setOrder(o || null); setLoaded(true); })
    .catch(() => setLoaded(true));
  useEffect(() => { load(); }, [orderId, token]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <div className="empty-state" style={{ padding: '3rem 1rem' }}>Loading...</div>;

  if (!order) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'grid', placeItems: 'center', padding: '1rem' }}>
        <div className="card card-padded" style={{ maxWidth: 420, textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>We couldn't find that order</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Check the link in your confirmation email, or reply to it and we'll help.</p>
        </div>
      </div>
    );
  }

  const step = currentStep(order);
  const p = order.personalisation || {};
  const cancelled = order.status === 'Cancelled';

  const decide = async (approve, text) => {
    try {
      if (token) { await customerDecide(order.id, token, approve, text); await load(); }
      else setOrder(await updateOrder(order.id, approve
        ? { status: 'In Progress', proof: 'Approved' }
        : { status: 'Pending', proof: 'Changes requested', changeRequest: text }));
      return true;
    } catch {
      addToast('Something went wrong. Please try again, or reply to your confirmation email.', 'error');
      return false;
    }
  };
  const approve = async () => {
    if (await decide(true)) addToast('Thanks. Your proof is approved and we are making it now.', 'success');
  };
  const sendChanges = async () => {
    if (await decide(false, note.trim())) {
      setChangeMode(false);
      setNote('');
      addToast('Sent. We will update your proof and let you know.', 'success');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
          <div className="sidebar-brand-icon" style={{ width: 34, height: 34, fontSize: '0.8rem' }}>OV</div>
          <strong>OwnerView</strong>
        </div>

        <div className="card card-padded" style={{ marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order {order.id}</p>
          <h1 style={{ fontSize: '1.3rem', margin: '0.25rem 0' }}>
            {cancelled ? 'This order was cancelled' : order.status === 'Completed' ? 'Your order is finished' : 'Your order is being prepared'}
          </h1>
          {!cancelled && order.due && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Expected by {order.due}. This is an estimate, not a promise.</p>
          )}
        </div>

        <div className="card card-padded" style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
            <div>
              <strong>{order.service}</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {p.text}{(p.font || p.colour) && ` · ${[p.font, p.colour].filter(Boolean).join(' · ')}`}
              </div>
            </div>
            <span className={badge[order.status]}>{label[order.status]}</span>
          </div>

          {!cancelled && (
            <ol style={{ listStyle: 'none', padding: 0, margin: '1.25rem 0 0', display: 'grid', gap: '0.7rem' }}>
              {steps.map((s, i) => (
                <li key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', fontSize: '0.88rem', color: i <= step ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: i === step ? 700 : 500 }}>
                  <span style={{ width: 18, height: 18, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '0.65rem', background: i < step ? 'var(--green)' : i === step ? 'var(--primary)' : 'var(--gray-100)', color: i <= step ? '#fff' : 'var(--text-muted)' }}>
                    {i < step ? '✓' : ''}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          )}
        </div>

        {order.status === 'Awaiting Approval' && (
          <div className="card card-padded">
            <h2 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Check the spelling before we make it</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1rem' }}>
              You asked for: <strong>{p.text}</strong>{p.font && <> in <strong>{p.font}</strong></>}. Nothing is made until you approve.
            </p>
            {changeMode ? (
              <>
                <textarea className="form-input" rows={3} placeholder="What should we change?" value={note} onChange={(e) => setNote(e.target.value)} style={{ marginBottom: '0.75rem' }} />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary btn-sm" disabled={!note.trim()} onClick={sendChanges}>Send changes</button>
                  <button className="btn btn-outline btn-sm" onClick={() => setChangeMode(false)}>Cancel</button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary btn-sm" onClick={approve}>Approve</button>
                <button className="btn btn-outline btn-sm" onClick={() => setChangeMode(true)}>Request changes</button>
              </div>
            )}
          </div>
        )}
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default OrderStatus;
