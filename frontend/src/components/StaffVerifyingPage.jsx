import React, { useEffect } from 'react';
import StaffAuthLayout from './StaffAuthLayout';

// Short confirmation after MFA succeeds, then continues to the dashboard.
const VerifyingPage = ({ onComplete, portal = 'staff', user }) => {
  useEffect(() => {
    const t = setTimeout(onComplete, 1100);
    return () => clearTimeout(t);
  }, [onComplete]);

  const firstName = (user?.name || '').split(' ')[0];

  return (
    <StaffAuthLayout portal={portal} step={3}>
      <div style={{ textAlign: 'center', padding: '12px 0' }} role="status" aria-live="polite">
        <div style={{
          width: 72, height: 72, margin: '0 auto 22px', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(16, 185, 129, 0.12)', border: '2px solid rgba(16, 185, 129, 0.5)', color: '#34d399'
        }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="sa-title">{firstName ? `Welcome, ${firstName}` : 'You’re signed in'}</h2>
        <p className="sa-subtitle" style={{ marginBottom: 0 }}>
          Opening your {portal === 'admin' ? 'Studio Admin dashboard' : 'dashboard'}…
        </p>
      </div>
    </StaffAuthLayout>
  );
};

export default VerifyingPage;
