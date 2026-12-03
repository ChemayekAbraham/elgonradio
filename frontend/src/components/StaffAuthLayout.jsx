import React from 'react';

/**
 * Shared shell for the staff / admin sign-in flow (login → security code → access).
 * Desktop: photo + brand panel on the left, form on the right.
 * Mobile:  short photo header band, form below.
 */

const STEPS = ['Sign in', 'Security code', 'Access'];

const COPY = {
  staff: {
    eyebrow: 'Staff Portal',
    headline: 'Your shows, news and schedule in one place.',
    body: 'For presenters, producers and the newsroom team of Elgon Radio 95.4 FM.',
  },
  admin: {
    eyebrow: 'Studio Admin',
    headline: 'Run the station from one dashboard.',
    body: 'Manage staff access, the programme schedule, news and the website.',
  },
};

export const authStyles = `
  .sa-root {
    --sa-red: #e60000;
    --sa-red-dark: #b80000;
    --sa-bg: #0b0f17;
    --sa-surface: #121826;
    --sa-border: rgba(255, 255, 255, 0.1);
    --sa-text: #f8fafc;
    --sa-muted: #94a3b8;
    --sa-subtle: #64748b;
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    background: var(--sa-bg);
    color: var(--sa-text);
    font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
  }
  .sa-root *, .sa-root *::before, .sa-root *::after { box-sizing: border-box; }

  /* ── Photo / brand panel ── */
  .sa-hero {
    position: relative;
    flex: 0 0 46%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 40px 48px;
    background:
      linear-gradient(180deg, rgba(11, 15, 23, 0.55) 0%, rgba(11, 15, 23, 0.35) 40%, rgba(11, 15, 23, 0.95) 100%),
      radial-gradient(circle at 15% 85%, rgba(230, 0, 0, 0.35) 0%, transparent 55%),
      url('/background-optimized.webp') center / cover no-repeat,
      #1a0a0c;
    overflow: hidden;
  }
  .sa-brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    color: #fff;
    text-decoration: none;
  }
  .sa-brand img {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
    box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.9), 0 6px 20px rgba(0, 0, 0, 0.4);
  }
  .sa-brand strong { display: block; font-size: 1.15rem; font-weight: 800; letter-spacing: -0.2px; }
  .sa-brand small { display: block; font-size: 0.8rem; color: rgba(255, 255, 255, 0.75); font-weight: 500; }

  .sa-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: 999px;
    background: rgba(230, 0, 0, 0.18);
    border: 1px solid rgba(255, 80, 80, 0.35);
    color: #ffb4b4;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-bottom: 18px;
  }
  .sa-live-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--sa-red);
    box-shadow: 0 0 0 0 rgba(230, 0, 0, 0.7);
    animation: sa-pulse 1.8s infinite;
  }
  @keyframes sa-pulse {
    0% { box-shadow: 0 0 0 0 rgba(230, 0, 0, 0.7); }
    70% { box-shadow: 0 0 0 8px rgba(230, 0, 0, 0); }
    100% { box-shadow: 0 0 0 0 rgba(230, 0, 0, 0); }
  }
  .sa-hero h1 {
    margin: 0 0 12px;
    font-size: clamp(2rem, 3.2vw, 2.9rem);
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -0.8px;
    max-width: 14ch;
    text-wrap: balance;
  }
  .sa-hero p { margin: 0; color: rgba(255, 255, 255, 0.78); font-size: 1rem; line-height: 1.6; max-width: 40ch; }
  .sa-hero-foot {
    display: flex; align-items: center; gap: 8px;
    margin-top: 28px !important;
    font-size: 0.8rem !important;
    color: rgba(255, 255, 255, 0.55) !important;
  }

  /* ── Form panel ── */
  .sa-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 32px 32px;
    gap: 32px;
  }
  .sa-panel-inner { width: 100%; max-width: 400px; animation: sa-in 0.4s ease-out; }
  @keyframes sa-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

  .sa-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 36px; }
  .sa-step-bar { height: 4px; border-radius: 4px; background: rgba(255, 255, 255, 0.1); transition: background 0.3s; }
  .sa-step.is-done .sa-step-bar, .sa-step.is-active .sa-step-bar { background: var(--sa-red); }
  .sa-step-label { display: block; margin-top: 8px; font-size: 0.75rem; font-weight: 600; color: var(--sa-subtle); }
  .sa-step.is-active .sa-step-label { color: var(--sa-text); }
  .sa-step.is-done .sa-step-label { color: var(--sa-muted); }

  .sa-title { margin: 0 0 8px; font-size: 1.9rem; font-weight: 800; letter-spacing: -0.5px; }
  .sa-subtitle { margin: 0 0 28px; color: var(--sa-muted); font-size: 0.98rem; line-height: 1.5; }
  .sa-subtitle strong { display: inline-block; max-width: 100%; color: var(--sa-text); font-weight: 600; overflow-wrap: anywhere; }

  .sa-form { display: flex; flex-direction: column; gap: 18px; }
  .sa-label { display: block; margin-bottom: 8px; font-size: 0.85rem; font-weight: 600; color: #cbd5e1; }
  .sa-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
    background: var(--sa-surface);
    border: 1.5px solid var(--sa-border);
    border-radius: 12px;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .sa-input-wrap:focus-within { border-color: var(--sa-red); box-shadow: 0 0 0 4px rgba(230, 0, 0, 0.18); }
  .sa-input-wrap > svg { position: absolute; left: 14px; color: var(--sa-subtle); pointer-events: none; }
  .sa-input-wrap:focus-within > svg { color: #ff6b6b; }
  .sa-input {
    width: 100%;
    padding: 14px 14px 14px 44px;
    background: transparent;
    border: 0;
    outline: none;
    color: var(--sa-text);
    font: inherit;
    font-size: 1rem;
  }
  .sa-input::placeholder { color: #475569; }
  .sa-input:-webkit-autofill {
    -webkit-text-fill-color: var(--sa-text);
    -webkit-box-shadow: 0 0 0 1000px var(--sa-surface) inset;
    caret-color: var(--sa-text);
  }
  .sa-icon-btn {
    flex-shrink: 0;
    margin-right: 6px;
    display: flex; align-items: center; justify-content: center;
    width: 40px; height: 40px;
    background: none; border: 0; border-radius: 8px;
    color: var(--sa-subtle);
    cursor: pointer;
  }
  .sa-icon-btn:hover { color: var(--sa-text); background: rgba(255, 255, 255, 0.06); }
  .sa-icon-btn:focus-visible { outline: 2px solid var(--sa-red); outline-offset: 1px; }

  .sa-btn {
    width: 100%;
    margin-top: 6px;
    padding: 15px 18px;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    border: 0; border-radius: 12px;
    background: var(--sa-red);
    color: #fff;
    font: inherit; font-size: 1rem; font-weight: 700;
    cursor: pointer;
    box-shadow: 0 8px 24px rgba(230, 0, 0, 0.3);
    transition: background 0.15s, transform 0.15s, box-shadow 0.15s;
  }
  .sa-btn:hover:not(:disabled) { background: var(--sa-red-dark); transform: translateY(-1px); }
  .sa-btn:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
  .sa-btn:disabled { background: rgba(255, 255, 255, 0.08); color: var(--sa-subtle); box-shadow: none; cursor: not-allowed; }

  .sa-link-btn {
    display: inline-flex; align-items: center; gap: 6px;
    background: none; border: 0; padding: 6px 0;
    color: var(--sa-muted); font: inherit; font-size: 0.9rem; font-weight: 600;
    cursor: pointer; text-decoration: none;
  }
  .sa-link-btn:hover { color: var(--sa-text); }
  .sa-link-btn.is-accent { color: #ff6b6b; }

  .sa-alert {
    display: flex; gap: 10px; align-items: flex-start;
    margin-bottom: 20px; padding: 12px 14px;
    border-radius: 10px;
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.35);
    color: #fecaca; font-size: 0.9rem; line-height: 1.45;
  }
  .sa-alert svg { flex-shrink: 0; margin-top: 1px; color: #f87171; }

  .sa-note { margin-top: 22px; color: var(--sa-subtle); font-size: 0.85rem; line-height: 1.5; text-align: center; }

  .sa-otp { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; margin-bottom: 14px; }
  .sa-otp input {
    width: 100%;
    aspect-ratio: 5 / 6;
    min-width: 0;
    text-align: center;
    font: inherit; font-size: 1.6rem; font-weight: 700;
    color: var(--sa-text);
    background: var(--sa-surface);
    border: 1.5px solid var(--sa-border);
    border-radius: 12px;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .sa-otp input:focus { border-color: var(--sa-red); box-shadow: 0 0 0 4px rgba(230, 0, 0, 0.18); }
  .sa-otp input.is-filled { border-color: rgba(230, 0, 0, 0.6); }
  .sa-timer { margin: 0 0 22px; font-size: 0.88rem; color: var(--sa-muted); text-align: center; }
  .sa-timer.is-expired { color: #fca5a5; }

  .sa-panel-foot {
    width: 100%; max-width: 400px;
    display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    font-size: 0.8rem; color: var(--sa-subtle);
  }
  .sa-panel-foot a { color: var(--sa-muted); text-decoration: none; font-weight: 600; }
  .sa-panel-foot a:hover { color: var(--sa-text); }

  .sa-spin { animation: sa-rotate 0.8s linear infinite; }
  @keyframes sa-rotate { to { transform: rotate(360deg); } }

  /* ── Tablet & mobile ── */
  @media (max-width: 900px) {
    .sa-root { flex-direction: column; }
    .sa-hero { flex: none; padding: 20px 16px 24px; min-height: 0; justify-content: flex-start; gap: 28px; }
    .sa-hero h1 { font-size: 1.6rem; max-width: 20ch; margin-bottom: 0; }
    .sa-hero p, .sa-hero-foot { display: none !important; }
    .sa-eyebrow { margin-bottom: 12px; }
    .sa-brand img { width: 40px; height: 40px; }
    .sa-panel { justify-content: flex-start; padding: 28px 16px 24px; gap: 28px; }
    .sa-steps { margin-bottom: 28px; }
    .sa-title { font-size: 1.6rem; }
  }
  @media (max-width: 360px) {
    .sa-otp { gap: 6px; }
    .sa-otp input { font-size: 1.3rem; border-radius: 10px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .sa-live-dot, .sa-panel-inner, .sa-spin { animation: none; }
    .sa-btn { transition: none; }
  }
`;

export const SpinnerIcon = () => (
  <svg className="sa-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export const AlertIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const StaffAuthLayout = ({ portal = 'staff', step = 1, children }) => {
  const copy = COPY[portal] || COPY.staff;
  return (
    <div className="sa-root">
      <style>{authStyles}</style>

      <aside className="sa-hero">
        <a href="/" className="sa-brand" aria-label="Elgon Radio home">
          <img src="/elgon-radio-logo.png" alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <span>
            <strong>Elgon Radio</strong>
            <small>95.4 FM · Kapchorwa</small>
          </span>
        </a>

        <div>
          <span className="sa-eyebrow"><span className="sa-live-dot" aria-hidden="true" />{copy.eyebrow}</span>
          <h1>{copy.headline}</h1>
          <p>{copy.body}</p>
          <p className="sa-hero-foot">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Authorised station personnel only
          </p>
        </div>
      </aside>

      <main className="sa-panel">
        <div className="sa-panel-inner">
          <ol className="sa-steps" aria-label={`Step ${step} of ${STEPS.length}`} style={{ listStyle: 'none', padding: 0 }}>
            {STEPS.map((label, i) => {
              const n = i + 1;
              const cls = n < step ? 'is-done' : n === step ? 'is-active' : '';
              return (
                <li key={label} className={`sa-step ${cls}`} aria-current={n === step ? 'step' : undefined}>
                  <div className="sa-step-bar" />
                  <span className="sa-step-label">{label}</span>
                </li>
              );
            })}
          </ol>
          {children}
        </div>

        <div className="sa-panel-foot">
          <a href="/">← Back to website</a>
          <span>© {new Date().getFullYear()} Elgon Radio 95.4 FM</span>
        </div>
      </main>
    </div>
  );
};

export default StaffAuthLayout;
