import React, { useState, useEffect } from 'react';

const STEPS = [
  { icon: '📧', label: 'Email address verified' },
  { icon: '🔑', label: 'Password authenticated' },
  { icon: '🔐', label: 'MFA code confirmed' },
  { icon: '📋', label: 'Checking role & permissions' },
  { icon: '✅', label: 'Access granted!' },
];

const VerifyingPage = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = STEPS.map((_, i) =>
      setTimeout(() => setStep(i + 1), (i + 1) * 650)
    );
    const done = setTimeout(onComplete, (STEPS.length + 1) * 650 + 300);
    return () => { timers.forEach(clearTimeout); clearTimeout(done); };
  }, [onComplete]);

  const allDone = step >= STEPS.length;

  return (
    <div style={{
      minHeight: '100vh', backgroundColor: '#080d1a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{ width: '100%', maxWidth: 460, textAlign: 'center' }}>

        {/* Animated shield */}
        <div style={{
          width: 100, height: 100, borderRadius: '50%', margin: '0 auto 36px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.6rem',
          background: allDone
            ? 'linear-gradient(135deg, #10b981, #059669)'
            : 'linear-gradient(135deg, rgba(230,0,0,0.18), rgba(230,0,0,0.04))',
          border: `3px solid ${allDone ? '#10b981' : 'rgba(230,0,0,0.3)'}`,
          boxShadow: allDone
            ? '0 0 40px rgba(16,185,129,0.35), 0 0 80px rgba(16,185,129,0.12)'
            : '0 0 40px rgba(230,0,0,0.2)',
          transition: 'all 0.6s ease',
          animation: allDone ? 'pulseGlow 2s 1' : 'none'
        }}>
          {allDone ? '✅' : '🛡️'}
        </div>

        <h2 style={{
          color: '#ffffff', fontSize: '1.8rem', fontWeight: '800',
          marginBottom: 36, transition: 'all 0.4s'
        }}>
          {allDone ? 'Access Granted!' : 'Authenticating…'}
        </h2>

        {/* Step list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}>
          {STEPS.map((s, i) => {
            const done    = step > i;
            const current = step === i;
            return (
              <div
                key={i}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 20px', borderRadius: 14,
                  backgroundColor: done
                    ? 'rgba(16,185,129,0.08)'
                    : current
                    ? 'rgba(230,0,0,0.06)'
                    : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${done
                    ? 'rgba(16,185,129,0.2)'
                    : current
                    ? 'rgba(230,0,0,0.18)'
                    : 'rgba(255,255,255,0.04)'}`,
                  opacity: done || current ? 1 : 0.3,
                  transform: done || current ? 'none' : 'translateX(-8px)',
                  transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  transitionDelay: `${i * 0.05}s`
                }}
              >
                <span style={{ fontSize: '1.2rem', minWidth: 24, textAlign: 'center' }}>
                  {done ? '✅' : current ? '⟳' : s.icon}
                </span>
                <span style={{
                  fontSize: '0.92rem', fontWeight: '700',
                  color: done ? '#10b981' : current ? '#e60000' : '#374151',
                  transition: 'color 0.4s'
                }}>
                  {s.label}
                </span>
                {done && (
                  <span style={{ marginLeft: 'auto', color: '#10b981', fontWeight: '800', fontSize: '0.8rem' }}>
                    ✓
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {allDone && (
          <p style={{
            color: '#10b981', fontSize: '0.9rem', fontWeight: '700',
            marginTop: 28, animation: 'fadeInUp 0.5s ease'
          }}>
            Redirecting to your dashboard…
          </p>
        )}
      </div>
    </div>
  );
};

export default VerifyingPage;
