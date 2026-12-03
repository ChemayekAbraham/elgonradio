import React, { useState, useEffect, useRef, useCallback } from 'react';
import { safeUrl } from '../utils/security';
import { createPortal } from 'react-dom';
import RichArticleEditor from './RichArticleEditor';

const StudioPortal = ({ 
  programmesData, 
  teamMembers, 
  newsArticles, 
  onRefreshData,
  currentUser,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState('inbox');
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
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [contactMessages, setContactMessages] = useState([]);
  const [staffAccounts, setStaffAccounts] = useState([]);

  // Edit State Tracking
  const [editingNewsId, setEditingNewsId] = useState(null);
  const [editingProgId, setEditingProgId] = useState(null);
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [isAddTeamModalOpen, setIsAddTeamModalOpen] = useState(false);
  const [isAddNewsModalOpen, setIsAddNewsModalOpen] = useState(false);
  const [isAddProgModalOpen, setIsAddProgModalOpen] = useState(false);

  // Form states
  // 1. News Form
  const [newsForm, setNewsForm] = useState({
    title: '',
    author: '',
    summary: '',
    details: '',
    image: '',
    date: ''
  });

  // 2. Mix Form
  const [mixForm, setMixForm] = useState({
    djName: 'DJ Erico',
    mixTitle: '',
    image: '',
    file: ''
  });

  // 3. Programme Form
  const [progForm, setProgForm] = useState({
    title: '',
    host: '',
    time: '',
    category: 'daily',
    summary: '',
    image: ''
  });

  // 4. Team Form
  const [teamForm, setTeamForm] = useState({
    name: '',
    role: '',
    bio: '',
    image: ''
  });

  // ── Crop editor state ─────────────────────────────────────────
  const [cropModal, setCropModal]         = useState(null);
  const [cropScale, setCropScale]         = useState(1);
  const [cropOffset, setCropOffset]       = useState({ x: 0, y: 0 });
  const [cropUploading, setCropUploading] = useState(false);
  const cropCanvasRef = useRef(null);
  const cropImgRef    = useRef(null);
  const isDragging    = useRef(false);
  const lastMouse     = useRef({ x: 0, y: 0 });
  const CROP_SIZE     = 320;

  // Redraw canvas whenever scale or offset changes
  useEffect(() => {
    const canvas = cropCanvasRef.current;
    const img    = cropImgRef.current;
    if (!canvas || !img || !cropModal) return;
    const ctx = canvas.getContext('2d');
    const w = img.naturalWidth  * cropScale;
    const h = img.naturalHeight * cropScale;
    const x = (CROP_SIZE - w) / 2 + cropOffset.x;
    const y = (CROP_SIZE - h) / 2 + cropOffset.y;
    ctx.clearRect(0, 0, CROP_SIZE, CROP_SIZE);
    ctx.save();
    ctx.beginPath();
    ctx.arc(CROP_SIZE / 2, CROP_SIZE / 2, CROP_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }, [cropScale, cropOffset, cropModal]);

  // 5. Station Info Form
  const [stationForm, setStationForm] = useState({
    stationName: 'Elgon Radio Kapchorwa',
    tagline: 'We Inform To Inspire',
    frequencies: '95.4 FM',
    streamUrl: 'http://stream.elgonradio.ug:8000/stream',
    phone: '+256 700 000 000',
    email: 'info@elgonradio.ug'
  });

  useEffect(() => {
    fetchSubmissions();
    fetchStaffAccounts();
    fetchContactMessages();
  }, []);

  const fetchStaffAccounts = () => {
    fetch('/api/admin/staff-accounts')
      .then((res) => res.json())
      .then((data) => setStaffAccounts(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching staff accounts:", err));
  };

  const fetchContactMessages = () => {
    fetch('/api/admin/contact-messages')
      .then((res) => res.json())
      .then((data) => setContactMessages(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching contact messages:", err));
  };

  const fetchSubmissions = () => {
    setLoadingSubmissions(true);
    fetch('/api/music-submissions')
      .then((res) => res.json())
      .then((data) => {
        setSubmissions(Array.isArray(data) ? data : []);
        setLoadingSubmissions(false);
      })
      .catch((err) => {
        console.error("Error fetching submissions:", err);
        setLoadingSubmissions(false);
      });
  };

  const showToast = (msg, isError = false) => {
    setStatusMessage({ text: msg, error: isError });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  // Staff Account Verification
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
          fetchStaffAccounts();
        }
      });
  };

  const handleDeleteContact = (id) => {
    fetch(`/api/admin/contact-messages/${id}`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        showToast('Contact message archived.');
        fetchContactMessages();
      });
  };

  // Submit Handlers
  const handleNewsSubmit = (e) => {
    e.preventDefault();
    if (!newsForm.title || !newsForm.summary) {
      return showToast('Please enter both news title and summary.', true);
    }

    const isEdit = Boolean(editingNewsId);
    const url = isEdit ? `/api/news/${editingNewsId}` : '/api/news';
    const method = isEdit ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(isEdit ? '✏️ News bulletin updated!' : '📰 News bulletin published successfully!');
          resetNewsForm();
          setIsAddNewsModalOpen(false);
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to save news', true);
        }
      })
      .catch((err) => showToast('Error connecting to backend', true));
  };

  const startEditNews = (article) => {
    setEditingNewsId(article.id);
    setNewsForm({
      title: article.title || '',
      author: article.author || '',
      summary: article.summary || '',
      details: article.details || '',
      image: article.image || '',
      date: article.date || ''
    });
    setActiveTab('news');
  };

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsForm({ title: '', author: '', summary: '', details: '', image: '', date: '' });
  };

  const handleNewsDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this news bulletin?")) return;
    fetch(`/api/news/${id}`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        showToast('Article deleted');
        if (editingNewsId === id) resetNewsForm();
        if (onRefreshData) onRefreshData();
      });
  };

  const handleMixSubmit = (e) => {
    e.preventDefault();
    if (!mixForm.mixTitle) {
      return showToast('Please enter a title for the DJ mix.', true);
    }

    fetch('/api/mixes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mixForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(`🎧 Mix "${mixForm.mixTitle}" added to ${mixForm.djName}'s catalog!`);
          setMixForm({ djName: 'DJ Erico', mixTitle: '', image: '', file: '' });
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to add mix', true);
        }
      })
      .catch((err) => showToast('Error publishing DJ mix', true));
  };

  const handleProgSubmit = (e) => {
    e.preventDefault();
    if (!progForm.title || !progForm.time) {
      return showToast('Show title and air time slot are required.', true);
    }

    const isEdit = Boolean(editingProgId);
    const url = isEdit ? `/api/programmes/${editingProgId}` : '/api/programmes';
    const method = isEdit ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(isEdit ? `✏️ Show "${progForm.title}" updated!` : `📅 Show "${progForm.title}" added to schedule!`);
          resetProgForm();
          setIsAddProgModalOpen(false);
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to save show', true);
        }
      })
      .catch((err) => showToast('Error connecting to backend', true));
  };

  const startEditProg = (show) => {
    setEditingProgId(show.id);
    setProgForm({
      title: show.title || '',
      host: show.host || '',
      time: show.time || '',
      category: show.category || 'daily',
      summary: show.summary || '',
      image: show.image || ''
    });
    setActiveTab('schedule');
  };

  const resetProgForm = () => {
    setEditingProgId(null);
    setProgForm({ title: '', host: '', time: '', category: 'daily', summary: '', image: '' });
  };

  const handleProgDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this show from the schedule?")) return;
    fetch(`/api/programmes/${id}`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        showToast('Show deleted');
        if (editingProgId === id) resetProgForm();
        if (onRefreshData) onRefreshData();
      });
  };

  const handleTeamSubmit = (e) => {
    e.preventDefault();
    if (!teamForm.name || !teamForm.role) {
      return showToast('Presenter name and role are required.', true);
    }

    const isEdit = Boolean(editingTeamId);
    const url = isEdit ? `/api/team/${editingTeamId}` : '/api/team';
    const method = isEdit ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(teamForm)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          showToast(isEdit ? `✏️ Presenter ${teamForm.name} updated!` : `🎙️ ${teamForm.name} added to presenter roster!`);
          resetTeamForm();
          setIsAddTeamModalOpen(false);
          if (onRefreshData) onRefreshData();
        } else {
          showToast(data.error || 'Failed to save team member', true);
        }
      })
      .catch((err) => showToast('Error saving presenter', true));
  };

  const startEditTeam = (member) => {
    setEditingTeamId(member.id);
    setTeamForm({
      name: member.name || '',
      role: member.role || '',
      bio: member.bio || '',
      image: member.image || ''
    });
    setActiveTab('team');
  };

  const resetTeamForm = () => {
    setEditingTeamId(null);
    setTeamForm({ name: '', role: '', bio: '', image: '' });
  };

  const handleTeamDelete = (id) => {
    if (!window.confirm("Are you sure you want to remove this presenter from the roster?")) return;
    fetch(`/api/team/${id}`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        showToast('Presenter profile deleted');
        if (editingTeamId === id) resetTeamForm();
        if (onRefreshData) onRefreshData();
      });
  };

  const handleStationUpdate = (e) => {
    e.preventDefault();
    showToast('⚙️ Station settings updated successfully!');
  };

  const pendingStaffCount = staffAccounts.filter(s => s.status === 'pending').length;

  const sidebarTabs = [
    { id: 'inbox',        icon: '🎛️', label: 'Command Center',    count: pendingStaffCount + submissions.length + contactMessages.length },
    { id: 'staff-verify', icon: '👥', label: 'Staff Verification', count: pendingStaffCount },
    { id: 'news',         icon: '📰', label: 'News & Bulletins',   count: newsArticles ? newsArticles.length : 0 },
    { id: 'schedule',     icon: '📅', label: 'Show Schedule' },
    { id: 'team',         icon: '🎙️', label: 'Presenter Roster',  count: teamMembers ? teamMembers.length : 0 },
    { id: 'submissions',  icon: '🎵', label: 'Music Submissions', count: submissions.length },
    { id: 'contact',      icon: '💬', label: 'Contact Inquiries', count: contactMessages.length },
    { id: 'settings',     icon: '⚙️', label: 'Station Settings' },
  ];

  return (
    <section 
      className="fade-in-section" 
      style={{ 
        padding: 0, 
        maxWidth: '100vw', 
        width: '100%', 
        margin: 0, 
        position: 'fixed', 
        inset: 0, 
        zIndex: 900, 
        overflowY: isMobileNavOpen ? 'hidden' : 'auto', 
        overflowX: 'hidden', 
        backgroundColor: '#f1f5f9' 
      }}
    >
      
      {/* ── Mobile Top Header Bar (3 lines hamburger button) ── */}
      <div className="studio-mobile-header" style={{
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        backgroundColor: '#0b1329',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 950
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '8px',
            background: 'linear-gradient(135deg, #e60000 0%, #990000 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem', flexShrink: 0
          }}>
            📻
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.6rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>STUDIO PORTAL</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#ffffff' }}>Elgon Radio Admin</span>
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
              backgroundColor: '#0b1329',
              zIndex: 99999,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '4px 0 30px rgba(0,0,0,0.85)',
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <div>
              {/* Header */}
              <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    background: 'linear-gradient(135deg, #e60000 0%, #990000 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.1rem'
                  }}>
                    📻
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.62rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>STUDIO PORTAL</span>
                    <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#ffffff' }}>Elgon Radio Admin</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileNavOpen(false)}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#ffffff',
                    padding: '6px 10px',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: 'bold'
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Navigation items */}
              <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {sidebarTabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setIsMobileNavOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        border: 'none',
                        background: isActive ? 'linear-gradient(135deg, #e60000 0%, #b30000 100%)' : 'transparent',
                        color: isActive ? '#ffffff' : '#94a3b8',
                        fontWeight: isActive ? '700' : '500',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                    >
                      <span style={{ fontSize: '1.1rem' }}>{tab.icon}</span>
                      <span style={{ flex: 1 }}>{tab.label}</span>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span style={{
                          backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#e60000',
                          color: '#ffffff',
                          borderRadius: '12px',
                          padding: '2px 8px',
                          fontSize: '0.72rem',
                          fontWeight: '800',
                        }}>{tab.count}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Mobile drawer footer */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', fontSize: '0.75rem', color: '#64748b' }}>
              {onLogout && (
              <button
                onClick={onLogout}
                style={{ width: '100%', marginBottom: '12px', padding: '9px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', backgroundColor: 'transparent', color: '#cbd5e1', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Sign out{currentUser?.name ? ` (${currentUser.name})` : ''}
              </button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                <span style={{ color: '#10b981', fontWeight: '700' }}>ON AIR — 95.4 FM</span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.7rem', color: '#475569' }}>Kapchorwa, Uganda</p>
            </div>
          </aside>
        </>,
        document.body
      )}

      {/* ── Portal shell: sidebar + content ── */}
      <div className="studio-shell" style={{ display: 'flex', minHeight: '100vh', gap: 0 }}>

      {/* ──────────────────────────────────────────────
           LEFT SIDEBAR NAVIGATION (Desktop Only)
      ────────────────────────────────────────────── */}
      {!isMobile && (
        <aside 
          className="studio-sidebar"
          style={{
            width: '250px',
            flexShrink: 0,
            backgroundColor: '#0b1329',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRight: '1px solid rgba(255,255,255,0.06)',
            position: 'sticky',
            top: 0,
            alignSelf: 'flex-start',
            height: '100vh',
            overflowY: 'auto'
          }}
        >
          <div>
            {/* Sidebar logo strip */}
            <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '38px', height: '38px', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #e60000 0%, #990000 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.2rem', boxShadow: '0 4px 12px rgba(230,0,0,0.4)', flexShrink: 0
                }}>
                  📻
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.62rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1.4px' }}>STUDIO PORTAL</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.2px' }}>Elgon Radio Admin</span>
                </div>
              </div>
            </div>

            {/* Nav items */}
            <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {sidebarTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: 'none',
                      background: isActive ? 'linear-gradient(135deg, #e60000 0%, #b30000 100%)' : 'transparent',
                      color: isActive ? '#ffffff' : '#94a3b8',
                      fontWeight: isActive ? '700' : '500',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: isActive ? '0 4px 16px rgba(230,0,0,0.38)' : 'none',
                      position: 'relative',
                    }}
                    onMouseEnter={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#ffffff'; } }}
                    onMouseLeave={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#94a3b8'; } }}
                  >
                    {isActive && (
                      <span style={{ position: 'absolute', left: '-2px', top: '25%', bottom: '25%', width: '4px', borderRadius: '0 4px 4px 0', backgroundColor: '#ffffff' }} />
                    )}
                    <span style={{ fontSize: '1.05rem', flexShrink: 0, opacity: isActive ? 1 : 0.85 }}>{tab.icon}</span>
                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.label}</span>
                    {tab.count !== undefined && tab.count > 0 && (
                      <span style={{
                        backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#e60000',
                        color: '#ffffff',
                        borderRadius: '12px',
                        padding: '2px 8px',
                        fontSize: '0.72rem',
                        fontWeight: '800',
                        flexShrink: 0
                      }}>{tab.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar footer */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', fontSize: '0.75rem', color: '#64748b' }}>
            {onLogout && (
              <button
                onClick={onLogout}
                style={{ width: '100%', marginBottom: '12px', padding: '9px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', backgroundColor: 'transparent', color: '#cbd5e1', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Sign out{currentUser?.name ? ` (${currentUser.name})` : ''}
              </button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 8px #10b981' }} />
              <span style={{ color: '#10b981', fontWeight: '700' }}>ON AIR — 95.4 FM</span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.7rem', color: '#475569' }}>Kapchorwa, Uganda</p>
          </div>
        </aside>
      )}

      {/* ── RIGHT CONTENT PANEL ── */}
      <div className="studio-content-panel" style={{ flex: 1, padding: isMobile ? '16px 12px 60px' : '28px 32px 60px', minWidth: 0, width: '100%', backgroundColor: '#f8fafc' }}>

      {/* Toast Alert Banner */}
      {statusMessage && (
        <div style={{
          backgroundColor: statusMessage.error ? '#fef2f2' : '#f0fdf4',
          borderLeft: `5px solid ${statusMessage.error ? '#ef4444' : '#10b981'}`,
          color: statusMessage.error ? '#991b1b' : '#166534',
          padding: '14px 20px',
          borderRadius: '12px',
          marginBottom: '24px',
          fontWeight: '600',
          boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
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

      {/* --- TAB CONTENT AREA --- */}

      {/* 0. COMMAND CENTER DASHBOARD */}
      {activeTab === 'inbox' && (() => {
        const now = new Date();
        const hour = now.getHours();
        const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        const totalTeam = teamMembers ? teamMembers.length : 0;
        const totalNews = newsArticles ? newsArticles.length : 0;
        const totalProgrammes = (() => {
          if (!programmesData) return 0;
          return (programmesData.dailyShows?.length || 0) + (programmesData.newsTimes?.length || 0) + (programmesData.specialShows?.length || 0);
        })();

        const statCards = [
          { label: 'Active Programmes', value: totalProgrammes, delta: '+2', positive: true, color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: '📻', link: 'schedule' },
          { label: 'Staff Members', value: totalTeam, delta: '+1', positive: true, color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: '👥', link: 'team' },
          { label: 'News Articles', value: totalNews, delta: '+5', positive: true, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: '📰', link: 'news' },
          { label: 'Pending Reviews', value: pendingStaffCount + submissions.length + contactMessages.length, delta: pendingStaffCount > 0 ? 'Action Required' : '✓ Clear', positive: pendingStaffCount === 0, color: '#e60000', bg: 'rgba(230,0,0,0.12)', icon: '🔔', link: 'staff-verify' },
        ];

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', width: '100%', maxWidth: '100%' }}>

            {/* ── Top header bar ──────────────────────────── */}
            <div className="studio-header-wrap">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.65rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.3px' }}>
                  {greeting}, Admin 👋
                </h2>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem', fontWeight: '500' }}>
                  Here's your Elgon Radio 95.4 FM studio dashboard overview
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {/* Search */}
                <div className="studio-search-box" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span style={{ position: 'absolute', left: '12px', color: '#94a3b8', fontSize: '0.9rem' }}>🔍</span>
                  <input
                    type="text"
                    placeholder="Type to search…"
                    className="studio-search-input"
                    style={{
                      padding: '10px 16px 10px 36px',
                      borderRadius: '12px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '0.875rem',
                      width: '230px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#0f172a',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                      transition: 'all 0.2s ease',
                    }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>

                {/* Notification indicator */}
                <div style={{ position: 'relative', cursor: 'pointer' }}>
                  <div style={{
                    padding: '8px 14px', borderRadius: '12px',
                    backgroundColor: '#ffffff', border: '1.5px solid #e2e8f0',
                    display: 'flex', alignItems: 'center', gap: '6px',
                    fontSize: '0.85rem', color: '#334155', fontWeight: '700',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                  }}>
                    <span>🔔</span> Alerts
                  </div>
                  {(pendingStaffCount + submissions.length) > 0 && (
                    <span style={{
                      position: 'absolute', top: '-4px', right: '-4px',
                      backgroundColor: '#e60000', color: '#fff',
                      borderRadius: '10px', fontSize: '0.68rem', fontWeight: '800',
                      padding: '2px 6px', minWidth: '18px', textAlign: 'center',
                      boxShadow: '0 2px 8px rgba(230,0,0,0.4)',
                    }}>{pendingStaffCount + submissions.length}</span>
                  )}
                </div>

                {/* Admin avatar */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '6px 14px 6px 8px',
                  borderRadius: '12px', border: '1.5px solid #e2e8f0',
                  backgroundColor: '#ffffff', cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '10px',
                    background: 'linear-gradient(135deg, #e60000 0%, #b30000 100%)', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: '800', fontSize: '0.85rem', boxShadow: '0 2px 6px rgba(230,0,0,0.3)',
                  }}>A</div>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', lineHeight: 1.1 }}>Admin</span>
                    <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: '700' }}>● Online</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Metric stat cards ────────────────────────── */}
            <div className="studio-stats-grid">
              {statCards.map((card) => (
                <div
                  key={card.label}
                  onClick={() => setActiveTab(card.link)}
                  className="studio-stat-card"
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    padding: '22px 24px',
                    boxShadow: '0 4px 16px rgba(15,23,42,0.04), 0 1px 3px rgba(0,0,0,0.02)',
                    border: '1px solid #f1f5f9',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    display: 'flex', flexDirection: 'column', gap: '12px',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(15,23,42,0.08)'; e.currentTarget.style.borderColor = card.color; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(15,23,42,0.04)'; e.currentTarget.style.borderColor = '#f1f5f9'; }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{
                      width: '46px', height: '46px', borderRadius: '12px',
                      backgroundColor: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.3rem', color: card.color,
                    }}>
                      {card.icon}
                    </div>
                    <span style={{
                      fontSize: '0.74rem', fontWeight: '800',
                      color: card.positive ? '#10b981' : '#ef4444',
                      backgroundColor: card.positive ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                      padding: '4px 10px', borderRadius: '20px',
                    }}>{card.delta}</span>
                  </div>
                  <div>
                    <div className="studio-stat-value" style={{ fontSize: '2.1rem', fontWeight: '900', color: '#0f172a', lineHeight: 1, letterSpacing: '-0.5px' }}>{card.value}</div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: '600', marginTop: '6px' }}>{card.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Main two-column area ─────────────────────── */}
            <div className="studio-twocol-grid">

              {/* LEFT — Pending Activity Feed */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 16px rgba(15,23,42,0.04)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.1rem' }}>📋</span>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#0f172a' }}>Pending Activity</h3>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['All', 'Staff', 'Music', 'Contact'].map(f => (
                      <span key={f} style={{
                        padding: '5px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700',
                        backgroundColor: f === 'All' ? '#0f172a' : '#f1f5f9',
                        color: f === 'All' ? '#ffffff' : '#64748b', cursor: 'pointer', transition: 'all 0.15s ease',
                      }}>{f}</span>
                    ))}
                  </div>
                </div>

                {/* Pending items check */}
                {staffAccounts.filter(s => s.status === 'pending').length === 0 && submissions.length === 0 && contactMessages.length === 0 ? (
                  <div style={{
                    textAlign: 'center', padding: '48px 24px', color: '#94a3b8',
                    backgroundColor: '#f8fafc', borderRadius: '14px', border: '1.5px dashed #e2e8f0'
                  }}>
                    <div style={{ fontSize: '2.8rem', marginBottom: '10px' }}>✨</div>
                    <p style={{ fontWeight: '800', margin: 0, color: '#334155', fontSize: '1rem' }}>All caught up! No pending reviews.</p>
                    <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>Staff registrations, music submissions, and inquiries will show up here.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {staffAccounts.filter(s => s.status === 'pending').map(staff => (
                      <div key={staff.id} style={{
                        display: 'flex', alignItems: 'center', gap: '14px',
                        padding: '14px 16px', borderRadius: '12px', backgroundColor: '#fffbeb',
                        border: '1px solid #fde68a',
                      }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#f59e0b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1rem', flexShrink: 0 }}>
                          {staff.name?.charAt(0) || 'S'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <p style={{ margin: 0, fontWeight: '800', fontSize: '0.9rem', color: '#0f172a' }}>{staff.name}</p>
                            <span style={{ fontSize: '0.68rem', backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>STAFF VERIFICATION</span>
                          </div>
                          <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#92400e' }}>{staff.role} — {staff.email}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => handleVerifyStaff(staff.id, 'approved')} style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: '#fff', fontWeight: '800', fontSize: '0.78rem', cursor: 'pointer', boxShadow: '0 2px 6px rgba(16,185,129,0.3)' }}>Approve</button>
                          <button onClick={() => handleVerifyStaff(staff.id, 'rejected')} style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#f1f5f9', color: '#64748b', fontWeight: '700', fontSize: '0.78rem', cursor: 'pointer' }}>Reject</button>
                        </div>
                      </div>
                    ))}

                    {submissions.slice(0, 3).map(sub => (
                      <div key={sub.id} style={{
                        display: 'flex', alignItems: 'center', gap: '14px',
                        padding: '14px 16px', borderRadius: '12px', backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                      }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#e60000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>🎵</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <p style={{ margin: 0, fontWeight: '800', fontSize: '0.9rem', color: '#0f172a' }}>"{sub.songTitle || sub.song_title}"</p>
                            <span style={{ fontSize: '0.68rem', backgroundColor: '#fee2e2', color: '#991b1b', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>MUSIC SUBMISSION</span>
                          </div>
                          <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#991b1b' }}>by {sub.artistName || sub.artist_name} · {sub.genre || 'Afrobeats'}</p>
                        </div>
                        <a href={safeUrl(sub.songUrl || sub.song_url)} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 14px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', fontWeight: '800', fontSize: '0.78rem', textDecoration: 'none' }}>▶ Review Track</a>
                      </div>
                    ))}

                    {contactMessages.slice(0, 2).map(msg => (
                      <div key={msg.id} style={{
                        display: 'flex', alignItems: 'center', gap: '14px',
                        padding: '14px 16px', borderRadius: '12px', backgroundColor: '#f0f9ff',
                        border: '1px solid #bae6fd',
                      }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#0ea5e9', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>✉️</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <p style={{ margin: 0, fontWeight: '800', fontSize: '0.9rem', color: '#0f172a' }}>{msg.name || 'Anonymous'}</p>
                            <span style={{ fontSize: '0.68rem', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>LISTENER INQUIRY</span>
                          </div>
                          <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#0369a1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{msg.subject || 'General inquiry'}</p>
                        </div>
                        <button onClick={() => setActiveTab('contact')} style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid #bae6fd', backgroundColor: '#fff', color: '#0369a1', fontWeight: '800', fontSize: '0.78rem', cursor: 'pointer' }}>Read Inquiry</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT — Active Programmes */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 16px rgba(15,23,42,0.04)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.1rem' }}>📻</span>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#0f172a' }}>Active Shows</h3>
                  </div>
                  <button onClick={() => setActiveTab('schedule')} style={{ background: 'none', border: 'none', color: '#e60000', fontWeight: '800', fontSize: '0.8rem', cursor: 'pointer' }}>See Schedule →</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {(programmesData ? [
                    ...(programmesData.dailyShows || []),
                    ...(programmesData.newsTimes || []),
                    ...(programmesData.specialShows || []),
                  ].slice(0, 6) : []).map((show, i) => {
                    const colors = ['#6366f1','#e60000','#10b981','#f59e0b','#0ea5e9','#8b5cf6'];
                    const c = colors[i % colors.length];
                    return (
                      <div key={show.id || i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '0.9rem', flexShrink: 0, boxShadow: `0 2px 8px ${c}40` }}>
                          {show.title?.charAt(0) || '📻'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: '0.84rem', fontWeight: '800', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{show.title}</p>
                          <p style={{ margin: '1px 0 0', fontSize: '0.73rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{show.host || show.host_name}</p>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', backgroundColor: '#ffffff', padding: '3px 8px', borderRadius: '8px', border: '1px solid #e2e8f0', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          🕐 {(show.time || show.time_slot || '').split(' - ')[0]}
                        </span>
                      </div>
                    );
                  })}
                  {!programmesData && <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', padding: '24px 0' }}>Loading shows…</p>}
                </div>
              </div>
            </div>

            {/* ── Bottom two-column area ───────────────────── */}
            <div className="studio-equal-twocol">

              {/* Station Quick Stats */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 16px rgba(15,23,42,0.04)', border: '1px solid #f1f5f9' }}>
                <h3 style={{ margin: '0 0 18px', fontSize: '1.05rem', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🏢</span> Station Overview
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '14px' }}>
                  {[
                    { label: 'Frequency', value: '95.4 FM', icon: '📡' },
                    { label: 'Stream Status', value: '● Live Stream', icon: '🎙️', green: true },
                    { label: 'Location', value: 'Kapchorwa, Uganda', icon: '📍' },
                    { label: 'Station Name', value: 'Elgon Radio 95.4', icon: '📻' },
                  ].map(item => (
                    <div key={item.label} style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                      <p style={{ margin: '0 0 4px', fontSize: '0.72rem', color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.6px' }}>{item.icon} {item.label}</p>
                      <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', color: item.green ? '#10b981' : '#0f172a' }}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest Contacts */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 16px rgba(15,23,42,0.04)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>✉️</span> Latest Inquiries
                  </h3>
                  <button onClick={() => setActiveTab('contact')} style={{ background: 'none', border: 'none', color: '#e60000', fontWeight: '800', fontSize: '0.8rem', cursor: 'pointer' }}>View All →</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {contactMessages.length === 0 ? (
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>No inquiries received yet.</p>
                  ) : contactMessages.slice(0, 3).map((msg, i) => {
                    const colors = ['#6366f1','#10b981','#f59e0b','#e60000'];
                    return (
                      <div key={msg.id || i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: colors[i % 4], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '0.9rem', flexShrink: 0 }}>
                          {(msg.name || 'A').charAt(0)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: '0.84rem', fontWeight: '800', color: '#0f172a' }}>{msg.name || 'Anonymous'}</p>
                          <p style={{ margin: '1px 0 0', fontSize: '0.73rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{msg.subject || 'General inquiry'}</p>
                        </div>
                        <button onClick={() => setActiveTab('contact')} style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#334155', fontWeight: '800', fontSize: '0.74rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>View</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>

        );
      })()}

      {/* 1. STAFF EMAIL VERIFICATION TAB */}
      {activeTab === 'staff-verify' && (
        <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>
                👥 Staff Account Approvals & Email Verification
              </h2>
              <p style={{ color: 'var(--color-gray)', margin: '4px 0 0', fontSize: '0.9rem' }}>
                Verify incoming email registration requests from presenters and station team members before granting dashboard access.
              </p>
            </div>
            <button 
              onClick={fetchStaffAccounts}
              style={{
                backgroundColor: 'var(--color-gray-light)',
                border: '1px solid #cbd5e1',
                padding: '8px 16px',
                borderRadius: '20px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              🔄 Refresh List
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
                        ✅ {account.status === 'suspended' ? 'Re-activate Account' : 'Verify & Approve Email'}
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
                        ⏸️ Suspend Account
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

      {/* 2. NEWS BULLETINS TAB */}
      {activeTab === 'news' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
          {/* Top Header Bar with 'Add News' Button */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            backgroundColor: '#ffffff',
            padding: '20px 24px',
            borderRadius: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
            border: '1px solid #f1f5f9'
          }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '800', color: '#0f172a' }}>
                News & Station Bulletins ({newsArticles ? newsArticles.length : 0})
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                Manage published news stories, breaking updates, and media bulletins
              </p>
            </div>

            <button
              onClick={() => {
                resetNewsForm();
                setIsAddNewsModalOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--color-red)',
                color: '#ffffff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(230,0,0,0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              <span>➕</span> Add News
            </button>
          </div>

          {/* Active News List (Full width) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {(!newsArticles || newsArticles.length === 0) ? (
              <div style={{ backgroundColor: '#ffffff', padding: '40px', textAlign: 'center', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>📰</span>
                <p style={{ color: '#64748b', fontWeight: '600', margin: 0 }}>No news bulletins published yet.</p>
              </div>
            ) : (
              newsArticles.map((article) => (
                <div key={article.id} style={{
                  backgroundColor: '#ffffff',
                  padding: '20px',
                  borderRadius: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  border: editingNewsId === article.id ? '2px solid var(--accent-gold)' : '1px solid #f1f5f9'
                }}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--color-red)', textTransform: 'uppercase' }}>
                        {article.date || 'Today'}
                      </span>
                      {article.author && (
                        <span style={{ fontSize: '0.75rem', color: '#64748b', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>
                          By {article.author}
                        </span>
                      )}
                    </div>
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>{article.title}</h4>
                    <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>{article.summary}</p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => startEditNews(article)}
                      style={{
                        backgroundColor: '#fef3c7',
                        color: '#92400e',
                        border: 'none',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '0.82rem'
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => handleNewsDelete(article.id)}
                      style={{
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: 'none',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '0.82rem'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}


      {/* 4. SHOW SCHEDULE TAB */}
      {activeTab === 'schedule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
          {/* Top Header Bar with 'Add Show' Button */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            backgroundColor: '#ffffff',
            padding: '20px 24px',
            borderRadius: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
            border: '1px solid #f1f5f9'
          }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '800', color: '#0f172a' }}>
                Current Station Programmes ({programmesData?.dailyShows ? programmesData.dailyShows.length : 0})
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                Manage daily flagship line-up, air time slots, and show presenters
              </p>
            </div>

            <button
              onClick={() => {
                resetProgForm();
                setIsAddProgModalOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--color-red)',
                color: '#ffffff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(230,0,0,0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              <span>➕</span> Add Show
            </button>
          </div>

          {/* Programmes List (Full width) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {(!programmesData?.dailyShows || programmesData.dailyShows.length === 0) ? (
              <div style={{ backgroundColor: '#ffffff', padding: '40px', textAlign: 'center', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>📻</span>
                <p style={{ color: '#64748b', fontWeight: '600', margin: 0 }}>No programmes registered in schedule yet.</p>
              </div>
            ) : (
              programmesData.dailyShows.map((show) => (
                <div key={show.id} style={{
                  backgroundColor: '#ffffff',
                  padding: '18px 22px',
                  borderRadius: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  border: editingProgId === show.id ? '2px solid var(--accent-gold)' : '1px solid #f1f5f9',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{
                        backgroundColor: '#fee2e2',
                        color: 'var(--color-red)',
                        padding: '3px 10px',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: '800'
                      }}>
                        ⏰ {show.time}
                      </span>
                      {show.category && (
                        <span style={{
                          backgroundColor: '#f1f5f9',
                          color: '#64748b',
                          padding: '3px 8px',
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          textTransform: 'uppercase'
                        }}>
                          {show.category}
                        </span>
                      )}
                    </div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>{show.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: '#64748b' }}>
                      Host / Presenter: <strong style={{ color: '#334155' }}>{show.host || 'Station Host'}</strong>
                      {show.summary ? ` — ${show.summary}` : ''}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => startEditProg(show)}
                      style={{
                        backgroundColor: '#fef3c7',
                        color: '#92400e',
                        border: 'none',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '0.82rem'
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => handleProgDelete(show.id)}
                      style={{
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )))
            }
          </div>
        </div>
      )}

      {/* 5. PRESENTER ROSTER TAB */}
      {activeTab === 'team' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
          {/* Top Header Bar with 'Add Presenter' Button */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            backgroundColor: '#ffffff',
            padding: '20px 24px',
            borderRadius: '16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
            border: '1px solid #f1f5f9'
          }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '800', color: '#0f172a' }}>
                Station Staff Roster ({teamMembers ? teamMembers.length : 0})
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                Manage on-air talent, show hosts, and news anchors
              </p>
            </div>

            <button
              onClick={() => {
                resetTeamForm();
                setIsAddTeamModalOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--color-red)',
                color: '#ffffff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(230,0,0,0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              <span>➕</span> Add Presenter
            </button>
          </div>

          {/* Cards Grid (Full width) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
            {teamMembers && teamMembers.map((member) => (
              <div key={member.id} style={{
                backgroundColor: '#ffffff',
                padding: '20px 16px',
                borderRadius: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                textAlign: 'center',
                border: editingTeamId === member.id ? '2px solid var(--accent-gold)' : '1px solid #f1f5f9',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease'
              }}>
                <div>
                  <img 
                    src={member.image ? (member.image.startsWith('http') ? member.image : `/${member.image}`) : '/1739961603277.jpg'} 
                    alt={member.name}
                    style={{ width: '76px', height: '76px', borderRadius: '50%', objectFit: 'cover', marginBottom: '10px', border: '3px solid var(--color-red)', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
                  />
                  <h4 style={{ margin: '4px 0', fontSize: '1.05rem', fontWeight: '800', color: '#0f172a' }}>{member.name}</h4>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-red)', fontWeight: '700', display: 'block', marginBottom: '14px' }}>{member.role}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', width: '100%' }}>
                  <button 
                    onClick={() => startEditTeam(member)}
                    style={{
                      flex: 1,
                      backgroundColor: '#fef3c7',
                      color: '#92400e',
                      border: 'none',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={() => handleTeamDelete(member.id)}
                    style={{
                      flex: 1,
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      border: 'none',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. MUSIC SUBMISSIONS TAB */}
      {activeTab === 'submissions' && (
        <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>
              🎵 Artist Music Submissions Inbox
            </h2>
            <button 
              onClick={fetchSubmissions}
              style={{
                backgroundColor: 'var(--color-gray-light)',
                border: '1px solid #cbd5e1',
                padding: '8px 16px',
                borderRadius: '20px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              🔄 Refresh Inbox
            </button>
          </div>

          {loadingSubmissions ? (
            <p>Loading incoming track submissions...</p>
          ) : submissions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-gray)' }}>
              <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>🎵</span>
              <p style={{ fontWeight: '600' }}>No music submissions received yet.</p>
            </div>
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
                    {sub.bio && <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: '6px' }}>"{sub.bio}"</p>}
                    <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--color-gray)' }}>
                      Contact: <strong>{sub.email}</strong> {sub.phone ? `| ${sub.phone}` : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <a 
                      href={safeUrl(sub.songUrl || sub.song_url)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: 'var(--color-dark-surface)',
                        color: '#ffffff',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        textDecoration: 'none'
                      }}
                    >
                      ▶️ Listen Track
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. CONTACT MESSAGES TAB */}
      {activeTab === 'contact' && (
        <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>
              ✉️ Contact Modal Messages & Advertising Inquiries
            </h2>
            <button 
              onClick={fetchContactMessages}
              style={{
                backgroundColor: 'var(--color-gray-light)',
                border: '1px solid #cbd5e1',
                padding: '8px 16px',
                borderRadius: '20px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              🔄 Refresh Messages
            </button>
          </div>

          {contactMessages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-gray)' }}>
              <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>✉️</span>
              <p style={{ fontWeight: '600' }}>No incoming contact messages yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {contactMessages.map((msg) => (
                <div key={msg.id} style={{
                  backgroundColor: '#f8fafc',
                  padding: '18px',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '4px solid var(--color-dark-surface)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-red)' }}>
                      {msg.name} <span style={{ fontSize: '0.85rem', color: 'var(--color-gray)', fontWeight: '400' }}>({msg.email})</span>
                    </h4>
                    <p style={{ margin: '8px 0 0', fontSize: '0.95rem', color: 'var(--color-dark)' }}>"{msg.message}"</p>
                  </div>
                  <button
                    onClick={() => handleDeleteContact(msg.id)}
                    style={{
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      border: 'none',
                      padding: '6px 14px',
                      borderRadius: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      alignSelf: 'center'
                    }}
                  >
                    Archive Message
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 8. STATION SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-md)',
          padding: '28px',
          boxShadow: 'var(--shadow-md)',
          maxWidth: '700px'
        }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '18px' }}>
            ⚙️ Station & Stream Configuration
          </h2>
          <form onSubmit={handleStationUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Station Name</label>
              <input 
                type="text" 
                value={stationForm.stationName}
                onChange={(e) => setStationForm({ ...stationForm, stationName: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Official Tagline</label>
              <input 
                type="text" 
                value={stationForm.tagline}
                onChange={(e) => setStationForm({ ...stationForm, tagline: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Live Audio Stream URL</label>
              <input 
                type="url" 
                value={stationForm.streamUrl}
                onChange={(e) => setStationForm({ ...stationForm, streamUrl: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>FM Broadcasting Frequencies</label>
              <input 
                type="text" 
                value={stationForm.frequencies}
                onChange={(e) => setStationForm({ ...stationForm, frequencies: e.target.value })}
                style={inputStyle}
              />
            </div>

            <button type="submit" style={submitBtnStyle}>
              💾 Save Station Settings
            </button>
          </form>
        </div>
      )}

      </div>{/* end right content panel */}
      </div>{/* end flex shell */}
      {/* ── 🌟 BRING-FORWARD EDIT / ADD MODAL (Pops up directly in front of user) ── */}
      {(editingTeamId || isAddTeamModalOpen || editingProgId || isAddProgModalOpen || editingNewsId || isAddNewsModalOpen) && createPortal(
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(11, 19, 41, 0.75)',
          backdropFilter: 'blur(6px)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          overflowY: 'auto'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: (editingNewsId || isAddNewsModalOpen) ? '840px' : '560px',
            maxHeight: '92vh',
            overflowY: 'auto',
            padding: '28px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
            position: 'relative',
            borderTop: '5px solid var(--color-red)',
            margin: 'auto'
          }}>
            {/* Modal Close Button */}
            <button
              onClick={() => {
                if (editingTeamId || isAddTeamModalOpen) {
                  resetTeamForm();
                  setIsAddTeamModalOpen(false);
                }
                if (editingProgId || isAddProgModalOpen) {
                  resetProgForm();
                  setIsAddProgModalOpen(false);
                }
                if (editingNewsId || isAddNewsModalOpen) {
                  resetNewsForm();
                  setIsAddNewsModalOpen(false);
                }
              }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '1.1rem',
                color: '#64748b',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#fee2e2'; e.currentTarget.style.color = '#ef4444'; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.color = '#64748b'; }}
            >
              ✕
            </button>

            {/* 1. ADD / EDIT PRESENTER MODAL */}
            {(editingTeamId || isAddTeamModalOpen) && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>PRESENTER ROSTER</span>
                  <h2 style={{ margin: '4px 0 0', fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-dark)' }}>
                    {editingTeamId ? '✏️ Edit Presenter Profile' : '🎙️ Add Presenter / Team Member'}
                  </h2>
                </div>

                <form onSubmit={handleTeamSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Presenter Name *</label>
                    <input
                      type="text"
                      placeholder="e.g., DJ Shirley Beats"
                      value={teamForm.name}
                      onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                      style={inputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Show Role *</label>
                    <input
                      type="text"
                      placeholder="e.g., Station Manager & Lead Producer"
                      value={teamForm.role}
                      onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })}
                      style={inputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Bio / Presenter Details</label>
                    <textarea
                      rows="3"
                      placeholder="Brief bio or show description..."
                      value={teamForm.bio}
                      onChange={(e) => setTeamForm({ ...teamForm, bio: e.target.value })}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '8px', fontSize: '0.9rem' }}>Presenter Photo</label>
                    {teamForm.image && (
                      <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={teamForm.image.startsWith('http') ? teamForm.image : `/${teamForm.image}`}
                          alt="Preview"
                          style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-red)' }}
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{teamForm.image}</span>
                      </div>
                    )}
                    <label htmlFor="modal-photo-upload" style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '10px 16px', border: '2px dashed #cbd5e1',
                      borderRadius: '10px', cursor: 'pointer', backgroundColor: '#f8fafc',
                      fontSize: '0.88rem', fontWeight: '600', color: '#475569'
                    }}>
                      <span>📷 Change Photo</span>
                    </label>
                    <input
                      id="modal-photo-upload"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const src = ev.target.result;
                          const img = new Image();
                          img.onload = () => {
                            cropImgRef.current = img;
                            const scale = Math.max(CROP_SIZE / img.naturalWidth, CROP_SIZE / img.naturalHeight);
                            setCropScale(scale);
                            setCropOffset({ x: 0, y: 0 });
                            setCropModal({ src });
                          };
                          img.src = src;
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                    <button type="submit" style={{ ...submitBtnStyle, flex: 1, backgroundColor: 'var(--accent-gold)' }}>
                      💾 Save Presenter Updates
                    </button>
                    <button
                      type="button"
                      onClick={resetTeamForm}
                      style={{
                        padding: '14px 20px', borderRadius: '10px',
                        border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9',
                        color: '#475569', fontWeight: '700', cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 2. ADD / EDIT PROGRAMME SHOW MODAL */}
            {(editingProgId || isAddProgModalOpen) && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>SHOW SCHEDULE</span>
                  <h2 style={{ margin: '4px 0 0', fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-dark)' }}>
                    {editingProgId ? '✏️ Edit Programme Show' : '📅 Add New Station Show'}
                  </h2>
                </div>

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

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Presenter / Host</label>
                      <input
                        type="text"
                        placeholder="e.g., DJ Erico & Isaac"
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

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Show Description</label>
                    <textarea
                      rows="3"
                      placeholder="Catch the latest music, regional updates, and morning banter..."
                      value={progForm.summary}
                      onChange={(e) => setProgForm({ ...progForm, summary: e.target.value })}
                      style={inputStyle}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                    <button type="submit" style={{ ...submitBtnStyle, flex: 1, backgroundColor: editingProgId ? 'var(--accent-gold)' : 'var(--color-red)' }}>
                      {editingProgId ? '💾 Save Show Updates' : '📅 Save Show to Schedule'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetProgForm();
                        setIsAddProgModalOpen(false);
                      }}
                      style={{
                        padding: '14px 20px', borderRadius: '10px',
                        border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9',
                        color: '#475569', fontWeight: '700', cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 3. ADD / EDIT NEWS BULLETIN MODAL */}
            {(editingNewsId || isAddNewsModalOpen) && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '1px' }}>NEWS & BULLETINS</span>
                  <h2 style={{ margin: '4px 0 0', fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-dark)' }}>
                    {editingNewsId ? '✏️ Edit News Bulletin' : '🚀 Publish New News Bulletin'}
                  </h2>
                </div>

                <form onSubmit={handleNewsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Headline Title *</label>
                    <input
                      type="text"
                      placeholder="Enter news headline..."
                      value={newsForm.title}
                      onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                      style={inputStyle}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Story Author (Story By)</label>
                      <input
                        type="text"
                        placeholder="e.g., DJ Shirley Beats"
                        value={newsForm.author}
                        onChange={(e) => setNewsForm({ ...newsForm, author: e.target.value })}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Publication Date</label>
                      <input
                        type="text"
                        placeholder="e.g., Feb 18, 2026"
                        value={newsForm.date}
                        onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Summary / Excerpt *</label>
                    <input
                      type="text"
                      placeholder="Short excerpt for cards..."
                      value={newsForm.summary}
                      onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                      style={inputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '6px', fontSize: '0.9rem' }}>Featured Image Asset URL / Name</label>
                    <input
                      type="text"
                      placeholder="e.g., news-expanded-broadcasting.jpg"
                      value={newsForm.image}
                      onChange={(e) => setNewsForm({ ...newsForm, image: e.target.value })}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '8px', fontSize: '0.9rem' }}>Full Article Body & Media Content</label>
                    <RichArticleEditor
                      value={newsForm.details}
                      onChange={(html) => setNewsForm(prev => ({ ...prev, details: html }))}
                      placeholder="Compose full news story..."
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                    <button type="submit" style={{ ...submitBtnStyle, flex: 1, backgroundColor: editingNewsId ? 'var(--accent-gold)' : 'var(--color-red)' }}>
                      {editingNewsId ? '💾 Save News Updates' : '🚀 Publish Bulletin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetNewsForm();
                        setIsAddNewsModalOpen(false);
                      }}
                      style={{
                        padding: '14px 20px', borderRadius: '10px',
                        border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9',
                        color: '#475569', fontWeight: '700', cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

    </section>
  );
};

// Form Control Common Styles
const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.95rem',
  outline: 'none',
  backgroundColor: '#f8fafc',
  transition: 'border-color 0.2s ease',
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
  boxShadow: '0 4px 14px rgba(230,0,0,0.3)',
  transition: 'all 0.2s ease'
};

export default StudioPortal;
