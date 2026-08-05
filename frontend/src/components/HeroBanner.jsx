import React, { useState, useEffect } from 'react';

const HeroBanner = ({ onListenClick, onAboutClick }) => {
  const images = ['/background.jpg', '/background5.jpg', '/background12.jpg'];
  const [currentBg, setCurrentBg] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{
      position: 'relative',
      minHeight: '85vh',
      marginTop: '60px',
      backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.75)), url('${images[currentBg]}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      transition: 'background-image 1s ease-in-out',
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

      <div className="fade-in-section" style={{ maxWidth: '800px' }}>
        <h2 style={{ 
          fontSize: '3rem', 
          fontWeight: '800', 
          textTransform: 'uppercase', 
          letterSpacing: '1px',
          marginBottom: '16px',
          textShadow: '0 2px 10px rgba(0,0,0,0.3)'
        }}>
          We Inform To Inspire
        </h2>
        <p style={{ 
          fontSize: '1.2rem', 
          fontWeight: '400', 
          marginBottom: '32px',
          color: '#e2e8f0',
          lineHeight: '1.6'
        }}>
          WE ARE A RADIO STATION IN KAPCHORWA, UGANDA, DEDICATED TO SERVING THE ELGON REGION WITH QUALITY BROADCASTING.
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            onClick={onAboutClick}
            className="motion-button"
            style={{
              backgroundColor: 'var(--color-red)',
              color: 'var(--color-light)',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 32px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(230,0,0,0.4)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition)'
            }}
          >
            About Us <span>↓</span>
          </button>

          <button 
            onClick={onListenClick}
            className="motion-button"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--color-light)',
              border: '2px solid var(--color-light)',
              borderRadius: '30px',
              padding: '14px 32px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition)'
            }}
          >
            Tune In Now (95.4 FM) <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
