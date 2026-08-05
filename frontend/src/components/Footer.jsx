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
            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>
              ELGON <span style={{ color: 'var(--color-light)' }}>RADIO</span>
            </h2>
          </div>
          <p style={{ fontSize: '0.95rem', lineHeight: '1.7', color: '#f1f5f9' }}>
            Elgon Radio Kapchorwa is a leading radio station delivering news, entertainment, and community content across the Elgon region. With years of dedication, a passionate team, and engaging programming, we are committed to informing, entertaining, and inspiring our listeners.
          </p>
        </div>

        {/* Col 2 */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-gold)' }}>
            Quick Navigation
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {['home', 'listen', 'programmes', 'team', 'news', 'feedback'].map((tab) => (
              <li key={tab}>
                <button
                  onClick={() => onNavClick(tab)}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--color-light)',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  › {tab === 'listen' ? 'Listen Live' : tab}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3 */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-gold)' }}>
            Contact Info
          </h3>
          <p style={{ fontSize: '0.9rem', lineHeight: '1.8', color: '#f1f5f9' }}>
            <strong>Location:</strong> Kapchorwa Town, P.O. Box 123, Kapchorwa, Uganda<br />
            <strong>Phone:</strong> +256 123 456 789<br />
            <strong>Email:</strong> info@elgonradio.ug<br />
            <strong>Frequencies:</strong> 95.4 FM | 101.5 FM | 102.3 FM | 98.7 FM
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
        color: '#e2e8f0'
      }}>
        <p>© 2026 Elgon Radio Kapchorwa. All rights reserved.</p>
        <p style={{ marginTop: '6px' }}>
          Design & Development by <strong>DJ SHIRLEY BEATS</strong>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
