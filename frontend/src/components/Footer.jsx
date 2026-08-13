import React from 'react';

const Footer = ({ onNavClick }) => {
  return (
    <footer style={{
      backgroundColor: 'var(--color-red)',
      color: 'var(--color-light)',
      padding: '60px 20px 30px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, var(--color-red) 40%, var(--color-dark) 100%)',
        zIndex: 1
      }} />

      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '40px'
      }}>
        {/* Col 1 */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <img src="/elgon-radio-logo.jpg" alt="Elgon Radio 95.4 FM Logo" style={{ height: '52px', width: '52px', borderRadius: '50%', objectFit: 'contain', border: '2px solid var(--accent-gold)' }} />
            <h2 style={{ fontSize: '1.8rem', fontWeight: '700', margin: 0 }}>
              ELGON <span style={{ color: 'var(--color-light)' }}>RADIO</span>
            </h2>
          </div>
          <p style={{ fontSize: '0.92rem', lineHeight: '1.7', color: '#f1f5f9', fontWeight: '400' }}>
            Elgon Radio 95.4 FM (Elgon FM) is a licensed private independent commercial radio station (UCC Reg No. 125005, Est. 2009) delivering 70% Kupsabiny programming, balanced news, and quality entertainment across 14 districts in eastern Uganda.
          </p>
        </div>

        {/* Col 2 */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px', color: 'var(--accent-gold)' }}>
            Quick Navigation
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About Us' },
              { id: 'listen', label: '📻 Listen Live' },
              { id: 'news', label: '📰 News' },
              { id: 'programmes', label: '📅 Programmes' },
              { id: 'team', label: '🎙️ Presenters' },
              { id: 'feedback', label: '💬 Feedback' }
            ].map((tab) => (
              <li key={tab.id}>
                <button
                  onClick={() => onNavClick(tab.id)}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--color-light)',
                    fontSize: '0.9rem',
                    fontWeight: '400',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3 */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px', color: 'var(--accent-gold)' }}>
            Official Contact Info
          </h3>
          <p style={{ fontSize: '0.88rem', lineHeight: '1.8', color: '#f1f5f9', fontWeight: '400' }}>
            📍 <strong>Location:</strong> Masha Road, Senior Quarters, Central Division, Kapchorwa Municipality; P.O. Box 11 Kapchorwa<br />
            📞 <strong>Station Manager (Mr. Barashaki Roger):</strong> +256 776 042 121 / +256 701 371 616<br />
            👤 <strong>Director (Mr. Pkweshek Victor):</strong> +256 776 425 664<br />
            📧 <strong>Official Email:</strong> elgonradio@gmail.com<br />
            📻 <strong>Frequency:</strong> 95.4 FM (Elgon FM)
          </p>
        </div>
      </div>

      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '1200px',
        margin: '40px auto 0',
        paddingTop: '20px',
        borderTop: '1px solid rgba(255,255,255,0.2)',
        textAlign: 'center',
        fontSize: '0.88rem',
        color: '#e2e8f0',
        fontWeight: '400'
      }}>
        <p>© 2026 Elgon Radio 95.4 FM Kapchorwa. All rights reserved. (UCC Reg No: 125005)</p>
        <p style={{ marginTop: '6px' }}>
          Design & Development by <strong>DJ SHIRLEY BEATS</strong>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
