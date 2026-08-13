import React, { useState } from 'react';

const Navbar = ({ activeTab, setActiveTab, onOpenContact, onRateCardClick }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'listen', label: '📻 Listen Live' },
    { id: 'news', label: '📰 News' },
    { id: 'programmes', label: '📅 Programmes' },
    { id: 'team', label: '🎙️ Presenters' },
    { id: 'feedback', label: '💬 Feedback' },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      backdropFilter: 'blur(12px)',
      boxShadow: 'var(--shadow-sm)',
      zIndex: 1000,
      padding: '12px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '2px solid var(--color-red)'
    }}>
      {/* Brand Logo */}
      <div 
        onClick={() => handleNavClick('home')}
        style={{
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <img 
          src="/elgon-radio-logo.jpg" 
          alt="Elgon Radio 95.4 FM Logo" 
          style={{ 
            height: '52px', 
            width: '52px', 
            borderRadius: '50%', 
            objectFit: 'contain',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            border: '2px solid var(--color-red)'
          }} 
        />
        <h1 style={{ fontSize: '1.35rem', fontWeight: '700', color: 'var(--color-red)', margin: 0, letterSpacing: '-0.5px' }}>
          ELGON <span style={{ color: 'var(--color-dark)' }}>RADIO</span>
        </h1>
      </div>

      {/* Desktop Horizontal Navigation */}
      <nav className="desktop-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.92rem',
              fontWeight: activeTab === item.id ? '600' : '400',
              color: activeTab === item.id ? 'var(--color-red)' : 'var(--color-gray)',
              cursor: 'pointer',
              padding: '6px 12px',
              borderRadius: '20px',
              transition: 'var(--transition)',
              backgroundColor: activeTab === item.id ? 'rgba(230, 0, 0, 0.08)' : 'transparent'
            }}
          >
            {item.label}
          </button>
        ))}

        <button
          onClick={onOpenContact}
          style={{
            backgroundColor: 'var(--color-red)',
            color: 'var(--color-light)',
            border: 'none',
            padding: '8px 18px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '0.88rem',
            cursor: 'pointer',
            boxShadow: '0 4px 10px rgba(230,0,0,0.3)',
            transition: 'var(--transition)'
          }}
        >
          Contact Us
        </button>
      </nav>

      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setMenuOpen(!menuOpen)}
        className="mobile-hamburger-btn"
        aria-label="Toggle navigation menu"
      >
        <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{menuOpen ? '✕' : '☰'}</span>
      </button>

      {/* Mobile Menu Dropdown Panel */}
      {menuOpen && (
        <div 
          className="mobile-dropdown-menu"
          style={{
            position: 'fixed',
            top: '62px',
            left: 0,
            width: '100%',
            backgroundColor: '#ffffff',
            boxShadow: 'var(--shadow-lg)',
            padding: '16px 20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            zIndex: 999,
            borderBottom: '3px solid var(--color-red)'
          }}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              style={{
                background: activeTab === item.id ? 'rgba(230, 0, 0, 0.08)' : 'transparent',
                border: 'none',
                textAlign: 'left',
                padding: '12px 16px',
                borderRadius: '10px',
                fontSize: '1rem',
                fontWeight: activeTab === item.id ? '600' : '400',
                color: activeTab === item.id ? 'var(--color-red)' : 'var(--color-dark)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span>{item.label}</span>
              {activeTab === item.id && <span style={{ color: 'var(--color-red)' }}>●</span>}
            </button>
          ))}

          <button
            onClick={() => { setMenuOpen(false); onOpenContact(); }}
            style={{
              marginTop: '10px',
              backgroundColor: 'var(--color-red)',
              color: 'var(--color-light)',
              border: 'none',
              padding: '14px',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '1rem',
              cursor: 'pointer',
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(230,0,0,0.3)'
            }}
          >
            Contact Us
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
