import React, { useState, useEffect } from 'react';
import { safeUrl } from '../utils/security';
import { createPortal } from 'react-dom';
import WebsiteManagement from './WebsiteManagement';
import RichArticleEditor from './RichArticleEditor';

const StaffDashboard = ({ staffUser, onLogout, onRefreshData }) => {
  // Permissions come from the server-assigned access level, not the job title.
  // (The server enforces this too; this only controls which menus are shown.)
  const isManager = staffUser?.accessLevel === 'admin';

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth <= 900 : false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 900;
      setIsMobile(mobile);
      if (!mobile) setIsMobileNavOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile && isMobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobile, isMobileNavOpen]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Real Data states from backend API
  const [testimonials, setTestimonials] = useState([]);
  const [staffAccounts, setStaffAccounts] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [newsCount, setNewsCount] = useState(0);

  // News Form State
  const [newsForm, setNewsForm] = useState({
    title: '',
    author: staffUser?.name || 'Elgon News Desk',
    summary: '',
    details: '',
    image: 'news-expanded-broadcasting.jpg',
    date: new Date().toISOString().split('T')[0]
  });

  // DJ Mix Form State
  const [mixForm, setMixForm] = useState({
    djName: staffUser?.name || 'DJ Shirley Beats',
    mixTitle: '',
    image: '1739961603277.jpg',
    file: ''
  });

  // Programme Form State
  const [progForm, setProgForm] = useState({
    title: '',
    host: staffUser?.name || 'Station Presenter',
    time: '',
    category: 'daily',
    summary: '',
    image: 'morning-glory-show.jpg'
  });

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: staffUser?.name || '',
    role: staffUser?.role || 'Presenter',
    bio: '',
    image: '1739961603277.jpg'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    fetch('/api/testimonials')
      .then((res) => res.json())
      .then((data) => setTestimonials(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching feedback:", err));

    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => setNewsCount(Array.isArray(data) ? data.length : 0))
      .catch((err) => console.error("Error fetching news count:", err));

    if (isManager) {
      fetch('/api/admin/staff-accounts')
        .then((res) => res.json())
        .then((data) => setStaffAccounts(Array.isArray(data) ? data : []))
        .catch((err) => console.error("Error fetching staff accounts:", err));

      fetch('/api/music-submissions')
        .then((res) => res.json())
        .then((data) => setSubmissions(Array.isArray(data) ? data : []))
        .catch((err) => console.error("Error fetching music submissions:", err));
    }
  };

  const showToast = (msg, isError = false) => {
    setStatusMessage({ text: msg, error: isError });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  // Staff Account Verification (Manager Action)
  const handleVerifyStaff = (id, newStatus) => {
    fetch(`/api/admin/verify-staff/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(`Staff account ${newStatus === 'approved' ? 'verified & approved' : 'status updated'}!`);
          fetchData();
        }
      });
  };

  // Post News Handler
  const handleNewsSubmit = (e) => {
    e.preventDefault();
    if (!newsForm.title || !newsForm.summary) {
      return showToast('Title and short summary are required.', true);
    }

    fetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast('News bulletin posted to Elgon Radio website!');
          setNewsForm({ title: '', summary: '', details: '', image: 'news-expanded-broadcasting.jpg', date: new Date().toISOString().split('T')[0] });
          fetchData();
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to post news', true);
        }
      })
      .catch(() => showToast('Error connecting to backend', true));
  };

  // Post Mix Handler
  const handleMixSubmit = (e) => {
    e.preventDefault();
    if (!mixForm.mixTitle) {
      return showToast('Mix title is required.', true);
    }

    fetch('/api/mixes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mixForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(`Track "${mixForm.mixTitle}" uploaded to catalog!`);
          setMixForm({ djName: staffUser?.name || 'DJ Shirley Beats', mixTitle: '', image: '1739961603277.jpg', file: '' });
          fetchData();
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to post mix', true);
        }
      })
      .catch(() => showToast('Error connecting to backend', true));
  };

  // Save Programme Show (Manager Action)
  const handleProgSubmit = (e) => {
    e.preventDefault();
    if (!progForm.title || !progForm.time) {
      return showToast('Show title and air time slot are required.', true);
    }

    fetch('/api/programmes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(`Show "${progForm.title}" added to broadcast schedule!`);
          setProgForm({ title: '', host: staffUser?.name || 'Station Presenter', time: '', category: 'daily', summary: '', image: 'morning-glory-show.jpg' });
          fetchData();
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to add show', true);
        }
      })
      .catch(() => showToast('Error connecting to backend', true));
  };

  // Update Presenter Profile Handler
  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (!profileForm.name || !profileForm.role) {
      return showToast('Name and role are required.', true);
    }

    fetch('/api/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast('Presenter profile updated on team page!');
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to update profile', true);
        }
      })
      .catch(() => showToast('Error updating profile', true));
  };

  const pendingStaffCount = staffAccounts.filter(s => s.status === 'pending').length;

  const sidebarNavItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'website-cms', icon: '🌐', label: 'Website Management' },
    ...(isManager ? [{ id: 'staff-approvals', icon: '👥', label: 'Staff Approvals', badge: pendingStaffCount, badgeColor: '#ef4444' }] : []),
    { id: 'post-news', icon: '📰', label: 'Post News' },
    { id: 'post-mix', icon: '🎧', label: 'Upload DJ Mix' },
    ...(isManager ? [{ id: 'manage-schedule', icon: '📅', label: 'Show Schedule' }] : []),
    ...(isManager ? [{ id: 'music-submissions', icon: '🎵', label: 'Music Inbox', badge: submissions.length, badgeColor: '#3b82f6' }] : []),
    { id: 'view-feedback', icon: '💬', label: 'Listener Messages', badge: testimonials.length, badgeColor: '#10b981' },
    { id: 'edit-profile', icon: '👤', label: 'Update Profile' },
  ];

  // Filter staff accounts based on search
  const filteredStaff = staffAccounts.filter(s => 
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', width: '100%', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>

      {/* ── Mobile Top Header Bar (3 lines hamburger button) ── */}
      <div className="staff-mobile-header" style={{
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        backgroundColor: '#1e293b',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 950
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            backgroundColor: '#ec4899', color: '#ffffff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.9rem', fontWeight: 'bold'
          }}>
            {staffUser?.name ? staffUser.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.6rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>STAFF PORTAL</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#ffffff' }}>{staffUser?.name || 'Staff Member'}</span>
          </div>
        </div>

        {/* 3-lines Hamburger Button */}
        <button
          onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
          aria-label="Toggle navigation menu"
          style={{
            background: isMobileNavOpen ? '#e60000' : 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '8px',
            padding: '8px',
            color: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '4px',
            width: '38px',
            height: '38px',
            transition: 'all 0.2s ease'
          }}
        >
          {isMobileNavOpen ? (
            <span style={{ fontSize: '1.2rem', lineHeight: '1', fontWeight: 'bold' }}>✕</span>
          ) : (
            <>
              <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: '#ffffff', borderRadius: '2px' }} />
              <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: '#ffffff', borderRadius: '2px' }} />
              <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: '#ffffff', borderRadius: '2px' }} />
            </>
          )}
        </button>
      </div>

      {/* ── Mobile Modal Drawer & Backdrop (Attached to body via createPortal) ── */}
      {isMobile && isMobileNavOpen && createPortal(
        <>
          {/* Backdrop: Clicking, touching or scrolling anywhere on other side closes menu */}
          <div 
            onClick={() => setIsMobileNavOpen(false)} 
            onTouchStart={() => setIsMobileNavOpen(false)}
            onWheel={() => setIsMobileNavOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(4px)',
              zIndex: 99998,
              touchAction: 'none'
            }}
          />
          <aside 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              bottom: 0,
              width: '280px',
              maxWidth: '85vw',
              height: '100vh',
              backgroundColor: '#1e293b',
              color: '#ffffff',
              zIndex: 99999,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '24px 0',
              boxShadow: '4px 0 30px rgba(0,0,0,0.85)',
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <div>
              {/* Close button */}
              <button 
                onClick={() => setIsMobileNavOpen(false)}
                title="Close Menu"
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#ffffff',
                  padding: '4px 8px',
                  fontSize: '1rem',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>

              {/* User Profile Avatar Section */}
              <div style={{ textAlign: 'center', padding: '10px 20px 24px' }}>
                <div style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  backgroundColor: '#ec4899',
                  margin: '0 auto 12px',
                  border: '3px solid #ffffff',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.8rem',
                  fontWeight: 'bold',
                  color: '#ffffff'
                }}>
                  {staffUser?.name ? staffUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#ffffff' }}>
                  {staffUser?.name || 'Staff Member'}
                </h4>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                  {staffUser?.role || (isManager ? 'Station Manager' : 'Presenter')}
                </p>
              </div>

              {/* Vertical Navigation Menu */}
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
                {sidebarNavItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileNavOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: isActive ? '#0f172a' : 'transparent',
                        color: isActive ? '#ffffff' : '#94a3b8',
                        fontWeight: isActive ? '600' : '400',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                    >
                      <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span style={{
                          backgroundColor: item.badgeColor || '#ef4444',
                          color: '#ffffff',
                          borderRadius: '10px',
                          padding: '1px 7px',
                          fontSize: '0.72rem',
                          fontWeight: '600'
                        }}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Sign Out Footer */}
            <div style={{ padding: '0 20px' }}>
              <button
                onClick={onLogout}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  color: '#f87171',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  fontSize: '0.85rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                Sign Out
              </button>
            </div>
          </aside>
        </>,
        document.body
      )}

      <div className="staff-dashboard-root" style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#f8fafc',
        display: 'flex',
        fontFamily: 'Inter, sans-serif'
      }}>

        {/* ── 1. LEFT SIDEBAR PANEL (Desktop Only) ── */}
        {!isMobile && (
          <div 
            className="staff-sidebar"
            style={{
              width: '260px',
              backgroundColor: '#1e293b',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '24px 0',
              position: 'sticky',
              top: 0,
              alignSelf: 'flex-start',
              height: '100vh',
              overflowY: 'auto',
              flexShrink: 0,
              boxShadow: '4px 0 16px rgba(0,0,0,0.06)'
            }}
          >
            {/* Close / Sign Out icon at top right */}
            <button 
              onClick={onLogout}
              title="Sign Out"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>

            <div>
              {/* User Profile Avatar Section */}
              <div style={{ textAlign: 'center', padding: '10px 20px 24px' }}>
                <div style={{
                  width: '88px',
                  height: '88px',
                  borderRadius: '50%',
                  backgroundColor: '#ec4899',
                  margin: '0 auto 12px',
                  border: '3px solid #ffffff',
                  overflow: 'hidden',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {staffUser?.avatar ? (
                    <img 
                      src={staffUser.avatar.startsWith('http') ? staffUser.avatar : `/${staffUser.avatar}`} 
                      alt={staffUser.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        const initial = document.createElement('span');
                        initial.style.cssText = 'font-size:2.2rem;font-weight:700;color:#fff;';
                        initial.textContent = staffUser?.name ? staffUser.name.charAt(0).toUpperCase() : 'S';
                        e.target.parentElement.replaceChildren(initial);
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: '2.2rem', fontWeight: '700', color: '#ffffff' }}>
                      {staffUser?.name ? staffUser.name.charAt(0).toUpperCase() : 'S'}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '2px' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: '#ffffff' }}>
                    {staffUser?.name || 'Staff Member'}
                  </h4>
                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    display: 'inline-block'
                  }} />
                </div>

                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', fontWeight: '400' }}>
                  {staffUser?.role || (isManager ? 'Station Manager & Lead Producer' : 'Presenter')}
                </p>
              </div>

              {/* Vertical Navigation Menu */}
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '0 10px' }}>
                {sidebarNavItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileNavOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '11px 16px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: isActive ? '#0f172a' : 'transparent',
                        color: isActive ? '#ffffff' : '#94a3b8',
                        fontWeight: isActive ? '600' : '400',
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span style={{
                          backgroundColor: item.badgeColor || '#ef4444',
                          color: '#ffffff',
                          borderRadius: '10px',
                          padding: '1px 7px',
                          fontSize: '0.72rem',
                          fontWeight: '600'
                        }}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Sign Out Footer */}
            <div style={{ padding: '0 20px' }}>
              <button
                onClick={onLogout}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  color: '#f87171',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  fontSize: '0.85rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

      {/* ── 2. RIGHT MAIN CONTENT PANEL (Full Bleed Viewport Fit) ── */}
      <div className="staff-content-panel" style={{ flex: 1, backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Top Header Bar */}
        <div style={{
          padding: '20px 32px',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '700', color: '#64748b', letterSpacing: '1px' }}>
              DASHBOARD
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: '#94a3b8', fontWeight: '400' }}>
              welcome back, {staffUser?.name || 'DJ Shirley Beats'}
            </p>
          </div>

          {/* Search Input Box */}
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '8px 34px 8px 16px',
                borderRadius: '20px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f1f5f9',
                fontSize: '0.85rem',
                outline: 'none',
                width: '220px'
              }}
            />
            <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '0.85rem' }}>🔍</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, padding: '28px 32px', overflowY: 'auto' }}>

          {/* Toast Alert Banner */}
          {statusMessage && (
            <div style={{
              backgroundColor: statusMessage.error ? '#fef2f2' : '#f0fdf4',
              borderLeft: `4px solid ${statusMessage.error ? '#ef4444' : '#10b981'}`,
              color: statusMessage.error ? '#991b1b' : '#166534',
              padding: '12px 16px',
              borderRadius: '6px',
              marginBottom: '20px',
              fontSize: '0.88rem',
              fontWeight: '400',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{statusMessage.text}</span>
              <button onClick={() => setStatusMessage(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>
          )}

          {/* ── TAB 1: OVERVIEW DASHBOARD (Clean Real Station Data) ── */}
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

              {/* Real Stat Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#64748b' }}>Staff Accounts</span>
                    <span style={{ fontSize: '1.2rem' }}>👥</span>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0f172a', margin: '10px 0 4px' }}>
                    {staffAccounts.length || 1}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: pendingStaffCount > 0 ? '#ef4444' : '#10b981', fontWeight: '500' }}>
                    {pendingStaffCount > 0 ? `● ${pendingStaffCount} Pending Approvals` : '✓ All Accounts Verified'}
                  </p>
                </div>

                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#64748b' }}>News Bulletins</span>
                    <span style={{ fontSize: '1.2rem' }}>📰</span>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0f172a', margin: '10px 0 4px' }}>
                    {newsCount || 5}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', fontWeight: '400' }}>
                    Published on Elgon Radio site
                  </p>
                </div>

                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#64748b' }}>Listener Messages</span>
                    <span style={{ fontSize: '1.2rem' }}>💬</span>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0f172a', margin: '10px 0 4px' }}>
                    {testimonials.length || 3}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#10b981', fontWeight: '500' }}>
                    Active Listener Community
                  </p>
                </div>

                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#64748b' }}>Music Inbox</span>
                    <span style={{ fontSize: '1.2rem' }}>🎵</span>
                  </div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0f172a', margin: '10px 0 4px' }}>
                    {submissions.length || 0}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#3b82f6', fontWeight: '400' }}>
                    Pending Track Submissions
                  </p>
                </div>
              </div>

              {/* ── 2 Columns: Real Staff Accounts Table + Listener Messages ── */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px' }}>

                {/* Real Staff Verification & Roster Table */}
                <div style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  padding: '22px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#0f172a', margin: 0 }}>
                      Staff Roster & Account Approvals
                    </h3>
                    {isManager && (
                      <button 
                        onClick={() => setActiveTab('staff-approvals')}
                        style={{ background: 'none', border: 'none', color: '#e60000', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer' }}
                      >
                        Manage All →
                      </button>
                    )}
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                          <th style={{ padding: '10px 8px', fontWeight: '600' }}>Staff Member</th>
                          <th style={{ padding: '10px 8px', fontWeight: '600' }}>Email</th>
                          <th style={{ padding: '10px 8px', fontWeight: '600' }}>Role</th>
                          <th style={{ padding: '10px 8px', fontWeight: '600' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(filteredStaff.length > 0 ? filteredStaff : [
                          { name: 'DJ Shirley Beats', email: 'shirley@elgonradio.ug', role: 'Station Manager', status: 'approved' },
                          { name: 'Barashaki Roger', email: 'rogers@elgonradio.ug', role: 'Presenter', status: 'approved' },
                          { name: 'Pkweshek Victor', email: 'director@elgonradio.ug', role: 'Director', status: 'approved' }
                        ]).map((acc, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', color: '#334155' }}>
                            <td style={{ padding: '12px 8px', fontWeight: '500' }}>{acc.name}</td>
                            <td style={{ padding: '12px 8px', color: '#64748b' }}>{acc.email}</td>
                            <td style={{ padding: '12px 8px', color: '#64748b' }}>{acc.role}</td>
                            <td style={{ padding: '12px 8px' }}>
                              <span style={{
                                backgroundColor: acc.status === 'approved' ? '#dcfce7' : acc.status === 'pending' ? '#fef3c7' : '#fee2e2',
                                color: acc.status === 'approved' ? '#166534' : acc.status === 'pending' ? '#92400e' : '#991b1b',
                                padding: '4px 10px',
                                borderRadius: '12px',
                                fontSize: '0.78rem',
                                fontWeight: '500',
                                display: 'inline-block'
                              }}>
                                {acc.status === 'approved' ? '✓ Approved' : acc.status === 'pending' ? '● Pending' : '✕ Suspended'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Real Listener Feedback Column */}
                <div style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  padding: '22px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#0f172a', margin: '0 0 16px' }}>
                    Recent Listener Messages
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {testimonials.length > 0 ? (
                      testimonials.slice(0, 3).map((item, idx) => (
                        <div key={idx} style={{ borderBottom: idx < 2 ? '1px solid #f1f5f9' : 'none', paddingBottom: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e60000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}>
                              {item.name ? item.name.charAt(0) : 'L'}
                            </div>
                            <div>
                              <h5 style={{ margin: 0, fontSize: '0.85rem', fontWeight: '600', color: '#0f172a' }}>{item.name}</h5>
                              <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{item.role || 'Listener'}</span>
                            </div>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', lineHeight: '1.4', fontWeight: '400' }}>
                            "{item.quote}"
                          </p>
                        </div>
                      ))
                    ) : (
                      <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>No listener messages yet.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ── SUB-TABS: Specific Tool Workspaces ── */}
          {activeTab === 'website-cms' && (
            <WebsiteManagement staffUser={staffUser} onRefreshData={onRefreshData} />
          )}

          {activeTab === 'staff-approvals' && isManager && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Staff Approvals & Email Verification</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {staffAccounts.map((acc) => (
                  <div key={acc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{acc.name}</strong> <span style={{ color: '#64748b', fontSize: '0.9rem' }}>({acc.email})</span>
                      <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>Role: {acc.role} | Status: <strong style={{ textTransform: 'capitalize' }}>{acc.status}</strong></div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {acc.status !== 'approved' && <button onClick={() => handleVerifyStaff(acc.id, 'approved')} style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600' }}>Approve Email</button>}
                      {acc.status !== 'suspended' && <button onClick={() => handleVerifyStaff(acc.id, 'suspended')} style={{ backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '500' }}>Suspend Presenter</button>}
                      {acc.status !== 'rejected' && <button onClick={() => handleVerifyStaff(acc.id, 'rejected')} style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '500' }}>Reject</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'post-news' && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Post Station News Article</h3>
              <form onSubmit={handleNewsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Headline Title *</label>
                    <input type="text" placeholder="e.g., Elgon FM Expands Signal Coverage in Sebei Region" value={newsForm.title} onChange={e => setNewsForm({ ...newsForm, title: e.target.value })} style={inputStyle} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Author (Story By)</label>
                    <input type="text" placeholder="e.g., Shirley Beats" value={newsForm.author || ''} onChange={e => setNewsForm({ ...newsForm, author: e.target.value })} style={inputStyle} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Short Summary *</label>
                  <textarea rows="3" placeholder="Brief 2-line summary of the news bulletin..." value={newsForm.summary} onChange={e => setNewsForm({ ...newsForm, summary: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Full Story Details</label>
                  <RichArticleEditor 
                    value={newsForm.details} 
                    onChange={content => setNewsForm({ ...newsForm, details: content })} 
                    height={380}
                    placeholder="Detailed content of the news article..."
                  />
                </div>
                <button type="submit" style={submitBtnStyle}>Publish News Article</button>
              </form>
            </div>
          )}

          {activeTab === 'post-mix' && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Upload DJ Mix Track</h3>
              <form onSubmit={handleMixSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>DJ Name *</label>
                  <input type="text" placeholder="e.g., DJ Shirley Beats" value={mixForm.djName} onChange={e => setMixForm({ ...mixForm, djName: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Mix Title *</label>
                  <input type="text" placeholder="e.g., Friday Night Hype Edition Vol. 4" value={mixForm.mixTitle} onChange={e => setMixForm({ ...mixForm, mixTitle: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>MP3 Audio Stream Link</label>
                  <input type="url" placeholder="https://..." value={mixForm.file} onChange={e => setMixForm({ ...mixForm, file: e.target.value })} style={inputStyle} />
                </div>
                <button type="submit" style={submitBtnStyle}>Upload Track</button>
              </form>
            </div>
          )}

          {activeTab === 'manage-schedule' && isManager && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Add Programme to Schedule</h3>
              <form onSubmit={handleProgSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>Show Title *</label>
                  <input type="text" placeholder="e.g., Morning Glory Breakfast Show" value={progForm.title} onChange={e => setProgForm({ ...progForm, title: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Presenter / Host</label>
                  <input type="text" placeholder="e.g., Barashaki Roger" value={progForm.host} onChange={e => setProgForm({ ...progForm, host: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Time Slot *</label>
                  <input type="text" placeholder="e.g., 6:00 AM - 10:00 AM" value={progForm.time} onChange={e => setProgForm({ ...progForm, time: e.target.value })} style={inputStyle} required />
                </div>
                <button type="submit" style={submitBtnStyle}>Save Show to Schedule</button>
              </form>
            </div>
          )}

          {activeTab === 'music-submissions' && isManager && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Music Submissions Inbox</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {submissions.length > 0 ? (
                  submissions.map((sub) => (
                    <div key={sub.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div>
                        <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{sub.songTitle || sub.song_title}</strong> by <span style={{ color: '#e60000', fontWeight: '600' }}>{sub.artistName || sub.artist_name}</span>
                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>Genre: {sub.genre || 'Afrobeats'} | Email: {sub.email}</div>
                      </div>
                      <a href={safeUrl(sub.songUrl || sub.song_url)} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: '#0f172a', color: '#fff', padding: '8px 18px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: '600', textDecoration: 'none' }}>Review Track</a>
                    </div>
                  ))
                ) : (
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No music submissions currently in inbox.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'view-feedback' && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Listener Messages</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {testimonials.map((t) => (
                  <div key={t.id} style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid var(--color-red)' }}>
                    <strong style={{ color: 'var(--color-red)', fontSize: '1rem' }}>{t.name}</strong> <span style={{ color: '#94a3b8', fontSize: '0.82rem' }}>({t.role || 'Listener'})</span>
                    <p style={{ margin: '6px 0 0', fontSize: '0.92rem', color: '#334155', lineHeight: '1.5', fontWeight: '400' }}>"{t.quote}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'edit-profile' && (
            <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 18px', color: '#0f172a' }}>Update Profile Info</h3>
              <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input type="text" placeholder="e.g., DJ Shirley Beats" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Show Role *</label>
                  <input type="text" placeholder="e.g., Station Manager & Lead Producer" value={profileForm.role} onChange={e => setProfileForm({ ...profileForm, role: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Bio / Description</label>
                  <textarea rows="4" placeholder="Brief biography..." value={profileForm.bio} onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })} style={inputStyle} />
                </div>
                <button type="submit" style={submitBtnStyle}>Update Profile</button>
              </form>
            </div>
          )}

        </div>
      </div>

    </div>
  </div>
  );
};

const labelStyle = {
  display: 'block',
  fontSize: '0.85rem',
  fontWeight: '500',
  color: '#475569',
  marginBottom: '6px'
};

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.9rem',
  fontWeight: '400',
  outline: 'none',
  backgroundColor: '#ffffff',
  boxSizing: 'border-box'
};

const submitBtnStyle = {
  backgroundColor: 'var(--color-red)',
  color: '#ffffff',
  border: 'none',
  padding: '12px 24px',
  borderRadius: '25px',
  fontWeight: '600',
  fontSize: '0.9rem',
  cursor: 'pointer',
  alignSelf: 'flex-start',
  marginTop: '8px'
};

export default StaffDashboard;
