import React, { useState, useEffect } from 'react';

const StaffDashboard = ({ staffUser, onLogout, onRefreshData }) => {
  const isManager = Boolean(
    staffUser?.role?.toLowerCase().includes('manager') || 
    staffUser?.role?.toLowerCase().includes('producer') ||
    staffUser?.email === 'shirley@elgonradio.ug'
  );

  const [activeTab, setActiveTab] = useState(isManager ? 'staff-approvals' : 'post-news');
  const [statusMessage, setStatusMessage] = useState(null);
  
  // Data states for manager view
  const [testimonials, setTestimonials] = useState([]);
  const [staffAccounts, setStaffAccounts] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  // News Form State
  const [newsForm, setNewsForm] = useState({
    title: '',
    summary: '',
    details: '',
    image: 'news-expanded-broadcasting.jpg',
    date: ''
  });

  // DJ Mix Form State
  const [mixForm, setMixForm] = useState({
    djName: staffUser?.name || 'DJ Erico',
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
          showToast('📰 News bulletin posted to Elgon Radio website!');
          setNewsForm({ title: '', summary: '', details: '', image: 'news-expanded-broadcasting.jpg', date: '' });
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to post news', true);
        }
      })
      .catch((err) => showToast('Error connecting to backend', true));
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
          showToast(`🎧 Track "${mixForm.mixTitle}" uploaded to your catalog!`);
          setMixForm({ djName: staffUser?.name || 'DJ Erico', mixTitle: '', image: '1739961603277.jpg', file: '' });
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to post mix', true);
        }
      })
      .catch((err) => showToast('Error connecting to backend', true));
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
          showToast(`📅 Show "${progForm.title}" added to broadcast schedule!`);
          setProgForm({ title: '', host: staffUser?.name || 'Station Presenter', time: '', category: 'daily', summary: '', image: 'morning-glory-show.jpg' });
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to add show', true);
        }
      })
      .catch((err) => showToast('Error connecting to backend', true));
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
          showToast('🎙️ Presenter profile updated on team page!');
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to update profile', true);
        }
      })
      .catch((err) => showToast('Error updating profile', true));
  };

  const pendingStaffCount = staffAccounts.filter(s => s.status === 'pending').length;

  return (
    <div className="fade-in-section" style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '100px 20px 60px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Presenter / Station Manager Welcome Banner */}
        <div style={{
          backgroundColor: 'var(--color-dark-surface)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          marginBottom: '30px',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          borderLeft: `6px solid ${isManager ? 'var(--accent-gold)' : 'var(--color-red)'}`
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{
                backgroundColor: isManager ? 'var(--accent-gold)' : '#10b981',
                color: isManager ? '#0f172a' : '#ffffff',
                fontSize: '0.75rem',
                fontWeight: '800',
                padding: '4px 10px',
                borderRadius: '12px',
                textTransform: 'uppercase'
              }}>
                {isManager ? '★ STATION MANAGER' : '✓ VERIFIED PRESENTER'}
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--accent-gold)', fontWeight: '700' }}>
                {staffUser?.email}
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', margin: 0, color: '#ffffff' }}>
              Welcome back, <span style={{ color: isManager ? 'var(--accent-gold)' : 'var(--color-red)' }}>{staffUser?.name || 'Presenter'}</span>!
            </h1>
            <p style={{ color: '#94a3b8', margin: '6px 0 0', fontSize: '1rem' }}>
              {staffUser?.role || 'Station Staff'} — Elgon Radio Main Domain Portal
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={onLogout}
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#f87171',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                padding: '12px 24px',
                borderRadius: '25px',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '0.95rem',
                transition: 'all 0.2s ease'
              }}
            >
              🔒 Sign Out
            </button>
          </div>
        </div>

        {/* Toast Alert Banner */}
        {statusMessage && (
          <div style={{
            backgroundColor: statusMessage.error ? '#fef2f2' : '#f0fdf4',
            borderLeft: `5px solid ${statusMessage.error ? '#ef4444' : '#10b981'}`,
            color: statusMessage.error ? '#991b1b' : '#166534',
            padding: '14px 20px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '24px',
            fontWeight: '600',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>{statusMessage.text}</span>
            <button 
              onClick={() => setStatusMessage(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Tabs for Manager or Presenter */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {isManager && (
            <button
              onClick={() => setActiveTab('staff-approvals')}
              style={{
                backgroundColor: activeTab === 'staff-approvals' ? 'var(--accent-gold)' : '#ffffff',
                color: activeTab === 'staff-approvals' ? '#0f172a' : 'var(--color-dark)',
                border: activeTab === 'staff-approvals' ? 'none' : '1px solid #cbd5e1',
                padding: '12px 22px',
                borderRadius: '30px',
                fontWeight: '800',
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>👥 Staff Email Approvals</span>
              {pendingStaffCount > 0 && (
                <span style={{ backgroundColor: '#ef4444', color: '#ffffff', borderRadius: '12px', padding: '2px 8px', fontSize: '0.75rem' }}>
                  {pendingStaffCount}
                </span>
              )}
            </button>
          )}

          {[
            { id: 'post-news', label: '📰 Post News Bulletin' },
            { id: 'post-mix', label: '🎧 Upload DJ Mix / Show Track' },
            { id: 'manage-schedule', label: '📅 Show Schedule', managerOnly: true },
            { id: 'music-submissions', label: '🎵 Music Submissions', managerOnly: true },
            { id: 'edit-profile', label: '🎙️ Update Profile' },
            { id: 'view-feedback', label: '📥 Listener Messages' }
          ].filter(t => !t.managerOnly || isManager).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                backgroundColor: activeTab === tab.id ? 'var(--color-red)' : '#ffffff',
                color: activeTab === tab.id ? '#ffffff' : 'var(--color-dark)',
                border: activeTab === tab.id ? 'none' : '1px solid #cbd5e1',
                padding: '12px 22px',
                borderRadius: '30px',
                fontWeight: '700',
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: activeTab === tab.id ? '0 4px 14px rgba(230,0,0,0.3)' : 'none',
                transition: 'var(--transition)'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* --- TAB CONTENT AREA --- */}

        {/* 1. MANAGER: STAFF EMAIL APPROVALS TAB */}
        {isManager && activeTab === 'staff-approvals' && (
          <div style={{ backgroundColor: '#ffffff', padding: '32px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: 'var(--color-dark)' }}>
                  👥 Staff Email Verification & Account Approvals
                </h2>
                <p style={{ color: 'var(--color-gray)', margin: '4px 0 0', fontSize: '0.9rem' }}>
                  Review presenter email requests submitted from the Team page before allowing login to presenter dashboards.
                </p>
              </div>
              <button 
                onClick={fetchData}
                style={{
                  backgroundColor: 'var(--color-gray-light)',
                  border: '1px solid #cbd5e1',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                🔄 Refresh Accounts
              </button>
            </div>

            {staffAccounts.length === 0 ? (
              <p style={{ color: 'var(--color-gray)' }}>No staff registration requests found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {staffAccounts.map((account) => (
                  <div key={account.id} style={{
                    backgroundColor: '#f8fafc',
                    padding: '18px',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: `4px solid ${
                      account.status === 'approved' ? '#10b981' : account.status === 'rejected' ? '#ef4444' : 'var(--accent-gold)'
                    }`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>{account.name}</h4>
                        <span style={{
                          backgroundColor: account.status === 'approved' ? '#d1fae5' : account.status === 'suspended' ? '#fef3c7' : account.status === 'rejected' ? '#fee2e2' : '#e0f2fe',
                          color: account.status === 'approved' ? '#065f46' : account.status === 'suspended' ? '#92400e' : account.status === 'rejected' ? '#991b1b' : '#0369a1',
                          padding: '2px 10px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          textTransform: 'uppercase'
                        }}>
                          {account.status === 'approved' ? '✓ Active / Approved' : account.status === 'suspended' ? '⏸️ Suspended / Paused' : account.status === 'rejected' ? '✕ Rejected' : '⏳ Pending Email Verification'}
                        </span>
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--color-dark)' }}>
                        Email: <strong>{account.email}</strong> | Role: <span style={{ color: 'var(--color-red)', fontWeight: '700' }}>{account.role}</span>
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {account.status !== 'approved' && (
                        <button
                          onClick={() => handleVerifyStaff(account.id, 'approved')}
                          style={{
                            backgroundColor: '#10b981',
                            color: '#ffffff',
                            border: 'none',
                            padding: '8px 14px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: '800',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                          }}
                        >
                          ✅ {account.status === 'suspended' ? 'Re-activate Presenter' : 'Approve Email'}
                        </button>
                      )}
                      {account.status !== 'suspended' && (
                        <button
                          onClick={() => handleVerifyStaff(account.id, 'suspended')}
                          style={{
                            backgroundColor: '#fef3c7',
                            color: '#92400e',
                            border: '1px solid #f59e0b',
                            padding: '8px 14px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: '800',
                            cursor: 'pointer'
                          }}
                        >
                          ⏸️ Suspend Presenter
                        </button>
                      )}
                      {account.status !== 'rejected' && (
                        <button
                          onClick={() => handleVerifyStaff(account.id, 'rejected')}
                          style={{
                            backgroundColor: '#fee2e2',
                            color: '#dc2626',
                            border: 'none',
                            padding: '8px 14px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: '700',
                            cursor: 'pointer'
                          }}
                        >
                          ❌ Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. POST NEWS TAB */}
        {activeTab === 'post-news' && (
          <div style={{
            backgroundColor: '#ffffff',
            padding: '32px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            maxWidth: '780px',
            borderTop: '4px solid var(--color-red)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '18px', color: 'var(--color-dark)' }}>
              Publish Station News Bulletin
            </h2>
            <form onSubmit={handleNewsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Article Headline / Title *</label>
                <input 
                  type="text"
                  placeholder="e.g., Kapchorwa Athletics Talent Scout Announced for Weekend"
                  value={newsForm.title}
                  onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Summary (Main Page Highlight) *</label>
                <textarea 
                  rows="3"
                  placeholder="Brief 2-3 sentence overview..."
                  value={newsForm.summary}
                  onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Full Story Details</label>
                <textarea 
                  rows="5"
                  placeholder="Full article body..."
                  value={newsForm.details}
                  onChange={(e) => setNewsForm({ ...newsForm, details: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Image Asset File</label>
                  <input 
                    type="text"
                    value={newsForm.image}
                    onChange={(e) => setNewsForm({ ...newsForm, image: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Date</label>
                  <input 
                    type="text"
                    placeholder="e.g., Aug 06, 2026"
                    value={newsForm.date}
                    onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>

              <button type="submit" style={submitBtnStyle}>
                🚀 Post Article to Website
              </button>
            </form>
          </div>
        )}

        {/* 3. POST DJ MIX TAB */}
        {activeTab === 'post-mix' && (
          <div style={{
            backgroundColor: '#ffffff',
            padding: '32px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            maxWidth: '780px',
            borderTop: '4px solid var(--accent-gold)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '18px', color: 'var(--color-dark)' }}>
              Upload / Add DJ Mix or Show Recording
            </h2>
            <form onSubmit={handleMixSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>DJ / Presenter Name</label>
                <input 
                  type="text"
                  value={mixForm.djName}
                  onChange={(e) => setMixForm({ ...mixForm, djName: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Mix / Track Title *</label>
                <input 
                  type="text"
                  placeholder="e.g., Morning Glory Live Session Vol. 4"
                  value={mixForm.mixTitle}
                  onChange={(e) => setMixForm({ ...mixForm, mixTitle: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Audio MP3 Stream Link</label>
                <input 
                  type="url"
                  placeholder="http://stream.elgonradio.ug:8000/mix.mp3"
                  value={mixForm.file}
                  onChange={(e) => setMixForm({ ...mixForm, file: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <button type="submit" style={{ ...submitBtnStyle, backgroundColor: 'var(--color-dark-surface)' }}>
                🎧 Save Track to Catalog
              </button>
            </form>
          </div>
        )}

        {/* 4. MANAGER: MANAGE SCHEDULE TAB */}
        {isManager && activeTab === 'manage-schedule' && (
          <div style={{
            backgroundColor: '#ffffff',
            padding: '32px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            maxWidth: '780px',
            borderTop: '4px solid var(--color-red)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '18px', color: 'var(--color-dark)' }}>
              Add / Update Broadcast Show Schedule
            </h2>
            <form onSubmit={handleProgSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Show Title *</label>
                <input 
                  type="text"
                  placeholder="e.g., The Elgon Breakfast Show"
                  value={progForm.title}
                  onChange={(e) => setProgForm({ ...progForm, title: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Presenter / Host</label>
                  <input 
                    type="text"
                    value={progForm.host}
                    onChange={(e) => setProgForm({ ...progForm, host: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Air Time Slot *</label>
                  <input 
                    type="text"
                    placeholder="6:00 AM - 10:00 AM"
                    value={progForm.time}
                    onChange={(e) => setProgForm({ ...progForm, time: e.target.value })}
                    style={inputStyle}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Category</label>
                <select 
                  value={progForm.category}
                  onChange={(e) => setProgForm({ ...progForm, category: e.target.value })}
                  style={inputStyle}
                >
                  <option value="daily">Daily Flagship Show</option>
                  <option value="news">News Bulletin Time</option>
                  <option value="special">Special Broadcast / Cultural</option>
                </select>
              </div>

              <button type="submit" style={submitBtnStyle}>
                📅 Save Show to Schedule
              </button>
            </form>
          </div>
        )}

        {/* 5. MANAGER: MUSIC SUBMISSIONS TAB */}
        {isManager && activeTab === 'music-submissions' && (
          <div style={{ backgroundColor: '#ffffff', padding: '32px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '20px' }}>
              🎵 Artist Music Submissions Inbox
            </h2>
            {submissions.length === 0 ? (
              <p style={{ color: 'var(--color-gray)' }}>No music submissions received yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {submissions.map((sub) => (
                  <div key={sub.id} style={{
                    backgroundColor: '#f8fafc',
                    padding: '18px',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: '4px solid var(--accent-gold)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>
                        {sub.songTitle || sub.song_title} <span style={{ fontWeight: '400', color: 'var(--color-gray)' }}>by</span> {sub.artistName || sub.artist_name}
                      </h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-red)', fontWeight: '700' }}>
                        Genre: {sub.genre || 'Afrobeats'}
                      </span>
                      <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--color-gray)' }}>
                        Contact: <strong>{sub.email}</strong> {sub.phone ? `| ${sub.phone}` : ''}
                      </div>
                    </div>
                    <a 
                      href={sub.songUrl || sub.song_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: 'var(--color-dark-surface)',
                        color: '#ffffff',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        textDecoration: 'none',
                        alignSelf: 'center'
                      }}
                    >
                      ▶️ Review Track Link
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. EDIT PROFILE TAB */}
        {activeTab === 'edit-profile' && (
          <div style={{
            backgroundColor: '#ffffff',
            padding: '32px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            maxWidth: '780px',
            borderTop: '4px solid var(--color-dark-surface)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '18px', color: 'var(--color-dark)' }}>
              Update Profile & Bio
            </h2>
            <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Full Name *</label>
                <input 
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Show Role / Title *</label>
                <input 
                  type="text"
                  value={profileForm.role}
                  onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Profile Bio</label>
                <textarea 
                  rows="4"
                  placeholder="Tell listeners about yourself and your show..."
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <button type="submit" style={submitBtnStyle}>
                🎙️ Update Roster Profile
              </button>
            </form>
          </div>
        )}

        {/* 7. VIEW LISTENER MESSAGES TAB */}
        {activeTab === 'view-feedback' && (
          <div style={{ backgroundColor: '#ffffff', padding: '32px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '20px' }}>
              📥 Listener Feedback & Messages
            </h2>
            {testimonials.length === 0 ? (
              <p style={{ color: 'var(--color-gray)' }}>No listener messages yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {testimonials.map((t) => (
                  <div key={t.id} style={{
                    backgroundColor: '#f8fafc',
                    padding: '16px',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: '4px solid var(--color-red)'
                  }}>
                    <h4 style={{ margin: 0, fontWeight: '800', color: 'var(--color-red)' }}>{t.name}</h4>
                    <p style={{ margin: '6px 0 0', fontSize: '0.95rem', color: 'var(--color-dark)' }}>"{t.quote}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.95rem',
  outline: 'none',
  backgroundColor: '#f8fafc',
  boxSizing: 'border-box'
};

const submitBtnStyle = {
  backgroundColor: 'var(--color-red)',
  color: '#ffffff',
  border: 'none',
  padding: '14px 20px',
  borderRadius: '10px',
  fontWeight: '800',
  fontSize: '1rem',
  cursor: 'pointer',
  marginTop: '8px',
  boxShadow: '0 4px 14px rgba(230,0,0,0.3)'
};

export default StaffDashboard;
