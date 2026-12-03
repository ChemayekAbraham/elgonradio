import React, { useEffect, useState } from 'react';
import StaffLoginPage from './StaffLoginPage';
import StaffMFAPage from './StaffMFAPage';
import StaffVerifyingPage from './StaffVerifyingPage';
import StaffDashboard from './StaffDashboard';
import StaffAuthLayout from './StaffAuthLayout';

/**
 * StaffPortal — full auth state machine
 * Accessible via:  staff.localhost:3000  OR  localhost:3000?staff
 * Flow: (restore session) → login → mfa → verifying → dashboard
 *
 * The session lives in an httpOnly cookie set by the server; the browser never
 * sees the token. Every API call is authorised server-side.
 *
 * Props:
 *  - requireAdmin: only station admins may pass (used for the Studio admin portal)
 *  - children: optional render function (user, logout) => element, replaces the staff dashboard
 */
const StaffPortal = ({ onRefreshData, requireAdmin = false, children }) => {
  const [authStep, setAuthStep]   = useState('checking');
  const [mfaEmail, setMfaEmail]   = useState('');
  const [staffUser, setStaffUser] = useState(null);
  const portal = requireAdmin ? 'admin' : 'staff';

  // Restore an existing session after a page reload.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && data.success) {
          setStaffUser(data.user);
          setAuthStep('dashboard');
        } else {
          setAuthStep('login');
        }
      })
      .catch(() => !cancelled && setAuthStep('login'));
    return () => { cancelled = true; };
  }, []);

  const handleLoginSuccess = (data) => {
    setMfaEmail(data.email);
    setAuthStep('mfa');
  };

  const handleMFASuccess = (user) => {
    setStaffUser(user);
    setAuthStep('verifying');
  };

  const handleVerifyComplete = () => {
    setAuthStep('dashboard');
  };

  const handleLogout = () => {
    fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
      setStaffUser(null);
      setMfaEmail('');
      setAuthStep('login');
    });
  };

  if (authStep === 'checking')
    return <div style={{ minHeight: '100vh', backgroundColor: '#0b0f17' }} aria-busy="true" />;

  if (authStep === 'login')
    return <StaffLoginPage onLoginSuccess={handleLoginSuccess} portal={portal} />;

  if (authStep === 'mfa')
    return (
      <StaffMFAPage
        email={mfaEmail}
        onSuccess={handleMFASuccess}
        onBack={() => setAuthStep('login')}
        portal={portal}
      />
    );

  if (authStep === 'verifying')
    return <StaffVerifyingPage onComplete={handleVerifyComplete} portal={portal} user={staffUser} />;

  if (authStep === 'dashboard') {
    if (requireAdmin && staffUser?.accessLevel !== 'admin') {
      return (
        <StaffAuthLayout portal="admin" step={3}>
          <h2 className="sa-title">Admin access required</h2>
          <p className="sa-subtitle">
            You’re signed in as <strong>{staffUser?.email}</strong>, which doesn’t have Studio Admin access.
            Use the staff portal instead, or ask the station manager for admin access.
          </p>
          <a className="sa-btn" href="/?staff" style={{ textDecoration: 'none' }}>Go to the staff portal</a>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
            <button type="button" className="sa-link-btn" onClick={handleLogout}>Sign out</button>
          </div>
        </StaffAuthLayout>
      );
    }
    if (typeof children === 'function') return children(staffUser, handleLogout);
    return (
      <StaffDashboard
        staffUser={staffUser}
        onLogout={handleLogout}
        onRefreshData={onRefreshData || (() => {})}
      />
    );
  }

  return null;
};

export default StaffPortal;
