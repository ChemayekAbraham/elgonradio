import React from 'react';

const PartnersCarousel = () => {
  const officialPartners = [
    { name: "ActionAid International Uganda", detail: "Kapchorwa Cluster" },
    { name: "Sebei Diocese", detail: "Accountability in Action Project" },
    { name: "KACSOA Alliance", detail: "Kapchorwa Civil Society" },
    { name: "CAFHUR", detail: "Community Action for Human Rights" },
    { name: "KWIPI", detail: "Peace and Development Organization" },
    { name: "Reproductive Health Uganda", detail: "Health & Community" },
    { name: "Ministry of Health Uganda", detail: "Public Health Campaigns" },
    { name: "Nile Breweries", detail: "Commercial Sponsor" },
    { name: "Mukwano Group of Companies", detail: "Commercial Sponsor" }
  ];

  const duplicatedPartners = [...officialPartners, ...officialPartners, ...officialPartners];

  return (
    <section style={{
      backgroundColor: '#ffffff',
      padding: '36px 0',
      overflow: 'hidden',
      borderTop: '1px solid #e2e8f0',
      borderBottom: '1px solid #e2e8f0'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '20px', padding: '0 20px' }}>
        <span style={{
          color: 'var(--color-red)',
          fontWeight: '800',
          fontSize: '0.8rem',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          display: 'block',
          marginBottom: '4px'
        }}>
          TRUSTED INSTITUTIONAL & COMMERCIAL PARTNERS
        </span>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-dark)', margin: 0 }}>
          Partners Served by Elgon Radio 95.4 FM
        </h3>
      </div>

      <div className="partners-ticker-wrapper">
        <div className="partners-ticker-track" style={{ gap: '20px' }}>
          {duplicatedPartners.map((partner, index) => (
            <div key={index} className="partner-logo-card" style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
              padding: '12px 24px',
              minWidth: '220px',
              textAlign: 'center',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--color-dark)', whiteSpace: 'nowrap' }}>
                🤝 {partner.name}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-red)', fontWeight: '700', marginTop: '2px' }}>
                {partner.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersCarousel;
