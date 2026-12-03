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

  const badge = cmsHero?.badge || '95.4 FM — Kapchorwa, Uganda';
  const headline = cmsHero?.headline || 'For Accurate Information, Entertainment & Education';
  const subtitle = cmsHero?.subtitle || 'Kapchorwa\'s leading commercial radio station broadcasting across Sebei, Karamoja, Teso & Bugisu regions.';
  const primaryCta = cmsHero?.primaryCtaText || 'Tune In (95.4 FM)';
  const secondaryCta = cmsHero?.secondaryCtaText || 'About Station';
  const bgImg = cmsHero?.image ? `/${cmsHero.image}` : '/background-optimized.webp';

  return (
    <section
      className="site-hero"
      style={{ backgroundImage: `linear-gradient(180deg, rgba(15, 23, 42, 0.55) 0%, rgba(15, 23, 42, 0.78) 100%), url('${bgImg}')` }}
    >
      <div className="site-hero-inner fade-in-section">
        <span className="site-hero-badge"><span className="dot" aria-hidden="true" />{badge}</span>
        <h2>{headline}</h2>
        <p>{subtitle}</p>
        <div className="site-hero-ctas">
          <button type="button" className="site-btn is-lg" onClick={onListenClick}>
            <span style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 14 }} aria-hidden="true">
              <span className="equalizer-bar" style={{ width: 3, backgroundColor: '#fff' }} />
              <span className="equalizer-bar" style={{ width: 3, backgroundColor: '#fff' }} />
              <span className="equalizer-bar" style={{ width: 3, backgroundColor: '#fff' }} />
            </span>
            {primaryCta}
          </button>
          <button type="button" className="site-btn is-ghost is-lg" onClick={onAboutClick}>
            {secondaryCta}
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
