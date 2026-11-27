import React from 'react';

// Shown for any address the app does not know, so a wrong link never lands on a blank page.
const NotFound = () => (
  <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'grid', placeItems: 'center', padding: 24 }}>
    <div className="card card-padded" style={{ maxWidth: 440, textAlign: 'center', display: 'grid', gap: 16 }}>
      <h1 style={{ fontSize: '1.3rem' }}>We couldn't find that page</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>The link may be old or mistyped.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <a className="btn btn-primary" href="#/welcome">Go to the home page</a>
        <a className="btn btn-outline" href="#/">Sign in</a>
      </div>
    </div>
  </div>
);

export default NotFound;
