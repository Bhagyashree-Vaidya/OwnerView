import React from 'react';

// The "O" of OwnerView is an owl wearing glasses, watching over your orders.
export const OwlMark = ({ size = '1.3em', color = 'currentColor', style }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="OwnerView owl" style={{ flex: 'none', ...style }}>
    <path d="M11 6 L25 11 L13 23 Z" fill={color} stroke="none" />
    <path d="M53 6 L39 11 L51 23 Z" fill={color} stroke="none" />
    <circle cx="32" cy="36" r="24" strokeWidth="5" />
    <circle cx="23" cy="33" r="8.5" strokeWidth="3" />
    <circle cx="41" cy="33" r="8.5" strokeWidth="3" />
    <path d="M31.5 33 h1" strokeWidth="3" />
    <circle cx="23" cy="33" r="3" fill={color} stroke="none" />
    <circle cx="41" cy="33" r="3" fill={color} stroke="none" />
    <path d="M28.5 44 L32 51 L35.5 44 Z" fill={color} stroke="none" />
  </svg>
);

// Wordmark: owl + "wnerView". Pass the text class from the page so size, weight and colour stay as they were.
const Logo = ({ className = '', markColor = 'var(--primary)', markSize = '1.35em' }) => (
  <span className={className} style={{ display: 'inline-flex', alignItems: 'center' }} aria-label="OwnerView">
    <OwlMark size={markSize} color={markColor} style={{ marginRight: '0.04em' }} />
    <span aria-hidden="true">wnerView</span>
  </span>
);

export default Logo;
