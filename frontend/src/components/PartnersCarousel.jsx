import React from 'react';

const PartnersCarousel = () => {
  const partnerLogos = [
    'GAMA MEDIA FINAL.webp',
    '1.png',
    '2.png',
    '3.png',
    '4.png',
    'breakfast.webp',
    'elgon-radio-logo.png',
    'mood.webp',
    'news.png'
  ];

  const duplicatedLogos = [...partnerLogos, ...partnerLogos, ...partnerLogos];

  return (
    <section style={{
      backgroundColor: 'var(--color-light)',
      padding: '30px 0',
      overflow: 'hidden',
      borderTop: '1px solid #e2e8f0',
      borderBottom: '1px solid #e2e8f0'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '20px', padding: '0 20px' }}>
        <h4 style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--color-gray)', textTransform: 'uppercase', letterSpacing: '2px' }}>
          OUR PARTNERS & SPONSORS
        </h4>
      </div>

      <div className="partners-ticker-wrapper">
        <div className="partners-ticker-track">
          {duplicatedLogos.map((logo, index) => (
            <div key={index} className="partner-logo-card">
              <img
                src={`/${logo}`}
                alt={`Partner ${index}`}
                className="partner-logo-img"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersCarousel;
