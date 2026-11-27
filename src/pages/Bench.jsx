import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getOrder, updateOrder } from '../orderStore';
import { ToastContainer, useToast } from '../components/Toast';

// Opened by scanning the QR code on a run sheet. Moves the order on one step,
// with a minute to undo a mis-scan.

const next = { 'Pending': 'In Progress', 'In Progress': 'Completed' };
const UNDO_MS = 60000;

const Bench = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [undo, setUndo] = useState(null);
  const timer = useRef();
  const { toasts, addToast, removeToast } = useToast();
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { getOrder(orderId).then(o => { setOrder(o); setLoaded(true); }).catch(() => setLoaded(true)); }, [orderId]);

  if (!loaded) return <div className="empty-state" style={{ padding: '3rem 1rem' }}>Loading...</div>;

  if (!order) return <div className="empty-state" style={{ padding: '3rem 1rem' }}>No order found for this code.</div>;

  const target = next[order.status];
  const p = order.personalisation || {};

  const move = async () => {
    const before = { status: order.status, proof: order.proof };
    try { setOrder(await updateOrder(order.id, { status: target })); } catch { addToast('Could not save. Are you signed in?', 'error'); return; }
    setUndo(before);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setUndo(null), UNDO_MS);
    addToast(`${order.id} moved to ${target}.`, 'success');
  };
  const takeBack = async () => {
    setOrder(await updateOrder(order.id, undo));
    setUndo(null);
    addToast('Undone.', 'success');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '1.5rem 1rem' }}>
      <div className="card card-padded" style={{ maxWidth: 380, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.id} · {order.client}</p>
        <h1 style={{ fontSize: '1.6rem', margin: '0.5rem 0' }}>{p.text}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{order.service}{p.font && ` · ${p.font}`}{p.colour && ` · ${p.colour}`}</p>
        <div style={{ margin: '1rem 0' }}><span className="badge badge-blue">{order.status}</span></div>
        {order.status === 'Awaiting Approval' && <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Waiting for the customer to approve the proof. Don't start yet.</p>}
        {target && order.status !== 'Awaiting Approval' && <button className="btn btn-primary" style={{ width: '100%' }} onClick={move}>{target === 'Completed' ? 'Mark done' : `Move to ${target}`}</button>}
        {!target && order.status !== 'Awaiting Approval' && <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Nothing more to do for this order.</p>}
        {undo && <button className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }} onClick={takeBack}>Undo (1 minute)</button>}
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Bench;
