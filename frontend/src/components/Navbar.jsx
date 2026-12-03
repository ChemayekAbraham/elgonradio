import React, { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'listen', label: 'Listen Live' },
  { id: 'news', label: 'News' },
  { id: 'programmes', label: 'Programmes' },
  { id: 'team', label: 'Presenters' },
  { id: 'about', label: 'About' },
  { id: 'feedback', label: 'Feedback' },
];

const MenuIcon = ({ open }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    {open ? (
      <>
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
      </>
    ) : (
      <>
        <line x1="4" y1="7" x2="20" y2="7" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="17" x2="20" y2="17" />
      </>
    )}
  </svg>
);

const Navbar = ({ activeTab, setActiveTab, onOpenContact }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu with Escape, and lock page scroll while it's open.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const go = (id) => {
    setActiveTab(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="site-header">
        <button type="button" className="site-brand" onClick={() => go('home')} aria-label="Elgon Radio home">
          <img src="/elgon-radio-logo.png" alt="" />
          <span style={{ textAlign: 'left' }}>
            <span className="site-brand-name">ELGON <span>RADIO</span></span>
            <span className="site-brand-sub">95.4 FM · KAPCHORWA</span>
          </span>
        </button>

        {/* Desktop navigation */}
        <nav className="site-nav" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`site-nav-link ${activeTab === item.id ? 'is-active' : ''}`}
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button type="button" className="site-btn" style={{ marginLeft: 8 }} onClick={onOpenContact}>
            Contact Us
          </button>
        </nav>

        {/* Mobile: quick listen + menu toggle */}
        <div className="site-header-actions">
          <button type="button" className="site-btn site-listen-pill" onClick={() => go('listen')}>
            <span style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 12 }} aria-hidden="true">
              <span className="equalizer-bar" />
              <span className="equalizer-bar" />
              <span className="equalizer-bar" />
            </span>
            Listen
          </button>
          <button
            type="button"
            className="site-icon-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="site-mobile-menu"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <>
          <button type="button" className="site-menu-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <nav id="site-mobile-menu" className="site-mobile-menu" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`site-nav-link ${activeTab === item.id ? 'is-active' : ''}`}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button type="button" className="site-btn" onClick={() => { setMenuOpen(false); onOpenContact(); }}>
              Contact Us
            </button>
          </nav>
        </>
      )}
    </>
  );
};

export default Navbar;
