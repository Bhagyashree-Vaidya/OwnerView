import React from 'react';
import Logo from '../components/Logo';
import { ThreeViews, HowItWorks, Faq } from '../components/ProductDemo';
import './Welcome.css';

// Public product page. Built only from the app's existing classes and colours.
// All screens shown are sample data. No testimonials until they are real.

const img = (name) => `${import.meta.env.BASE_URL}illustrations/${name}.png`;

const jobs = [
  ['Order clerk', 'The queue', 'Every open order with what the customer typed, the due date and what is stuck.'],
  ['Customer service', 'The status page', 'Customers open a link and see where their order is. No more "where is it?" emails.'],
  ['Proofreader', 'Proof approval', 'Nothing is made until the customer approves the spelling.'],
  ['Shift lead', 'Run sheets and QR scans', 'Print the work for the bench. Scan a code to move an order on, undo for a minute.'],
];

const noMore = [
  ['No more "what do I make today?"', 'The queue lists every open order with what the customer typed and when it is due.'],
  ['No more typing the same reply', 'Customers open their own page and see where their order is.'],
  ['No more engraving the wrong name', 'Nothing is made until the customer approves the spelling.'],
  ['No more guessing at the bench', 'Scan the code on the run sheet and the order moves on. Undo it within a minute.'],
];

const pains = [
  ['"Where\'s my order?"', 'The same email, several times a week.'],
  ['The wrong name, engraved', 'You find the typo after it is made.'],
  ['Due dates in your head', 'Work waits for a reply nobody noticed.'],
];

const plans = [['Starter', '$0', null, 'Up to 25 open orders'], ['Pro', '$19', '/mo', 'Up to 150 open orders'], ['Max', '$39', '/mo', 'Unlimited open orders']];

// The router already uses the # part of the address, so in-page links scroll with a script.
const goTo = (id) => (e) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
};

const sections = [['screens', 'Try it yourself'], ['how-it-works', 'How it works'], ['pricing', 'Pricing'], ['faq', 'Questions']];

const Head = ({ title, children }) => (
  <div className="wl-head">
    <h2>{title}</h2>
    {children && <p className="wl-measure">{children}</p>}
  </div>
);

const Welcome = () => {
  // Visitors see this page first. If they are already signed in, the button takes them to their dashboard.
  const signedIn = !!localStorage.getItem('token');
  return (
  <div className="wl">
    <header className="wl-header">
      <div className="wl-bar">
        <a href="#/" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }} aria-label="OwnerView home"><Logo className="sidebar-brand-name" /></a>
        <nav className="wl-nav" aria-label="Page sections">
          {sections.map(([id, label]) => <a key={id} href="#/" onClick={goTo(id)}>{label}</a>)}
        </nav>
        <a className="btn btn-primary btn-sm" href={signedIn ? '#/orders' : '#/login'}>{signedIn ? 'Go to dashboard' : 'Sign in'}</a>
      </div>
    </header>

    <main className="wl-main">
      <section className="wl-split">
        <div className="wl-section">
          <h1 style={{ fontSize: '2rem', lineHeight: 1.2, maxWidth: 680 }}>Sounds like you spend the evening answering "where is my order?"</h1>
          <p className="wl-measure">
            OwnerView is for small Shopify sellers who make personalised orders. Each order gets a status, a queue for you and a page for your customer. You don't need to hire someone to do it.
          </p>
          <div className="wl-actions">
            <a className="btn btn-primary" href="#/status/ORD-089">See what your customer sees</a>
            <a className="btn btn-outline" href="#/run-sheet">See a run sheet</a>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>These open sample orders. Nothing is sent to anyone.</p>
        </div>
        <img className="wl-img" src={img('hero')} width="1100" height="669" fetchpriority="high" alt="A shop owner at a laptop while a colleague points at order cards, a checklist, an engraved board and a tote bag" />
      </section>

      <section className="wl-section">
        <Head title="The staff you don't have to hire">Each part of the app does a job someone used to do.</Head>
        <div className="wl-split">
          <img className="wl-img" src={img('bench')} width="1100" height="639" loading="lazy" decoding="async" alt="A workshop owner scanning the QR code on a printed run sheet at the bench" />
          <div className="wl-section">
            <h3 style={{ fontSize: '1.1rem' }}>You make the thing. OwnerView handles everything around it.</h3>
            <p className="wl-measure" style={{ fontSize: '0.92rem' }}>
              A small shop usually needs an order clerk, a customer service person, a proofreader and someone to run the bench. Here is what each one stops being your job.
            </p>
            <ul className="wl-points">
              {noMore.map(([t, d]) => (
                <li key={t} className="wl-point">
                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--green-bg)', color: 'var(--green)', display: 'grid', placeItems: 'center', fontSize: '0.7rem', fontWeight: 700, marginTop: 2 }}>✓</span>
                  <span><strong style={{ fontSize: '0.92rem' }}>{t}</strong><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          {jobs.map(([who, what, text]) => (
            <div key={what} className="card card-padded">
              <span className="badge badge-purple">Replaces {who.toLowerCase()}</span>
              <h3 style={{ fontSize: '1rem', margin: '12px 0 4px' }}>{what}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="screens" className="wl-section">
        <Head title={<><span className="wl-beat">TRY</span> it yourself</>}>You, the bench and your customer each get one view of the same order. Click around. Nothing here is saved or sent.</Head>
        <ThreeViews />
      </section>

      <section id="how-it-works" className="wl-section">
        <Head title="How it works" />
        <HowItWorks />
      </section>

      <section className="wl-section">
        <Head title="Does this sound like your week?" />
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          {pains.map(([t, d]) => (
            <div key={t} className="card card-padded"><h3 style={{ fontSize: '1rem' }}>{t}</h3><p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="wl-section">
        <Head title="Deliberately not included">Order status, the queue and proofs. If you need more than that, this isn't your tool yet.</Head>
        <div className="wl-actions">
          {['Inventory', 'Quotes and invoices', 'POS', 'SMS', 'Multiple stores'].map(x => <span key={x} className="badge badge-gray">No {x.toLowerCase()}</span>)}
        </div>
      </section>

      <section id="pricing" className="wl-section">
        <Head title="Pricing">Plans are by open orders. Every feature is on every plan. Right now the first 10 businesses get everything free, because we value your business.</Head>
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          {plans.map(([name, price, per, limit]) => (
            <div key={name} className="card card-padded">
              <h3 style={{ fontSize: '1rem' }}>{name}</h3>
              <div style={{ margin: '8px 0 12px' }}>
                <span style={{ fontSize: '1.6rem', fontWeight: 800, textDecoration: per ? 'line-through' : 'none', color: per ? 'var(--text-muted)' : 'var(--text-primary)' }}>{price}</span>
                {per && <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through' }}>{per}</span>}
                {per && <span className="badge badge-green" style={{ marginLeft: 12 }}>Free for the first 10</span>}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{limit}. Never per seat.</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          The free seats are not forever. Before any price applies to you, you'll hear it from us first, and you can walk away.
        </p>
      </section>

      <section id="faq" className="wl-faq">
        <Head title="Questions owners ask">If yours isn't here, you can sign in and try the demo with sample orders.</Head>
        <Faq />
      </section>

      <section className="card wl-cta">
        <img className="wl-img wl-cta-img" src={img('customer')} width="1100" height="716" loading="lazy" decoding="async" alt="A customer on a sofa checking their order progress on a phone, with a parcel beside them" />
        <div className="wl-cta-body">
          <h2 style={{ fontSize: '1.5rem', lineHeight: 1.25 }}>The next rush is coming. Don't spend it in your inbox.</h2>
          <p className="wl-measure">
            Every order you make this month is another "where is it?" email, and another chance to engrave the wrong name. The first 10 businesses use OwnerView free, so there is nothing to lose by trying it now.
          </p>
          <a className="btn btn-primary" href="#/orders">Try the demo and see your queue</a>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Free for the first 10. No card. Leave any time.</p>
        </div>
      </section>
    </main>

    <footer className="wl-footer">
      <div className="wl-footer-inner">
        <div className="wl-footer-brand">
          <Logo className="sidebar-brand-name" />
          <p>Order status for small Shopify sellers who make personalised orders.</p>
        </div>
        <nav className="wl-footer-col" aria-label="Product">
          <strong>Product</strong>
          {sections.map(([id, label]) => <a key={id} href="#/" onClick={goTo(id)}>{label}</a>)}
        </nav>
        <nav className="wl-footer-col" aria-label="Try it">
          <strong>Try it</strong>
          <a href="#/status/ORD-089">Customer page (sample)</a>
          <a href="#/run-sheet">Run sheet (sample)</a>
          <a href="#/orders">Demo dashboard</a>
        </nav>
        <nav className="wl-footer-col" aria-label="Account">
          <strong>Account</strong>
          <a href={signedIn ? '#/orders' : '#/login'}>{signedIn ? 'Go to dashboard' : 'Sign in'}</a>
        </nav>
      </div>
      <div className="wl-footer-bar">
        <span>© 2026 OwnerView</span>
        <span>The demo uses sample data. Nothing is sent to anyone.</span>
      </div>
    </footer>
  </div>
  );
};

export default Welcome;
