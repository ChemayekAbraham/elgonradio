import React, { useState, useEffect, useRef } from 'react';
import StaffAuthLayout, { SpinnerIcon, AlertIcon } from './StaffAuthLayout';

const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const EMPTY = ['', '', '', '', '', ''];

const StaffMFAPage = ({ email, onSuccess, onBack, portal = 'staff' }) => {
  const [digits, setDigits]     = useState(EMPTY);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [timeLeft, setTimeLeft] = useState(300);
  const inputRefs               = useRef([]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const verify = async (code) => {
    if (loading) return;
    if (code.length !== 6) {
      setError('Enter all 6 digits of your security code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/mfa-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();
      if (data.success) {
        onSuccess(data.user);
        return;
      }
      setError(data.error || 'That code isn’t right. Please try again.');
      setDigits(EMPTY);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } catch {
      setError('Can’t reach the Elgon Radio server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (idx, val) => {
    const clean = val.replace(/\D/g, '');
    const next = [...digits];
    if (clean.length > 1) {
      // Autofill or typing several digits at once fills the following boxes.
      clean.slice(0, 6 - idx).split('').forEach((c, k) => { next[idx + k] = c; });
      inputRefs.current[Math.min(idx + clean.length, 6) - 1]?.focus();
    } else {
      next[idx] = clean;
      if (clean && idx < 5) inputRefs.current[idx + 1]?.focus();
    }
    setDigits(next);
    if (clean && next.every(Boolean)) verify(next.join(''));
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowLeft' && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      e.preventDefault();
      setDigits(pasted.split(''));
      inputRefs.current[5]?.focus();
      verify(pasted);
    }
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const code = digits.join('');
  const expired = timeLeft === 0;

  return (
    <StaffAuthLayout portal={portal} step={2}>
      <h2 className="sa-title">Check your email</h2>
      <p className="sa-subtitle">
        We sent a 6-digit security code to <strong>{email}</strong>
      </p>

      {error && (
        <div className="sa-alert" role="alert">
          <AlertIcon />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); verify(code); }}>
        <div className="sa-otp" onPaste={handlePaste} role="group" aria-label="6-digit security code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={el => { inputRefs.current[i] = el; }}
              className={d ? 'is-filled' : ''}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={i === 0 ? 6 : 1}
              value={d}
              disabled={loading || expired}
              onChange={e => handleDigitChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              onFocus={e => e.target.select()}
              aria-label={`Digit ${i + 1}`}
            />
          ))}
        </div>

        <p className={`sa-timer ${expired ? 'is-expired' : ''}`} aria-live="polite">
          {expired ? 'This code has expired. Sign in again to get a new one.' : `Code expires in ${fmt(timeLeft)}`}
        </p>

        {expired ? (
          <button type="button" className="sa-btn" onClick={onBack}>Get a new code</button>
        ) : (
          <button type="submit" className="sa-btn" disabled={loading || code.length !== 6}>
            {loading ? (<><SpinnerIcon /><span>Verifying…</span></>) : <span>Verify and sign in</span>}
          </button>
        )}
      </form>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
        <button type="button" className="sa-link-btn" onClick={onBack}>
          <ArrowLeftIcon />
          <span>Use a different account</span>
        </button>
      </div>

      <p className="sa-note">Didn’t get it? Check your spam folder, or sign in again to get a new code.</p>
    </StaffAuthLayout>
  );
};

export default StaffMFAPage;
