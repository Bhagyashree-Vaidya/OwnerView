import React from 'react';
import Logo from '../components/Logo';
import { ThreeViews, HowItWorks, Faq } from '../components/ProductDemo';

// Public product page. Built only from the app's existing classes and colours.
// All screens shown are sample data. No pricing or testimonials until they are real.

const jobs = [
  ['Order clerk', 'The queue', 'Every open order with what the customer typed, the due date and what is stuck.'],
  ['Customer service', 'The status page', 'Customers open a link and see where their order is. No more "where is it?" emails.'],
  ['Proofreader', 'Proof approval', 'Nothing is made until the customer approves the spelling.'],
  ['Shift lead', 'Run sheets and QR scans', 'Print the work for the bench. Scan a code to move an order on, undo for a minute.'],
];

const Welcome = () => (
  <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
    <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0.9rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Logo className="sidebar-brand-name" />
        </div>
        <a className="btn btn-primary btn-sm" href="#/">Sign in</a>
      </div>
    </header>

    <main style={{ maxWidth: 1000, margin: '0 auto', padding: '2.5rem 1.25rem 4rem' }}>
      <section style={{ marginBottom: '3rem', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 340px' }}>
        <h1 style={{ fontSize: '2rem', maxWidth: 640, lineHeight: 1.2 }}>Sounds like you spend the evening answering "where is my order?"</h1>
        <p style={{ color: 'var(--text-secondary)', margin: '0.9rem 0 1.25rem', maxWidth: 560 }}>
          OwnerView is for small Shopify sellers who make personalised orders. Each order gets a status, a queue for you and a page for your customer. You don't need to hire someone to do it.
        </p>
        <a className="btn btn-primary" href="#/status/ORD-089">See what your customer sees</a>
        <a className="btn btn-outline" style={{ marginLeft: '0.5rem' }} href="#/run-sheet">See a run sheet</a>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>These open sample orders. Nothing is sent to anyone.</p>
        </div>
        <div className="card" style={{ flex: '1 1 340px', overflow: 'hidden', background: '#fff' }}>
          <img src={`${import.meta.env.BASE_URL}illustrations/hero.jpg`} alt="A shop owner at a laptop while a colleague points at order cards, a checklist, an engraved board and a tote bag" style={{ display: 'block', width: '100%', height: 'auto' }} />
        </div>
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>The staff you don't have to hire</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>Each part of the app does a job someone used to do.</p>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <div style={{ flex: '1 1 340px', maxWidth: 520 }}>
          <div className="card" style={{ overflow: 'hidden', background: '#fff' }}>
            <img src={`${import.meta.env.BASE_URL}illustrations/bench.jpg`} alt="A workshop owner scanning the QR code on a printed run sheet at the bench" style={{ display: 'block', width: '100%', height: 'auto' }} />
          </div>
        </div>
        <div style={{ flex: '1 1 300px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>You make the thing. OwnerView handles everything around it.</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1rem' }}>
            A small shop usually needs an order clerk, a customer service person, a proofreader and someone to run the bench. Here is what each one stops being your job.
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.8rem' }}>
            {[
              ['No more "what do I make today?"', 'The queue lists every open order with what the customer typed and when it is due.'],
              ['No more typing the same reply', 'Customers open their own page and see where their order is.'],
              ['No more engraving the wrong name', 'Nothing is made until the customer approves the spelling.'],
              ['No more guessing at the bench', 'Scan the code on the run sheet and the order moves on. Undo it within a minute.'],
            ].map(([t, d]) => (
              <li key={t} style={{ display: 'flex', gap: '0.7rem' }}>
                <span style={{ width: 20, height: 20, flex: 'none', borderRadius: '50%', background: 'var(--green-bg)', color: 'var(--green)', display: 'grid', placeItems: 'center', fontSize: '0.7rem', fontWeight: 700, marginTop: 2 }}>✓</span>
                <span><strong style={{ fontSize: '0.92rem' }}>{t}</strong><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        </div>
        <div className="stats-grid">
          {jobs.map(([who, what, text]) => (
            <div key={what} className="card card-padded">
              <span className="badge badge-purple">Replaces {who.toLowerCase()}</span>
              <h3 style={{ fontSize: '1rem', margin: '0.75rem 0 0.35rem' }}>{what}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>See the three screens before you sign up</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>You, the bench and your customer each get one view of the same order.</p>
        <ThreeViews />
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>How it works</h2>
        <HowItWorks />
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Does this sound like your week?</h2>
        <div className="stats-grid">
          {[['"Where\'s my order?"', 'The same email, several times a week.'], ['The wrong name, engraved', 'You find the typo after it is made.'], ['Due dates in your head', 'Work waits for a reply nobody noticed.']].map(([t, d]) => (
            <div key={t} className="card card-padded"><h3 style={{ fontSize: '1rem' }}>{t}</h3><p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.35rem' }}>{d}</p></div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>Deliberately not included</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Order status, the queue and proofs. If you need more than that, this isn't your tool yet.</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['Inventory', 'Quotes and invoices', 'POS', 'SMS', 'Multiple stores'].map(x => <span key={x} className="badge badge-gray">No {x.toLowerCase()}</span>)}
        </div>
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>Pricing</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Plans are by open orders. Every feature is on every plan. Right now the first 10 businesses get everything free, because we value your business.
        </p>
        <div className="stats-grid">
          {[['Starter', '$0', null, 'Up to 25 open orders'], ['Pro', '$19', '/mo', 'Up to 150 open orders'], ['Max', '$39', '/mo', 'Unlimited open orders']].map(([name, price, per, limit]) => (
            <div key={name} className="card card-padded">
              <h3 style={{ fontSize: '1rem' }}>{name}</h3>
              <div style={{ margin: '0.5rem 0' }}>
                <span style={{ fontSize: '1.6rem', fontWeight: 800, textDecoration: per ? 'line-through' : 'none', color: per ? 'var(--text-muted)' : 'var(--text-primary)' }}>{price}</span>
                {per && <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through' }}>{per}</span>}
                {per && <span className="badge badge-green" style={{ marginLeft: '0.6rem' }}>Free for the first 10</span>}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{limit}. Never per seat.</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
          The free seats are not forever. Before any price applies to you, you'll hear it from us first, and you can walk away.
        </p>
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Questions owners ask</h2>
        <Faq />
      </section>

      <section className="card card-padded" style={{ textAlign: 'center' }}>
        <div style={{ maxWidth: 380, margin: '0 auto 1rem' }}>
          <div className="card" style={{ overflow: 'hidden', background: '#fff' }}>
            <img src={`${import.meta.env.BASE_URL}illustrations/customer.jpg`} alt="A customer on a sofa checking their order progress on a phone, with a parcel beside them" style={{ display: 'block', width: '100%', height: 'auto' }} />
          </div>
        </div>
        <h2 style={{ fontSize: '1.2rem' }}>Would it be crazy to see your own orders in the queue before you decide?</h2>
        <a className="btn btn-primary" style={{ marginTop: '1rem' }} href="#/orders">Open the demo</a>
      </section>
    </main>
  </div>
);

export default Welcome;
