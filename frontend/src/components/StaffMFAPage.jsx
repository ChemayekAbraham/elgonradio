import React, { useState, useEffect, useRef } from 'react';

// SVG Icons
const ShieldCheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E50914" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

const MailCheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    <path d="m16 19 2 2 4-4"/>
  </svg>
);

const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/>
    <polyline points="12 19 5 12 12 5"/>
  </svg>
);

const SpinnerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 0.8s linear infinite' }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);

// Stepper Progress Component
const StepItem = ({ num, label, active, done }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <div style={{
      width: 32, height: 32, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '0.85rem', fontWeight: '700',
      backgroundColor: done ? '#10b981' : active ? '#E50914' : 'rgba(255, 255, 255, 0.06)',
      border: `2px solid ${done ? '#10b981' : active ? '#E50914' : 'rgba(255, 255, 255, 0.12)'}`,
      color: done || active ? '#ffffff' : '#64748b',
      boxShadow: active ? '0 0 16px rgba(229, 9, 20, 0.5)' : done ? '0 0 14px rgba(16, 185, 129, 0.4)' : 'none',
      transition: 'all 0.3s ease'
    }}>
      {done ? '✓' : num}
    </div>
    <span style={{
      fontSize: '0.85rem', fontWeight: '600',
      color: done ? '#10b981' : active ? '#ffffff' : '#475569',
      transition: 'color 0.3s ease'
    }}>{label}</span>
  </div>
);

const StepDivider = ({ done }) => (
  <div style={{
    width: 36, height: 2,
    background: done ? 'linear-gradient(90deg, #10b981, #059669)' : 'rgba(255, 255, 255, 0.08)',
    borderRadius: 1, transition: 'background 0.4s ease'
  }} />
);

const StaffMFAPage = ({ email, mfaCode, onSuccess, onBack }) => {
  const [digits, setDigits]     = useState(['', '', '', '', '', '']);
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

  const handleDigitChange = (idx, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...digits];
    next[idx] = val.slice(-1);
    setDigits(next);
    if (val && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length !== 6) return setError('Please enter all 6 digits of your security code.');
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
      } else {
        setError(data.error || 'Invalid security code. Please check and try again.');
        setDigits(['', '', '', '', '', '']);
        setTimeout(() => inputRefs.current[0]?.focus(), 50);
      }
    } catch {
      setError('Connection error. Unable to verify security code.');
    } finally {
      setLoading(false);
    }
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const codeComplete = digits.join('').length === 6;

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0B0F17',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 24px',
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
      color: '#ffffff'
    }}>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .btn-elevate:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(229, 9, 20, 0.45) !important; }
        .btn-elevate:active:not(:disabled) { transform: translateY(0); }
      `}</style>

      <div style={{ width: '100%', maxWidth: 520, animation: 'fadeInUp 0.5s ease-out' }}>

        {/* Stepper Progress Bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 36, padding: '12px 20px',
          backgroundColor: 'rgba(18, 24, 36, 0.7)',
          borderRadius: '30px', border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <StepItem num={1} label="Login" active={false} done />
          <StepDivider done />
          <StepItem num={2} label="Security Code" active done={false} />
          <StepDivider done={false} />
          <StepItem num={3} label="Studio Access" active={false} done={false} />
        </div>

        {/* Main MFA Card */}
        <div style={{
          backgroundColor: 'rgba(18, 24, 36, 0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '24px', padding: '44px 38px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)'
        }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 54, height: 54, borderRadius: '50%',
              backgroundColor: 'rgba(229, 9, 20, 0.12)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 16
            }}>
              <ShieldCheckIcon />
            </div>

            <h2 style={{ color: '#ffffff', fontSize: '1.75rem', fontWeight: '800', margin: '0 0 8px 0', letterSpacing: '-0.3px' }}>
              Two-Factor Authentication
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.5, margin: 0, fontWeight: '400' }}>
              Enter the 6-digit security code sent to<br />
              <strong style={{ color: '#f1f5f9', fontWeight: '600' }}>{email}</strong>
            </p>
          </div>

          {/* Simulated Email Preview (Demo Mode) */}
          <div style={{
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.22)',
            borderRadius: '16px', padding: '16px 20px', marginBottom: 26
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <MailCheckIcon />
              <span style={{
                color: '#10b981', fontSize: '0.76rem',
                fontWeight: '700', letterSpacing: '0.8px', textTransform: 'uppercase'
              }}>
                Simulated Email Code (Demo Mode)
              </span>
            </div>
            <div style={{
              backgroundColor: 'rgba(11, 15, 23, 0.7)',
              borderRadius: '10px', padding: '12px 18px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 16, border: '1px solid rgba(16, 185, 129, 0.15)'
            }}>
              <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: '500' }}>Your code:</span>
              <span style={{
                color: '#ffffff', fontSize: '1.75rem', fontWeight: '800',
                letterSpacing: '6px', fontFamily: "'Plus Jakarta Sans', monospace"
              }}>{mfaCode}</span>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.74rem', marginTop: 8, margin: '8px 0 0 0', fontWeight: '400' }}>
              In production, this code is sent to your staff inbox. Code expires in {fmt(timeLeft)}.
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#fca5a5', padding: '12px 16px',
              borderRadius: '10px', marginBottom: 22,
              fontSize: '0.88rem', fontWeight: '500',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <span>⚠️ {error}</span>
            </div>
          )}

          {/* 6-Digit Segmented Inputs */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }} onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={e => handleDigitChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                style={{
                  width: 52, height: 62, textAlign: 'center',
                  fontSize: '1.6rem', fontWeight: '800',
                  backgroundColor: d ? 'rgba(229, 9, 20, 0.12)' : 'rgba(11, 15, 23, 0.8)',
                  border: `2px solid ${d ? '#E50914' : 'rgba(255, 255, 255, 0.1)'}`,
                  boxShadow: d ? '0 0 14px rgba(229, 9, 20, 0.25)' : 'none',
                  borderRadius: 12, color: '#ffffff', outline: 'none',
                  transition: 'all 0.18s ease',
                  fontFamily: "'Plus Jakarta Sans', monospace"
                }}
                onFocus={e => {
                  e.target.style.borderColor = '#E50914';
                  e.target.style.boxShadow = '0 0 0 3px rgba(229, 9, 20, 0.25)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = d ? '#E50914' : 'rgba(255, 255, 255, 0.1)';
                  e.target.style.boxShadow = d ? '0 0 14px rgba(229, 9, 20, 0.25)' : 'none';
                }}
              />
            ))}
          </div>

          {/* Action Button */}
          {timeLeft === 0 ? (
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <span style={{ color: '#ef4444', fontSize: '0.9rem', fontWeight: '500' }}>
                Security code expired.{' '}
              </span>
              <button
                onClick={onBack}
                style={{ background: 'none', border: 'none', color: '#E50914', cursor: 'pointer', fontWeight: '700', fontSize: '0.9rem' }}
              >
                Return to Login
              </button>
            </div>
          ) : (
            <button
              onClick={handleVerify}
              disabled={loading || !codeComplete}
              className="btn-elevate"
              style={{
                width: '100%', padding: '16px',
                background: codeComplete && !loading
                  ? 'linear-gradient(135deg, #E50914 0%, #B20610 100%)'
                  : 'rgba(255, 255, 255, 0.05)',
                border: 'none', borderRadius: 12,
                color: codeComplete && !loading ? '#ffffff' : '#64748b',
                fontSize: '1rem', fontWeight: '700',
                cursor: !codeComplete || loading ? 'not-allowed' : 'pointer',
                boxShadow: codeComplete && !loading ? '0 6px 20px rgba(229, 9, 20, 0.35)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                transition: 'all 0.25s ease', letterSpacing: '0.3px'
              }}
            >
              {loading ? (
                <>
                  <SpinnerIcon />
                  <span>Verifying Code…</span>
                </>
              ) : (
                <span>Verify &amp; Access Dashboard</span>
              )}
            </button>
          )}

          {/* Back Button */}
          <button
            onClick={onBack}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              width: '100%', background: 'none', border: 'none',
              color: '#64748b', fontSize: '0.86rem', fontWeight: '600',
              cursor: 'pointer', textAlign: 'center', marginTop: 18, padding: '10px',
              transition: 'color 0.2s ease'
            }}
            onMouseEnter={e => e.target.style.color = '#ffffff'}
            onMouseLeave={e => e.target.style.color = '#64748b'}
          >
            <ArrowLeftIcon />
            <span>Back to Staff Login</span>
          </button>

        </div>
      </div>
    </div>
  );
};

export default StaffMFAPage;
