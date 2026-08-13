import React, { useState, useEffect } from 'react';

const HeroBanner = ({ onListenClick, onAboutClick }) => {
  const [cmsHero, setCmsHero] = useState(null);

  useEffect(() => {
    fetch('/api/cms/settings')
      .then(res => res.json())
      .then(data => {
        if (data.hero) setCmsHero(data.hero);
      })
      .catch(() => {});
  }, []);

  const badge = cmsHero?.badge || '📻 95.4 FM ELGON FM';
  const headline = cmsHero?.headline || 'For Accurate Information, Entertainment & Education';
  const subtitle = cmsHero?.subtitle || 'Kapchorwa\'s leading commercial radio station broadcasting across Sebei, Karamoja, Teso & Bugisu regions.';
  const primaryCta = cmsHero?.primaryCtaText || 'Tune In (95.4 FM)';
  const secondaryCta = cmsHero?.secondaryCtaText || 'About Station';
  const bgImg = cmsHero?.image ? `/${cmsHero.image}` : '/background-optimized.webp';

  return (
    <div style={{
      position: 'relative',
      minHeight: '82vh',
      marginTop: '60px',
      backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.75)), url('${bgImg}')`,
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
          fontWeight: '600',
          fontSize: '0.9rem',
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
            backgroundColor: 'rgba(245, 158, 11, 0.2)',
            color: 'var(--accent-gold)',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: '600',
            border: '1px solid rgba(245, 158, 11, 0.4)'
          }}>
            {badge}
          </span>
        </div>

        <h2 style={{ 
          fontSize: '2.6rem', 
          fontWeight: '700', 
          textTransform: 'uppercase', 
          letterSpacing: '0.5px',
          marginBottom: '16px',
          textShadow: '0 2px 10px rgba(0,0,0,0.3)',
          lineHeight: '1.2'
        }}>
          {headline}
        </h2>
        <p style={{ 
          fontSize: '1.1rem', 
          fontWeight: '400', 
          marginBottom: '32px',
          color: '#e2e8f0',
          lineHeight: '1.6'
        }}>
          {subtitle}
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            onClick={onListenClick}
            className="motion-button"
            style={{
              backgroundColor: 'var(--color-red)',
              color: 'var(--color-light)',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 28px',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(230,0,0,0.35)',
              transition: 'var(--transition)'
            }}
          >
            {primaryCta}
          </button>
          <button 
            onClick={onAboutClick}
            className="motion-button"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--color-light)',
              border: '2px solid rgba(255, 255, 255, 0.8)',
              borderRadius: '30px',
              padding: '14px 28px',
              fontSize: '0.95rem',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition)'
            }}
          >
            {secondaryCta}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
