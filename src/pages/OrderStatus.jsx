import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getOrder, updateOrder, getCustomerOrder, customerDecide } from '../orderStore';
import { ToastContainer, useToast } from '../components/Toast';
import Logo from '../components/Logo';
import CustomerOrderView from '../components/CustomerOrderView';

// Customer-facing page: opened from a link in the order email.
// No sidebar, no admin controls.

const OrderStatus = () => {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const token = params.get('t');
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);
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

  const decide = async (approve, text) => {
    if (token) { await customerDecide(order.id, token, approve, text); await load(); return; }
    setOrder(await updateOrder(order.id, approve
      ? { status: 'In Progress', proof: 'Approved' }
      : { status: 'Pending', proof: 'Changes requested', changeRequest: text }));
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', display: 'grid', gap: 16 }}>
        <Logo className="sidebar-brand-name" />
        <CustomerOrderView
          order={order}
          onApprove={async () => { await decide(true); addToast('Thanks. Your proof is approved and we are making it now.', 'success'); }}
          onRequestChanges={async (note) => { await decide(false, note); addToast('Sent. We have paused your order while we update the proof.', 'success'); }}
        />
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default OrderStatus;
