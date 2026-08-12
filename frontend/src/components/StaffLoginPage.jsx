import React, { useState } from 'react';

const Step = ({ num, label, active, done }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
    <div style={{
      width: 28, height: 28, borderRadius: '50%', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontSize: '0.75rem', fontWeight: '800',
      backgroundColor: done ? '#10b981' : active ? '#e60000' : 'rgba(255,255,255,0.07)',
      border: `2px solid ${done ? '#10b981' : active ? '#e60000' : 'rgba(255,255,255,0.12)'}`,
      color: done || active ? '#fff' : '#374151',
      transition: 'all 0.4s'
    }}>
      {done ? '✓' : num}
    </div>
    <span style={{
      fontSize: '0.8rem', fontWeight: '700',
      color: done ? '#10b981' : active ? '#ffffff' : '#374151',
      transition: 'color 0.4s'
    }}>{label}</span>
  </div>
);

const Divider = ({ done }) => (
  <div style={{
    flex: 1, height: 1, maxWidth: 48,
    background: done ? '#10b981' : 'rgba(255,255,255,0.08)',
    transition: 'background 0.4s'
  }} />
);

const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [showPass, setShowPass]       = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/login-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.requiresMFA) {
        onLoginSuccess({ email: data.email, mfaCode: data.mfaCode });
      } else {
        setError(data.error || 'Login failed. Check your credentials.');
      }
    } catch {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '14px 14px 14px 44px',
    backgroundColor: 'rgba(255,255,255,0.04)',
    border: '1.5px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    color: '#ffffff',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
    fontFamily: 'Outfit, sans-serif'
  };

  return (
    <div className="login-split" style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#080d1a'
    }}>

      {/* ── LEFT BRANDING PANEL ── */}
      <div className="login-left" style={{
        width: '42%',
        background: 'linear-gradient(145deg, #1a0000 0%, #110010 40%, #080d1a 100%)',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        padding: '60px 44px',
        position: 'relative', overflow: 'hidden',
        borderRight: '1px solid rgba(230,0,0,0.12)'
      }}>
        {/* Animated glow rings */}
        {[300, 480, 660].map((size, i) => (
          <div key={i} style={{
            position: 'absolute', width: size, height: size,
            borderRadius: '50%',
            border: `1px solid rgba(230,0,0,${0.06 - i * 0.015})`,
            top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            animation: `ripple ${2.5 + i}s ease-out infinite`,
            animationDelay: `${i * 0.7}s`
          }} />
        ))}

        {/* Logo */}
        <div style={{
          width: 110, height: 110, borderRadius: '50%',
          background: 'linear-gradient(135deg, #e60000, #7f0000)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 50px rgba(230,0,0,0.45), 0 0 100px rgba(230,0,0,0.15)',
          marginBottom: 28, position: 'relative', zIndex: 1,
          animation: 'pulseGlow 3s infinite'
        }}>
          <img
            src="/elgon-radio-logo.png"
            alt="Elgon Radio"
            style={{ width: 82, height: 82, borderRadius: '50%', objectFit: 'cover' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>

        <span style={{
          backgroundColor: 'rgba(230,0,0,0.14)',
          color: '#ff4444',
          border: '1px solid rgba(230,0,0,0.28)',
          padding: '4px 18px', borderRadius: 20,
          fontSize: '0.72rem', fontWeight: '800',
          letterSpacing: '3px', textTransform: 'uppercase',
          marginBottom: 18, position: 'relative', zIndex: 1
        }}>🔐 Restricted Access</span>

        <h1 style={{
          color: '#ffffff', fontSize: '2.4rem', fontWeight: '900',
          textAlign: 'center', marginBottom: 6,
          position: 'relative', zIndex: 1, lineHeight: 1.15
        }}>
          ELGON <span style={{ color: '#e60000' }}>RADIO</span>
        </h1>
        <p style={{
          color: '#64748b', fontSize: '0.95rem',
          textAlign: 'center', marginBottom: 44,
          position: 'relative', zIndex: 1
        }}>Staff &amp; Presenter Portal — 95.4 FM</p>

        {/* Security badges */}
        <div style={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 18, padding: '20px 26px',
          maxWidth: 280, position: 'relative', zIndex: 1, width: '100%'
        }}>
          {[
            { icon: '🛡️', text: 'Encrypted connection' },
            { icon: '🔑', text: 'Two-factor authentication' },
            { icon: '📋', text: 'Role-based access control' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              paddingBottom: i < 2 ? 12 : 0,
              borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.05)' : 'none',
              marginBottom: i < 2 ? 12 : 0
            }}>
              <span style={{ fontSize: '1.05rem' }}>{item.icon}</span>
              <span style={{ color: '#64748b', fontSize: '0.82rem', fontWeight: '600' }}>{item.text}</span>
            </div>
          ))}
        </div>

        <p style={{
          color: '#1e293b', fontSize: '0.75rem',
          position: 'absolute', bottom: 20,
          textAlign: 'center', zIndex: 1
        }}>
          staff.elgonradio.ug — Internal Use Only
        </p>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div className="login-right" style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        padding: '60px 50px', backgroundColor: '#0d1117'
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Step tracker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 48 }}>
            <Step num={1} label="Login"  active done={false} />
            <Divider done={false} />
            <Step num={2} label="MFA"    active={false} done={false} />
            <Divider done={false} />
            <Step num={3} label="Access" active={false} done={false} />
          </div>

          <h2 style={{ color: '#ffffff', fontSize: '2.1rem', fontWeight: '800', marginBottom: 6 }}>
            Welcome back
          </h2>
          <p style={{ color: '#374151', marginBottom: 36, fontSize: '0.95rem' }}>
            Sign in with your station credentials to continue
          </p>

          {error && (
            <div style={{
              backgroundColor: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
              color: '#fca5a5', padding: '13px 16px',
              borderRadius: 12, marginBottom: 22,
              fontSize: '0.88rem', fontWeight: '600',
              display: 'flex', gap: 8, alignItems: 'flex-start'
            }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Email */}
            <div>
              <label style={{
                display: 'block', color: '#4b5563',
                fontSize: '0.78rem', fontWeight: '800',
                marginBottom: 8, letterSpacing: '1px', textTransform: 'uppercase'
              }}>Staff Email</label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: 14, top: '50%',
                  transform: 'translateY(-50%)', fontSize: '1rem', pointerEvents: 'none'
                }}>📧</span>
                <input
                  type="email" placeholder="presenter@elgonradio.ug"
                  value={email} onChange={e => setEmail(e.target.value)}
                  required autoComplete="username"
                  style={inputStyle}
                  onFocus={e  => e.target.style.borderColor = '#e60000'}
                  onBlur={e   => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{
                display: 'block', color: '#4b5563',
                fontSize: '0.78rem', fontWeight: '800',
                marginBottom: 8, letterSpacing: '1px', textTransform: 'uppercase'
              }}>Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: 14, top: '50%',
                  transform: 'translateY(-50%)', fontSize: '1rem', pointerEvents: 'none'
                }}>🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password} onChange={e => setPassword(e.target.value)}
                  required autoComplete="current-password"
                  style={{ ...inputStyle, paddingRight: 48 }}
                  onFocus={e  => e.target.style.borderColor = '#e60000'}
                  onBlur={e   => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: 14, top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: '#374151', fontSize: '1rem', padding: 0
                  }}
                >{showPass ? '🙈' : '👁️'}</button>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '15px',
                background: loading
                  ? 'rgba(230,0,0,0.25)'
                  : 'linear-gradient(135deg, #e60000 0%, #b50000 100%)',
                border: 'none', borderRadius: 12,
                color: loading ? '#7f0000' : '#ffffff',
                fontSize: '1rem', fontWeight: '800',
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: 4,
                boxShadow: loading ? 'none' : '0 6px 24px rgba(230,0,0,0.35)',
                transition: 'all 0.3s', letterSpacing: '0.3px'
              }}
            >
              {loading ? '⟳  Authenticating…' : 'Continue to Security Code  →'}
            </button>
          </form>

          <div style={{
            marginTop: 36,
            padding: '16px 20px',
            backgroundColor: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: 12
          }}>
            <p style={{ color: '#1e3a5f', fontSize: '0.8rem', lineHeight: 1.7, textAlign: 'center' }}>
              🔒 Credentials are issued by Station Administration.<br />
              Unauthorised access attempts are logged and monitored.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
