import React, { useState } from 'react';
import StaffAuthLayout, { SpinnerIcon, AlertIcon } from './StaffAuthLayout';

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ open }) => (
  open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  )
);

const ArrowRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const StaffLoginPage = ({ onLoginSuccess, portal = 'staff' }) => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your staff email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.requiresMFA) {
        onLoginSuccess({ email: data.email });
      } else {
        setError(data.error || 'Incorrect email or password.');
      }
    } catch {
      setError('Can’t reach the Elgon Radio server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StaffAuthLayout portal={portal} step={1}>
      <h2 className="sa-title">Welcome back</h2>
      <p className="sa-subtitle">
        Sign in to the {portal === 'admin' ? 'Studio Admin portal' : 'staff portal'} with your station account.
      </p>

      {error && (
        <div className="sa-alert" role="alert">
          <AlertIcon />
          <span>{error}</span>
        </div>
      )}

      <form className="sa-form" onSubmit={handleSubmit} noValidate>
        <div>
          <label className="sa-label" htmlFor="staff-email">Email</label>
          <div className="sa-input-wrap">
            <MailIcon />
            <input
              id="staff-email"
              className="sa-input"
              type="email"
              inputMode="email"
              placeholder="you@elgonradio.ug"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              required
            />
          </div>
        </div>

        <div>
          <label className="sa-label" htmlFor="staff-password">Password</label>
          <div className="sa-input-wrap">
            <LockIcon />
            <input
              id="staff-password"
              className="sa-input"
              type={showPass ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="sa-icon-btn"
              onClick={() => setShowPass(s => !s)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              aria-pressed={showPass}
            >
              <EyeIcon open={showPass} />
            </button>
          </div>
        </div>

        <button type="submit" className="sa-btn" disabled={loading}>
          {loading ? (<><SpinnerIcon /><span>Checking…</span></>) : (<><span>Continue</span><ArrowRightIcon /></>)}
        </button>
      </form>

      <p className="sa-note">
        We’ll email you a 6-digit security code to finish signing in.
        <br />Trouble signing in? Contact the station manager.
      </p>
    </StaffAuthLayout>
  );
};

export default StaffLoginPage;
