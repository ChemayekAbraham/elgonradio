import React, { useState } from 'react';
import StaffLoginPage from './StaffLoginPage';
import StaffMFAPage from './StaffMFAPage';
import StaffVerifyingPage from './StaffVerifyingPage';
import StaffDashboard from './StaffDashboard';

/**
 * StaffPortal — full auth state machine
 * Accessible via:  staff.localhost:3000  OR  localhost:3000?staff
 * Flow: login → mfa → verifying → dashboard
 */
const StaffPortal = ({ onRefreshData }) => {
  const [authStep, setAuthStep]   = useState('login');
  const [mfaData, setMfaData]     = useState(null);   // { email, mfaCode }
  const [staffUser, setStaffUser] = useState(null);

  const handleLoginSuccess = (data) => {
    setMfaData(data);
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
    setStaffUser(null);
    setMfaData(null);
    setAuthStep('login');
  };

  if (authStep === 'login')
    return <StaffLoginPage onLoginSuccess={handleLoginSuccess} />;

  if (authStep === 'mfa')
    return (
      <StaffMFAPage
        email={mfaData.email}
        mfaCode={mfaData.mfaCode}
        onSuccess={handleMFASuccess}
        onBack={() => setAuthStep('login')}
      />
    );

  if (authStep === 'verifying')
    return <StaffVerifyingPage onComplete={handleVerifyComplete} />;

  if (authStep === 'dashboard')
    return (
      <StaffDashboard
        staffUser={staffUser}
        onLogout={handleLogout}
        onRefreshData={onRefreshData || (() => {})}
      />
    );

  return null;
};

export default StaffPortal;
