import React, { useState } from 'react';

// SVG Icons
const ShieldIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

const MicIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="22"/>
  </svg>
);

const RadioTowerIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.9 19.1C3.1 17.3 2 14.8 2 12c0-2.8 1.1-5.3 2.9-7.1"/>
    <path d="M7.8 16.2c-1.1-1.1-1.8-2.6-1.8-4.2s.7-3.1 1.8-4.2"/>
    <circle cx="12" cy="12" r="2"/>
    <path d="M16.2 7.8c1.1 1.1 1.8 2.6 1.8 4.2s-.7 3.1-1.8 4.2"/>
    <path d="M19.1 4.9C20.9 6.7 22 9.2 22 12c0 2.8-1.1 5.3-2.9 7.1"/>
  </svg>
);

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const EyeIcon = ({ show }) => (
  show ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
      <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
      <line x1="2" y1="2" x2="22" y2="22"/>
    </svg>
  )
);

const ArrowRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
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

const StaffLoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [showPass, setShowPass]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in both your staff email and password.');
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
        onLoginSuccess({ email: data.email, mfaCode: data.mfaCode });
      } else {
        setError(data.error || 'Invalid credentials. Please check your staff email and password.');
      }
    } catch {
      setError('Unable to connect to Elgon Radio Auth Server. Please verify connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#0B0F17',
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
      color: '#ffffff',
      overflowX: 'hidden'
    }}>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes pulseRing { 0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.6; } 50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.2; } 100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.6; } }
        @keyframes soundWave { 0%, 100% { height: 6px; } 50% { height: 22px; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }

        .wave-bar-1 { animation: soundWave 1.2s ease-in-out infinite; }
        .wave-bar-2 { animation: soundWave 1.2s ease-in-out infinite 0.2s; }
        .wave-bar-3 { animation: soundWave 1.2s ease-in-out infinite 0.4s; }
        .wave-bar-4 { animation: soundWave 1.2s ease-in-out infinite 0.1s; }
        .wave-bar-5 { animation: soundWave 1.2s ease-in-out infinite 0.3s; }

        .login-btn-elevate:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(229, 9, 20, 0.45) !important;
        }
        .login-btn-elevate:active:not(:disabled) {
          transform: translateY(0);
        }

        @media (max-width: 960px) {
          .staff-split-container { flex-direction: column; }
          .staff-left-panel { width: 100% !important; padding: 40px 24px !important; min-height: auto !important; border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.08) !important; }
          .staff-right-panel { width: 100% !important; padding: 40px 24px !important; }
        }
      `}</style>

      <div className="staff-split-container" style={{ width: '100%', display: 'flex' }}>

        {/* ── LEFT BRANDING & SECURITY PANEL ── */}
        <div className="staff-left-panel" style={{
          width: '44%',
          minHeight: '100vh',
          background: 'radial-gradient(circle at 20% 20%, rgba(229, 9, 20, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(18, 24, 36, 0.9) 0%, transparent 60%), linear-gradient(160deg, #120305 0%, #0B0F17 100%)',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '52px 48px',
          position: 'relative',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)'
        }}>

          {/* Top Frequency Badge */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              backgroundColor: 'rgba(229, 9, 20, 0.12)',
              border: '1px solid rgba(229, 9, 20, 0.3)',
              padding: '6px 14px', borderRadius: '30px',
              fontSize: '0.76rem', fontWeight: '700',
              color: '#FF3B47', letterSpacing: '0.5px'
            }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#E50914', boxShadow: '0 0 10px #E50914' }} />
              95.4 FM
            </div>

            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', letterSpacing: '1px' }}>
              EASTERN UGANDA
            </span>
          </div>

          {/* Center Brand Identity */}
          <div style={{ position: 'relative', margin: '40px 0', animation: 'fadeInUp 0.6s ease-out' }}>

            {/* Glowing Ring Accent */}
            <div style={{
              position: 'absolute', top: 50, left: 50, width: 180, height: 180,
              borderRadius: '50%', border: '1.5px solid rgba(229, 9, 20, 0.25)',
              animation: 'pulseRing 4s infinite ease-in-out', pointerEvents: 'none'
            }} />

            {/* Station Logo */}
            <div style={{
              width: 100, height: 100, borderRadius: '50%',
              background: 'linear-gradient(135deg, #E50914 0%, #8A030A 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 12px 40px rgba(229, 9, 20, 0.4), 0 0 80px rgba(229, 9, 20, 0.15)',
              marginBottom: 24, padding: 3, position: 'relative'
            }}>
              <img
                src="/elgon-radio-logo.png"
                alt="Elgon Radio Logo"
                style={{ width: 94, height: 94, borderRadius: '50%', objectFit: 'cover' }}
                onError={e => { e.target.style.display = 'none'; }}
              />
            </div>

            {/* Animated Soundwave Line */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '26px', marginBottom: '20px' }}>
              <div className="wave-bar-1" style={{ width: 3, backgroundColor: '#E50914', borderRadius: 2 }} />
              <div className="wave-bar-2" style={{ width: 3, backgroundColor: '#FF3B47', borderRadius: 2 }} />
              <div className="wave-bar-3" style={{ width: 3, backgroundColor: '#E50914', borderRadius: 2 }} />
              <div className="wave-bar-4" style={{ width: 3, backgroundColor: '#FF3B47', borderRadius: 2 }} />
              <div className="wave-bar-5" style={{ width: 3, backgroundColor: '#E50914', borderRadius: 2 }} />
            </div>

            {/* Title & Subtitle */}
            <h1 style={{
              fontSize: '2.4rem', fontWeight: '800', lineHeight: 1.15,
              color: '#ffffff', letterSpacing: '-0.5px', marginBottom: '12px'
            }}>
              Station Staff <span style={{ color: '#E50914' }}>Portal</span>
            </h1>

            <p style={{ color: '#94a3b8', fontSize: '0.96rem', lineHeight: 1.6, maxWidth: 380, fontWeight: '400' }}>
              Secure access for presenters, producers, newsroom editors, and station management.
            </p>

            {/* Staff Security & Control Badges (Glass Card) */}
            <div style={{
              marginTop: '36px',
              backgroundColor: 'rgba(18, 24, 36, 0.65)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '18px', padding: '22px 24px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)'
            }}>
              {[
                { icon: <MicIcon />, title: 'Presenter & On-Air Control Access', subtitle: 'Manage shows, tracks & live playlist logs' },
                { icon: <ShieldIcon />, title: 'Encrypted Staff Authentication', subtitle: 'MFA required for administrative authorization' },
                { icon: <RadioTowerIcon />, title: 'Live Studio & Schedule Management', subtitle: 'Real-time studio sync & newsroom updates' }
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  paddingBottom: i < 2 ? '16px' : 0,
                  marginBottom: i < 2 ? '16px' : 0,
                  borderBottom: i < 2 ? '1px solid rgba(255, 255, 255, 0.06)' : 'none'
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '10px',
                    backgroundColor: 'rgba(229, 9, 20, 0.12)',
                    color: '#E50914',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#f1f5f9' }}>{item.title}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>{item.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Left Footer Notice */}
          <div style={{ fontSize: '0.75rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981' }} />
            staff.elgonradio.ug — Internal Use Only
          </div>
        </div>

        {/* ── RIGHT AUTHENTICATION FORM PANEL ── */}
        <div className="staff-right-panel" style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center',
          padding: '60px 48px', backgroundColor: '#0B0F17'
        }}>
          <div style={{ width: '100%', maxWidth: 440, animation: 'fadeInUp 0.5s ease-out' }}>

            {/* Stepper Progress Indicator */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 44, padding: '12px 18px',
              backgroundColor: 'rgba(18, 24, 36, 0.7)',
              borderRadius: '30px', border: '1px solid rgba(255,255,255,0.06)'
            }}>
              <StepItem num={1} label="Login" active done={false} />
              <StepDivider done={false} />
              <StepItem num={2} label="Security Code" active={false} done={false} />
              <StepDivider done={false} />
              <StepItem num={3} label="Studio Access" active={false} done={false} />
            </div>

            {/* Welcome Heading */}
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.3px', margin: '0 0 8px 0' }}>
                Welcome back
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0, fontWeight: '400' }}>
                Sign in with your station credentials to continue
              </p>
            </div>

            {/* Custom Inline Error Message */}
            {error && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#fca5a5', padding: '14px 18px',
                borderRadius: '12px', marginBottom: 24,
                fontSize: '0.88rem', fontWeight: '500',
                display: 'flex', alignItems: 'center', gap: '10px'
              }}>
                <span style={{ color: '#ef4444', fontSize: '1.1rem' }}>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

              {/* Staff Email */}
              <div>
                <label style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  color: '#94a3b8', fontSize: '0.78rem', fontWeight: '700',
                  marginBottom: 8, letterSpacing: '0.8px', textTransform: 'uppercase'
                }}>
                  <span>Staff Email</span>
                  <span style={{ color: '#475569', fontSize: '0.72rem', textTransform: 'none' }}>@elgonradio.ug</span>
                </label>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    position: 'absolute', left: 16,
                    color: emailFocused ? '#E50914' : '#64748b',
                    display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s ease'
                  }}>
                    <MailIcon />
                  </div>

                  <input
                    type="email"
                    placeholder="presenter@elgonradio.ug"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    required
                    autoComplete="username"
                    style={{
                      width: '100%',
                      padding: '15px 16px 15px 48px',
                      backgroundColor: 'rgba(18, 24, 36, 0.85)',
                      border: `1.5px solid ${emailFocused ? '#E50914' : 'rgba(255, 255, 255, 0.1)'}`,
                      boxShadow: emailFocused ? '0 0 0 3px rgba(229, 9, 20, 0.22)' : 'none',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '0.95rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontFamily: "'Plus Jakarta Sans', sans-serif"
                    }}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label style={{
                  display: 'block', color: '#94a3b8',
                  fontSize: '0.78rem', fontWeight: '700',
                  marginBottom: 8, letterSpacing: '0.8px', textTransform: 'uppercase'
                }}>Password</label>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    position: 'absolute', left: 16,
                    color: passFocused ? '#E50914' : '#64748b',
                    display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s ease'
                  }}>
                    <LockIcon />
                  </div>

                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setPassFocused(true)}
                    onBlur={() => setPassFocused(false)}
                    required
                    autoComplete="current-password"
                    style={{
                      width: '100%',
                      padding: '15px 50px 15px 48px',
                      backgroundColor: 'rgba(18, 24, 36, 0.85)',
                      border: `1.5px solid ${passFocused ? '#E50914' : 'rgba(255, 255, 255, 0.1)'}`,
                      boxShadow: passFocused ? '0 0 0 3px rgba(229, 9, 20, 0.22)' : 'none',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '0.95rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontFamily: "'Plus Jakarta Sans', sans-serif"
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{
                      position: 'absolute', right: 14,
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: showPass ? '#E50914' : '#64748b',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      padding: '6px', borderRadius: '6px',
                      transition: 'color 0.2s ease'
                    }}
                    title={showPass ? "Hide password" : "Show password"}
                  >
                    <EyeIcon show={showPass} />
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="login-btn-elevate"
                style={{
                  width: '100%', padding: '16px',
                  background: loading
                    ? 'rgba(229, 9, 20, 0.4)'
                    : 'linear-gradient(135deg, #E50914 0%, #B20610 100%)',
                  border: 'none', borderRadius: '12px',
                  color: '#ffffff', fontSize: '1rem', fontWeight: '700',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  marginTop: '8px',
                  boxShadow: '0 6px 20px rgba(229, 9, 20, 0.32)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                  transition: 'all 0.25s ease', letterSpacing: '0.3px'
                }}
              >
                {loading ? (
                  <>
                    <SpinnerIcon />
                    <span>Verifying Credentials…</span>
                  </>
                ) : (
                  <>
                    <span>Continue to Security Code</span>
                    <ArrowRightIcon />
                  </>
                )}
              </button>
            </form>

            {/* Footer Security Notice */}
            <div style={{
              marginTop: 36,
              padding: '16px 20px',
              backgroundColor: 'rgba(18, 24, 36, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <div style={{ color: '#E50914', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                <LockIcon />
              </div>
              <p style={{ color: '#64748b', fontSize: '0.78rem', lineHeight: 1.5, margin: 0, fontWeight: '500' }}>
                Authorized station personnel only. System access is monitored by Elgon Radio IT Security.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default StaffLoginPage;
