import React, { useState, useEffect } from 'react';

const WebsiteManagement = ({ staffUser, onRefreshData }) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [statusMessage, setStatusMessage] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // CMS State
  const [settings, setSettings] = useState({
    hero: { badge: '', headline: '', subtitle: '', image: '', primaryCtaText: '', primaryCtaLink: '', secondaryCtaText: '', secondaryCtaLink: '' },
    live: { statusText: '', listenLiveTitle: '', streamNotice: '' },
    branding: { stationName: '', tagline: '', logoUrl: '', contactEmail: '', phone1: '', phone2: '', address: '', copyrightText: '' },
    seo: { pageTitle: '', metaDescription: '', keywords: '', ogTitle: '', ogDescription: '', ogImage: '' },
    pages: [],
    sectionOrder: [],
    lastUpdated: ''
  });

  const [announcements, setAnnouncements] = useState([]);
  const [mediaLibrary, setMediaLibrary] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [shows, setShows] = useState([]);
  const [news, setNews] = useState([]);
  const [presenters, setPresenters] = useState([]);
  const [messages, setMessages] = useState([]);

  // Forms State
  const [newAnn, setNewAnn] = useState({ title: '', message: '', active: true, priority: 'high' });
  const [editingShow, setEditingShow] = useState(null);
  const [editingArticle, setEditingArticle] = useState(null);
  const [editingPresenter, setEditingPresenter] = useState(null);

  useEffect(() => {
    fetchCmsData();
  }, []);

  const fetchCmsData = async () => {
    setLoading(true);
    try {
      const [settingsRes, annRes, mediaRes, logRes, showsRes, newsRes, teamRes, msgRes] = await Promise.all([
        fetch('/api/cms/settings'),
        fetch('/api/cms/announcements'),
        fetch('/api/cms/media'),
        fetch('/api/cms/activity-log'),
        fetch('/api/programmes'),
        fetch('/api/news'),
        fetch('/api/team'),
        fetch('/api/testimonials')
      ]);

      const settingsData = await settingsRes.json();
      const annData = await annRes.json();
      const mediaData = await mediaRes.json();
      const logData = await logRes.json();
      const showsData = await showsRes.json();
      const newsData = await newsRes.json();
      const teamData = await teamRes.json();
      const msgData = await msgRes.json();

      setSettings(settingsData);
      setAnnouncements(Array.isArray(annData) ? annData : []);
      setMediaLibrary(Array.isArray(mediaData) ? mediaData : []);
      setActivityLog(Array.isArray(logData) ? logData : []);
      
      const allShows = Array.isArray(showsData) 
        ? showsData 
        : [...(showsData.dailyShows || []), ...(showsData.newsTimes || []), ...(showsData.specialShows || [])];
      setShows(allShows);
      setNews(Array.isArray(newsData) ? newsData : []);
      setPresenters(Array.isArray(teamData) ? teamData : []);
      setMessages(Array.isArray(msgData) ? msgData : []);

    } catch (err) {
      console.error('Error fetching CMS data:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, isError = false) => {
    setStatusMessage({ text: msg, error: isError });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Publish CMS Settings
  const handlePublishSettings = async () => {
    try {
      const res = await fetch('/api/cms/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...settings,
          staffName: staffUser?.name || 'Staff Member'
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Website content published live!');
        setSettings(data.settings);
        fetchCmsData();
        if (onRefreshData) onRefreshData();
      } else {
        showToast(data.error || 'Failed to publish settings', true);
      }
    } catch {
      showToast('Error connecting to server', true);
    }
  };

  // Section Reordering (Move Up / Move Down)
  const handleMoveSection = (index, direction) => {
    const newOrder = [...settings.sectionOrder];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newOrder.length) return;
    
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIdx];
    newOrder[targetIdx] = temp;

    setSettings({ ...settings, sectionOrder: newOrder });
    showToast('Section order updated! Click "Publish Changes" to sync.');
  };

  // Announcement Handler
  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    if (!newAnn.title || !newAnn.message) return showToast('Title and message required', true);

    try {
      const res = await fetch('/api/cms/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newAnn, staffName: staffUser?.name || 'Staff Member' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Announcement banner created!');
        setNewAnn({ title: '', message: '', active: true, priority: 'high' });
        fetchCmsData();
      }
    } catch {
      showToast('Error saving announcement', true);
    }
  };

  // Message Approval Handler
  const handleMessageStatus = async (id, status, featured = false) => {
    try {
      const res = await fetch(`/api/testimonials/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, featured })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Message ${status}!`);
        fetchCmsData();
      }
    } catch {
      showToast('Error updating message status', true);
    }
  };

  const formattedLastUpdated = settings.lastUpdated 
    ? new Date(settings.lastUpdated).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'Today, 4:35 PM';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Toast Notification */}
      {statusMessage && (
        <div style={{
          backgroundColor: statusMessage.error ? '#fef2f2' : '#f0fdf4',
          borderLeft: `4px solid ${statusMessage.error ? '#ef4444' : '#10b981'}`,
          color: statusMessage.error ? '#991b1b' : '#166534',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '0.88rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>✕</button>
        </div>
      )}

      {/* ── TOP HEADER BAR ── */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '24px 28px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <span style={{ fontSize: '0.78rem', fontWeight: '600', color: '#e60000', letterSpacing: '1px', textTransform: 'uppercase' }}>
            🌐 WEBSITE CMS & CONTENT EDITOR
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '700', color: '#0f172a', margin: '4px 0 2px' }}>
            Website Management
          </h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b', fontWeight: '400' }}>
            Manage and update content displayed on the public website directly from the staff portal.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowPreviewModal(true)}
            style={{
              backgroundColor: '#f1f5f9',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              padding: '10px 18px',
              borderRadius: '20px',
              fontWeight: '500',
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            👁️ Preview Website
          </button>

          <button
            onClick={handlePublishSettings}
            style={{
              backgroundColor: 'var(--color-red)',
              color: '#ffffff',
              border: 'none',
              padding: '10px 22px',
              borderRadius: '20px',
              fontWeight: '600',
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(230,0,0,0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🚀 Publish Changes
          </button>
        </div>
      </div>

      {/* ── SECTION NAV TABS ── */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {[
          { id: 'overview', label: '📊 CMS Overview' },
          { id: 'homepage', label: '🏠 Homepage' },
          { id: 'radio', label: '📻 Radio / Live' },
          { id: 'shows', label: '🎙️ Shows' },
          { id: 'presenters', label: '👤 Presenters' },
          { id: 'news', label: '📰 News' },
          { id: 'media', label: '📸 Media Library' },
          { id: 'announcements', label: '📢 Announcements' },
          { id: 'messages', label: '💬 Listener Messages' },
          { id: 'pages', label: '📄 Pages & SEO' },
          { id: 'branding', label: '🎨 Branding' },
          { id: 'log', label: '📜 Audit Log' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id)}
            style={{
              backgroundColor: activeSection === tab.id ? '#0f172a' : '#ffffff',
              color: activeSection === tab.id ? '#ffffff' : '#475569',
              border: activeSection === tab.id ? 'none' : '1px solid #e2e8f0',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '0.85rem',
              fontWeight: activeSection === tab.id ? '600' : '400',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── SECTION 1: CMS OVERVIEW ── */}
      {activeSection === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>Website Status</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#10b981', margin: '6px 0 0' }}>🟢 Online</h3>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>UCC Reg No: 125005</span>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>Published Content</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#0f172a', margin: '6px 0 0' }}>
                {shows.length + news.length + presenters.length + announcements.length}
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Shows, Articles &amp; Profiles</span>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>Active Announcements</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#3b82f6', margin: '6px 0 0' }}>
                {announcements.filter(a => a.active).length}
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Public Banner Alerts</span>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>Last Updated</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#475569', margin: '6px 0 0' }}>
                {formattedLastUpdated}
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#10b981' }}>✓ Synced with public API</span>
            </div>
          </div>

          {/* Section Summary Table */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#0f172a', margin: '0 0 16px' }}>
              Website Content Sections Summary
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                    <th style={{ padding: '10px 8px', fontWeight: '600' }}>Section</th>
                    <th style={{ padding: '10px 8px', fontWeight: '600' }}>Items Count</th>
                    <th style={{ padding: '10px 8px', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '10px 8px', fontWeight: '600' }}>Last Updated</th>
                    <th style={{ padding: '10px 8px', fontWeight: '600' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { section: '🏠 Homepage', count: '8 Components', status: 'Published', target: 'homepage' },
                    { section: '📻 Radio / Live Section', count: '1 Live Stream', status: 'Active', target: 'radio' },
                    { section: '🎙️ Shows & Programs', count: `${shows.length} Scheduled Shows`, status: 'Published', target: 'shows' },
                    { section: '👤 DJs & Presenters', count: `${presenters.length} Profiles`, status: 'Published', target: 'presenters' },
                    { section: '📰 News & Articles', count: `${news.length} Bulletins`, status: 'Published', target: 'news' },
                    { section: '📸 Media Library', count: `${mediaLibrary.length} Files`, status: 'Active', target: 'media' },
                    { section: '📢 Announcements', count: `${announcements.length} Banners`, status: 'Active', target: 'announcements' },
                    { section: '💬 Listener Messages', count: `${messages.length} Messages`, status: 'Live', target: 'messages' },
                    { section: '📄 Pages & SEO', count: '5 Pages Configured', status: 'Published', target: 'pages' },
                    { section: '🎨 Website Branding', count: '1 Official Profile', status: 'Active', target: 'branding' }
                  ].map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', color: '#334155' }}>
                      <td style={{ padding: '12px 8px', fontWeight: '500' }}>{row.section}</td>
                      <td style={{ padding: '12px 8px', color: '#64748b' }}>{row.count}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '500' }}>
                          ● {row.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 8px', color: '#94a3b8' }}>Today</td>
                      <td style={{ padding: '12px 8px' }}>
                        <button
                          onClick={() => setActiveSection(row.target)}
                          style={{ backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', color: '#0f172a', padding: '4px 12px', borderRadius: '14px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '500' }}
                        >
                          Manage →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ── SECTION 2: HOMEPAGE EDITOR & ORDERING ── */}
      {activeSection === 'homepage' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px' }}>
          
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
              🏠 Edit Homepage Hero Section
            </h3>

            <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Hero Badge Tagline</label>
                <input
                  type="text"
                  value={settings.hero?.badge || ''}
                  onChange={e => setSettings({ ...settings, hero: { ...settings.hero, badge: e.target.value } })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Main Headline *</label>
                <input
                  type="text"
                  value={settings.hero?.headline || ''}
                  onChange={e => setSettings({ ...settings, hero: { ...settings.hero, headline: e.target.value } })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Subtitle Description</label>
                <textarea
                  rows="3"
                  value={settings.hero?.subtitle || ''}
                  onChange={e => setSettings({ ...settings, hero: { ...settings.hero, subtitle: e.target.value } })}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Primary CTA Button Text</label>
                  <input
                    type="text"
                    value={settings.hero?.primaryCtaText || ''}
                    onChange={e => setSettings({ ...settings, hero: { ...settings.hero, primaryCtaText: e.target.value } })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Secondary CTA Button Text</label>
                  <input
                    type="text"
                    value={settings.hero?.secondaryCtaText || ''}
                    onChange={e => setSettings({ ...settings, hero: { ...settings.hero, secondaryCtaText: e.target.value } })}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Hero Background Image File</label>
                <input
                  type="text"
                  value={settings.hero?.image || ''}
                  onChange={e => setSettings({ ...settings, hero: { ...settings.hero, image: e.target.value } })}
                  style={inputStyle}
                />
              </div>

              <button type="button" onClick={handlePublishSettings} style={submitBtnStyle}>
                Save &amp; Publish Hero Changes
              </button>
            </form>
          </div>

          {/* Section Ordering Controls */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#0f172a', margin: '0 0 6px' }}>
              ↕️ Homepage Section Ordering
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '0.82rem', color: '#64748b' }}>
              Control the presentation order of components on the public homepage.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(settings.sectionOrder || []).map((sec, idx) => (
                <div key={sec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                  <span style={{ fontWeight: '500', color: '#0f172a' }}>{idx + 1}. {sec.name}</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button onClick={() => handleMoveSection(idx, 'up')} disabled={idx === 0} style={iconBtnStyle}>↑</button>
                    <button onClick={() => handleMoveSection(idx, 'down')} disabled={idx === settings.sectionOrder.length - 1} style={iconBtnStyle}>↓</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ── SECTION 3: RADIO / LIVE ── */}
      {activeSection === 'radio' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            📻 Live Radio Section Configuration
          </h3>

          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Live Status Text</label>
              <input
                type="text"
                value={settings.live?.statusText || ''}
                onChange={e => setSettings({ ...settings, live: { ...settings.live, statusText: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>"Listen Live" Heading</label>
              <input
                type="text"
                value={settings.live?.listenLiveTitle || ''}
                onChange={e => setSettings({ ...settings, live: { ...settings.live, listenLiveTitle: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Stream Notice / Description</label>
              <textarea
                rows="3"
                value={settings.live?.streamNotice || ''}
                onChange={e => setSettings({ ...settings, live: { ...settings.live, streamNotice: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <button type="button" onClick={handlePublishSettings} style={submitBtnStyle}>
              Update Live Player Settings
            </button>
          </form>
        </div>
      )}

      {/* ── SECTION 4: SHOWS & PROGRAMS ── */}
      {activeSection === 'shows' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            🎙️ Manage On-Air Shows &amp; Schedule ({shows.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {shows.map((show) => (
              <div key={show.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <strong style={{ fontSize: '0.98rem', color: '#0f172a' }}>{show.title}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
                    Host: {show.host || show.host_name} | Time: <span style={{ color: '#e60000', fontWeight: '600' }}>{show.time || show.time_slot}</span>
                  </div>
                </div>
                <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '4px 12px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '500' }}>
                  ✓ Scheduled
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION 5: PRESENTERS ── */}
      {activeSection === 'presenters' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            👤 Presenter Profiles &amp; DJs ({presenters.length})
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
            {presenters.map((p) => (
              <div key={p.id} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <img src={p.image?.startsWith('http') ? p.image : `/${p.image}`} alt={p.name} style={{ width: '54px', height: '54px', borderRadius: '50%', objectFit: 'cover' }} onError={e => e.target.src = '/background10.jpg'} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600', color: '#0f172a' }}>{p.name}</h4>
                  <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>{p.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION 6: MEDIA LIBRARY ── */}
      {activeSection === 'media' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            📸 Website Media Library ({mediaLibrary.length})
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
            {mediaLibrary.map((med) => (
              <div key={med.id} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <img src={med.url} alt={med.name} style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '6px' }} onError={e => e.target.src = '/background10.jpg'} />
                <div style={{ fontSize: '0.8rem', fontWeight: '600', color: '#0f172a', marginTop: '6px' }}>{med.name}</div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{med.size}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION 7: ANNOUNCEMENTS ── */}
      {activeSection === 'announcements' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
              📢 Active Website Banners ({announcements.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {announcements.map((ann) => (
                <div key={ann.id} style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid #e60000' }}>
                  <h4 style={{ margin: '0 0 4px', fontSize: '0.95rem', color: '#e60000' }}>{ann.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155' }}>{ann.message}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#0f172a', margin: '0 0 16px' }}>
              New Announcement Banner
            </h3>
            <form onSubmit={handleAddAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input type="text" placeholder="Title *" value={newAnn.title} onChange={e => setNewAnn({ ...newAnn, title: e.target.value })} style={inputStyle} required />
              <textarea rows="3" placeholder="Message *" value={newAnn.message} onChange={e => setNewAnn({ ...newAnn, message: e.target.value })} style={inputStyle} required />
              <button type="submit" style={submitBtnStyle}>Post Banner</button>
            </form>
          </div>
        </div>
      )}

      {/* ── SECTION 8: LISTENER MESSAGES ── */}
      {activeSection === 'messages' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            💬 Listener Messages Approval &amp; CMS ({messages.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((m) => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
                <div>
                  <strong style={{ color: '#e60000', fontSize: '0.95rem' }}>{m.name}</strong> <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>({m.role || 'Listener'})</span>
                  <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#334155' }}>"{m.quote}"</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleMessageStatus(m.id, 'approved', true)} style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '16px', fontSize: '0.78rem', cursor: 'pointer', fontWeight: '500' }}>✓ Feature on Website</button>
                  <button onClick={() => handleMessageStatus(m.id, 'rejected')} style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 14px', borderRadius: '16px', fontSize: '0.78rem', cursor: 'pointer', fontWeight: '500' }}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION 9: PAGES & SEO ── */}
      {activeSection === 'pages' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            📄 Pages SEO &amp; Meta Management
          </h3>

          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Global Page Title (SEO)</label>
              <input
                type="text"
                value={settings.seo?.pageTitle || ''}
                onChange={e => setSettings({ ...settings, seo: { ...settings.seo, pageTitle: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Meta Description (Search Engines)</label>
              <textarea
                rows="3"
                value={settings.seo?.metaDescription || ''}
                onChange={e => setSettings({ ...settings, seo: { ...settings.seo, metaDescription: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Keywords</label>
              <input
                type="text"
                value={settings.seo?.keywords || ''}
                onChange={e => setSettings({ ...settings, seo: { ...settings.seo, keywords: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <button type="button" onClick={handlePublishSettings} style={submitBtnStyle}>
              Save SEO Meta Tags
            </button>
          </form>
        </div>
      )}

      {/* ── SECTION 10: BRANDING ── */}
      {activeSection === 'branding' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0', maxWidth: '720px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            🎨 Station Branding &amp; Contact Details
          </h3>

          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Official Station Name</label>
              <input
                type="text"
                value={settings.branding?.stationName || ''}
                onChange={e => setSettings({ ...settings, branding: { ...settings.branding, stationName: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Tagline</label>
              <input
                type="text"
                value={settings.branding?.tagline || ''}
                onChange={e => setSettings({ ...settings, branding: { ...settings.branding, tagline: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Official Email</label>
                <input
                  type="email"
                  value={settings.branding?.contactEmail || ''}
                  onChange={e => setSettings({ ...settings, branding: { ...settings.branding, contactEmail: e.target.value } })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Primary Phone</label>
                <input
                  type="text"
                  value={settings.branding?.phone1 || ''}
                  onChange={e => setSettings({ ...settings, branding: { ...settings.branding, phone1: e.target.value } })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Physical Address</label>
              <textarea
                rows="2"
                value={settings.branding?.address || ''}
                onChange={e => setSettings({ ...settings, branding: { ...settings.branding, address: e.target.value } })}
                style={inputStyle}
              />
            </div>

            <button type="button" onClick={handlePublishSettings} style={submitBtnStyle}>
              Save Station Branding
            </button>
          </form>
        </div>
      )}

      {/* ── SECTION 11: ACTIVITY LOG ── */}
      {activeSection === 'log' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0f172a', margin: '0 0 18px' }}>
            📜 Activity &amp; Content Audit Log
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activityLog.map((log) => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
                <div>
                  <strong style={{ color: '#0f172a' }}>{log.staffName}</strong> — <span style={{ color: '#e60000', fontWeight: '500' }}>{log.action}</span>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>{log.details}</div>
                </div>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── PREVIEW WEBSITE OVERLAY MODAL ── */}
      {showPreviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 3000,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '24px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '1100px',
            height: '88vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
          }}>
            {/* Modal Bar */}
            <div style={{ backgroundColor: '#0f172a', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.85rem', backgroundColor: '#10b981', color: '#fff', padding: '2px 10px', borderRadius: '10px', fontWeight: '600' }}>LIVE PREVIEW</span>
                <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>Elgon Radio Public Website Simulation</span>
              </div>
              <button onClick={() => setShowPreviewModal(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Embedded Live Preview Container */}
            <div style={{ flex: 1, overflowY: 'auto', backgroundColor: '#f8fafc', padding: '30px' }}>
              <div style={{ backgroundColor: '#101828', color: '#fff', padding: '40px', borderRadius: '16px', marginBottom: '24px', backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('/${settings.hero?.image || 'background-optimized.webp'}')`, backgroundSize: 'cover' }}>
                <span style={{ backgroundColor: '#e60000', color: '#fff', padding: '4px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600', letterSpacing: '1px' }}>
                  {settings.hero?.badge || '95.4 FM — KAPCHORWA, UGANDA'}
                </span>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '700', margin: '14px 0 10px', color: '#ffffff' }}>
                  {settings.hero?.headline || 'We Inform To Inspire'}
                </h1>
                <p style={{ fontSize: '1.05rem', color: '#cbd5e1', maxWidth: '700px', lineHeight: '1.6', fontWeight: '400' }}>
                  {settings.hero?.subtitle || 'Broadcasting across eastern Uganda.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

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

const iconBtnStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: '4px',
  padding: '2px 8px',
  fontSize: '0.8rem',
  cursor: 'pointer'
};

export default WebsiteManagement;
