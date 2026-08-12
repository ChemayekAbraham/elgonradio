import React from 'react';

const HeroBanner = ({ onListenClick, onAboutClick, onRateCardClick }) => {
  return (
    <div style={{
      position: 'relative',
      minHeight: '85vh',
      marginTop: '60px',
      backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.75)), url('/background-optimized.webp')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      padding: '40px 20px',
      color: 'var(--color-light)'
    }}>
      {/* Quick Listen Floating Button with Equalizer */}
      <button 
        onClick={onListenClick}
        className="motion-button"
        style={{
          position: 'absolute',
          top: '25px',
          right: '25px',
          backgroundColor: 'var(--color-red)',
          color: 'var(--color-light)',
          border: 'none',
          padding: '10px 20px',
          borderRadius: '30px',
          fontWeight: '700',
          fontSize: '0.95rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(230,0,0,0.4)',
          transition: 'var(--transition)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '14px' }}>
          <div className="equalizer-bar" style={{ backgroundColor: '#fff' }}></div>
          <div className="equalizer-bar" style={{ backgroundColor: '#fff' }}></div>
          <div className="equalizer-bar" style={{ backgroundColor: '#fff' }}></div>
        </div>
        <span>Listen Live</span>
      </button>

      <div className="fade-in-section" style={{ maxWidth: '850px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
          <span style={{
            backgroundColor: 'var(--color-red)',
            color: '#ffffff',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: '800',
            letterSpacing: '1px',
            textTransform: 'uppercase'
          }}>
            UCC REG NO: 125005
          </span>
          <span style={{
            backgroundColor: 'rgba(245, 158, 11, 0.2)',
            color: 'var(--accent-gold)',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: '800',
            border: '1px solid rgba(245, 158, 11, 0.4)'
          }}>
            95.4 FM ELGON FM
          </span>
        </div>

        <h2 style={{ 
          fontSize: '2.8rem', 
          fontWeight: '800', 
          textTransform: 'uppercase', 
          letterSpacing: '1px',
          marginBottom: '16px',
          textShadow: '0 2px 10px rgba(0,0,0,0.3)',
          lineHeight: '1.2'
        }}>
          For Accurate Information, Entertainment & Education
        </h2>
        <p style={{ 
          fontSize: '1.15rem', 
          fontWeight: '400', 
          marginBottom: '32px',
          color: '#e2e8f0',
          lineHeight: '1.6'
        }}>
          KAPCHORWA'S LEADING COMMERCIAL RADIO STATION BROADCASTING ACROSS SEBEI, KARAMOJA, TESO & BUGISU REGIONS.
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            onClick={onAboutClick}
            className="motion-button"
            style={{
              backgroundColor: 'var(--color-red)',
              color: 'var(--color-light)',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 28px',
              fontSize: '0.98rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(230,0,0,0.4)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition)'
            }}
          >
            Station Profile <span>↓</span>
          </button>

          <button 
            onClick={onRateCardClick}
            className="motion-button"
            style={{
              backgroundColor: 'var(--accent-gold)',
              color: '#0f172a',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 28px',
              fontSize: '0.98rem',
              fontWeight: '800',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition)'
            }}
          >
            📋 Advertising Rates
          </button>

          <button 
            onClick={onListenClick}
            className="motion-button"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--color-light)',
              border: '2px solid var(--color-light)',
              borderRadius: '30px',
              padding: '14px 28px',
              fontSize: '0.98rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition)'
            }}
          >
            Tune In (95.4 FM) <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
