import React, { useState, useEffect, useRef } from 'react';

const Step = ({ num, label, active, done }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
    <div style={{
      width: 28, height: 28, borderRadius: '50%', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontSize: '0.75rem', fontWeight: '800',
      backgroundColor: done ? '#10b981' : active ? '#e60000' : 'rgba(255,255,255,0.07)',
      border: `2px solid ${done ? '#10b981' : active ? '#e60000' : 'rgba(255,255,255,0.12)'}`,
      color: done || active ? '#fff' : '#374151', transition: 'all 0.4s'
    }}>{done ? '✓' : num}</div>
    <span style={{
      fontSize: '0.8rem', fontWeight: '700',
      color: done ? '#10b981' : active ? '#ffffff' : '#374151', transition: 'color 0.4s'
    }}>{label}</span>
  </div>
);

const MFAPage = ({ email, mfaCode, onSuccess, onBack }) => {
  const [digits, setDigits]   = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 min
  const inputRefs = useRef([]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  // Focus first input on mount
  useEffect(() => { inputRefs.current[0]?.focus(); }, []);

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
    if (code.length !== 6) return setError('Please enter all 6 digits.');
    setLoading(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/mfa-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();
      if (data.success) {
        onSuccess(data.user);
      } else {
        setError(data.error || 'Invalid code. Please try again.');
        setDigits(['', '', '', '', '', '']);
        setTimeout(() => inputRefs.current[0]?.focus(), 50);
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const codeComplete = digits.join('').length === 6;

  return (
    <div style={{
      minHeight: '100vh', backgroundColor: '#080d1a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{ width: '100%', maxWidth: 540 }}>

        {/* Step tracker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40, justifyContent: 'center' }}>
          <Step num={1} label="Login"  active={false} done />
          <div style={{ flex: 1, height: 1, maxWidth: 48, background: '#10b981' }} />
          <Step num={2} label="MFA"    active done={false} />
          <div style={{ flex: 1, height: 1, maxWidth: 48, background: 'rgba(255,255,255,0.08)' }} />
          <Step num={3} label="Access" active={false} done={false} />
        </div>

        {/* Card */}
        <div style={{
          backgroundColor: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 28, padding: '52px 44px',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5)'
        }}>

          {/* Icon + header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(230,0,0,0.18), rgba(230,0,0,0.04))',
              border: '2px solid rgba(230,0,0,0.28)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px', fontSize: '2rem'
            }}>🔐</div>
            <h2 style={{ color: '#ffffff', fontSize: '1.85rem', fontWeight: '800', marginBottom: 8 }}>
              Two-Factor Authentication
            </h2>
            <p style={{ color: '#4b5563', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Enter the 6-digit security code sent to<br />
              <strong style={{ color: '#94a3b8' }}>{email}</strong>
            </p>
          </div>

          {/* Simulated email preview (demo mode) */}
          <div style={{
            backgroundColor: 'rgba(16,185,129,0.07)',
            border: '1px solid rgba(16,185,129,0.18)',
            borderRadius: 16, padding: '18px 22px', marginBottom: 28
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span>📧</span>
              <span style={{
                color: '#10b981', fontSize: '0.75rem',
                fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase'
              }}>Simulated Email — Demo Mode</span>
            </div>
            <div style={{
              backgroundColor: 'rgba(255,255,255,0.04)',
              borderRadius: 10, padding: '12px 18px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 16
            }}>
              <span style={{ color: '#64748b', fontSize: '0.85rem', flexShrink: 0 }}>Your security code:</span>
              <span style={{
                color: '#ffffff', fontSize: '1.8rem', fontWeight: '900',
                letterSpacing: '8px', fontFamily: 'monospace'
              }}>{mfaCode}</span>
            </div>
            <p style={{ color: '#1e3a5f', fontSize: '0.74rem', marginTop: 10 }}>
              In production, this code is sent to your registered email. Expires in {fmt(timeLeft)}.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              backgroundColor: 'rgba(239,68,68,0.09)',
              border: '1px solid rgba(239,68,68,0.22)',
              color: '#fca5a5', padding: '12px 16px',
              borderRadius: 10, marginBottom: 22,
              fontSize: '0.88rem', fontWeight: '600',
              display: 'flex', gap: 8
            }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          {/* 6-digit segmented input */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }}
            onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el; }}
                type="text" inputMode="numeric" maxLength={1}
                value={d}
                onChange={e => handleDigitChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                style={{
                  width: 54, height: 66, textAlign: 'center',
                  fontSize: '1.7rem', fontWeight: '900',
                  fontFamily: 'monospace',
                  backgroundColor: d ? 'rgba(230,0,0,0.1)' : 'rgba(255,255,255,0.04)',
                  border: `2px solid ${d ? 'rgba(230,0,0,0.45)' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: 14, color: '#ffffff', outline: 'none',
                  transition: 'all 0.15s'
                }}
                onFocus={e => { e.target.style.borderColor = '#e60000'; e.target.style.backgroundColor = 'rgba(230,0,0,0.08)'; }}
                onBlur={e  => { e.target.style.borderColor = d ? 'rgba(230,0,0,0.45)' : 'rgba(255,255,255,0.1)'; e.target.style.backgroundColor = d ? 'rgba(230,0,0,0.1)' : 'rgba(255,255,255,0.04)'; }}
              />
            ))}
          </div>

          {/* Timer expired */}
          {timeLeft === 0 ? (
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <span style={{ color: '#ef4444', fontWeight: '700', fontSize: '0.9rem' }}>
                ⏰ Code expired.{' '}
              </span>
              <button
                onClick={onBack}
                style={{ background: 'none', border: 'none', color: '#e60000', cursor: 'pointer', fontWeight: '800', fontSize: '0.9rem' }}
              >
                Return to Login →
              </button>
            </div>
          ) : (
            <button
              onClick={handleVerify}
              disabled={loading || !codeComplete}
              style={{
                width: '100%', padding: '15px',
                background: codeComplete && !loading
                  ? 'linear-gradient(135deg, #e60000, #b50000)'
                  : 'rgba(255,255,255,0.04)',
                border: 'none', borderRadius: 12,
                color: codeComplete && !loading ? '#ffffff' : '#374151',
                fontSize: '1rem', fontWeight: '800',
                cursor: !codeComplete || loading ? 'not-allowed' : 'pointer',
                boxShadow: codeComplete && !loading ? '0 6px 24px rgba(230,0,0,0.32)' : 'none',
                transition: 'all 0.3s', letterSpacing: '0.3px'
              }}
            >
              {loading ? '⟳  Verifying…' : '🔓  Verify & Access Dashboard'}
            </button>
          )}

          <button
            onClick={onBack}
            style={{
              display: 'block', width: '100%', background: 'none', border: 'none',
              color: '#2d3748', fontSize: '0.85rem', cursor: 'pointer',
              textAlign: 'center', marginTop: 16, padding: '8px',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.target.style.color = '#64748b'}
            onMouseLeave={e => e.target.style.color = '#2d3748'}
          >
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default MFAPage;
