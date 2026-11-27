import React from 'react';
import './UploadModal.css';

const row = { display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.6rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' };

const OrderDetailModal = ({ order, onClose, onApproveProof, onStatusChange, onCopyLink, onResendProof, hideShare = false }) => {
  if (!order) return null;
  const p = order.personalisation || {};
  const fields = [
    ['Client', order.client],
    ['Item', order.service],
    ['Personalisation', p.text || '—'],
    ['Font', p.font || '—'],
    ...(p.colour ? [['Colour', p.colour]] : []),
    ['Ordered', order.date],
    ['Due', order.due || '—'],
    ['Proof', order.proof || '—'],
    ...(order.changeRequest ? [['Customer asked', order.changeRequest]] : []),
  ];

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-box__header">
          <div>
            <h2 className="modal-box__title">{order.id}</h2>
            <p className="modal-box__subtitle">Order details</p>
          </div>
          <button className="modal-box__close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="modal-box__body">
          {fields.map(([k, v]) => (
            <div key={k} style={row}>
              <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
              <strong style={{ textAlign: 'right' }}>{v}</strong>
            </div>
          ))}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
            {order.proof === 'Changes requested' && onResendProof && (
              <button className="btn btn-primary btn-sm" onClick={() => onResendProof(order)}>Send updated proof</button>
            )}
            {order.status === 'Awaiting Approval' && (
              <button className="btn btn-primary btn-sm" onClick={() => onApproveProof(order)}>Mark proof approved</button>
            )}
            {order.status === 'Pending' && order.proof !== 'Changes requested' && (
              <button className="btn btn-primary btn-sm" onClick={() => onStatusChange(order, 'In Progress')}>Move to In Progress</button>
            )}
            {order.status === 'In Progress' && (
              <button className="btn btn-primary btn-sm" onClick={() => onStatusChange(order, 'Completed')}>Mark completed</button>
            )}
            {!hideShare && <a className="btn btn-outline btn-sm" href={`#/run-sheet?ids=${order.id}`}>Print run sheet</a>}
            {!hideShare && <button className="btn btn-outline btn-sm" onClick={() => onCopyLink(order)}>Copy customer link</button>}
            <button className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
