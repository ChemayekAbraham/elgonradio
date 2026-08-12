import React, { useState } from 'react';

const AnnouncementSection = () => {
  const [expanded, setExpanded] = useState(false);

  const coverageDistricts = [
    "Kapchorwa", "Kween", "Bukwo", "Moroto", "Amudat", "Nakapiriprit",
    "Bukedea", "Kumi", "Ngora", "Soroti", "Katakwi", "Sironko", "Bulambuli", "Mbale", "Pallisa"
  ];

  return (
    <section style={{
      backgroundColor: 'var(--bg-light)',
      padding: '50px 20px',
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div style={{
        maxWidth: '1200px',
        width: '100%',
        backgroundImage: "linear-gradient(180deg, rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.96)), url('/background12.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderRadius: 'var(--radius-lg)',
        padding: '48px 36px',
        color: 'var(--color-light)',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        
        {/* Top Badges */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <span style={{
            backgroundColor: 'var(--color-red)',
            color: 'var(--color-light)',
            fontSize: '0.8rem',
            fontWeight: '800',
            padding: '4px 12px',
            borderRadius: '12px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            OFFICIAL STATION PROFILE
          </span>
          <span style={{
            backgroundColor: 'rgba(245, 158, 11, 0.2)',
            color: 'var(--accent-gold)',
            fontSize: '0.8rem',
            fontWeight: '800',
            padding: '4px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(245, 158, 11, 0.4)'
          }}>
            70% KUPSABINY PRIME PROGRAMMING
          </span>
        </div>

        <h2 style={{ fontSize: '2.2rem', fontWeight: '800', margin: '0 0 16px', lineHeight: '1.3', color: '#ffffff' }}>
          Elgon Radio 95.4 FM (Elgon FM) — Kapchorwa, Uganda
        </h2>

        <p style={{ fontSize: '1.1rem', color: '#cbd5e1', marginBottom: '28px', lineHeight: '1.6', maxWidth: '900px' }}>
          Established in <strong>2009</strong> and licensed by the <strong>Uganda Communications Commission (UCC Reg No. 125005)</strong>, Elgon FM is a self-sustaining private independent commercial radio station located along Masha Road, Senior Quarters in Kapchorwa Municipality.
        </p>

        {/* Vision, Mission & Core Values Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
          marginBottom: '28px'
        }}>
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
            borderLeft: '4px solid var(--color-red)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--accent-gold)', margin: '0 0 8px' }}>
              🎯 Station Vision
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#e2e8f0', margin: 0, lineHeight: '1.5' }}>
              "An informed, educated and entertained community that enjoys information equity."
            </p>
          </div>

          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
            borderLeft: '4px solid var(--accent-gold)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-red)', margin: '0 0 8px' }}>
              🚀 Mission Statement
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#e2e8f0', margin: 0, lineHeight: '1.5' }}>
              "To work with communities and institutions to find access to balanced, accurate information and entertainment."
            </p>
          </div>

          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
            borderLeft: '4px solid #10b981'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#10b981', margin: '0 0 8px' }}>
              💎 Core Values
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#e2e8f0', margin: 0, lineHeight: '1.5', fontWeight: '600' }}>
              Independence • Reliability • Accountability • Accuracy • Responsibility
            </p>
          </div>
        </div>

        {/* Signal Coverage Grid */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
          padding: '24px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '28px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#ffffff', margin: 0 }}>
              📡 Signal Coverage: 150 km Radius from Kapchorwa Town Hub
            </h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-gold)', fontWeight: '700' }}>
              14 Primary Districts Covered
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {coverageDistricts.map((district) => (
              <span key={district} style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                padding: '6px 14px',
                borderRadius: '15px',
                fontSize: '0.85rem',
                fontWeight: '700',
                border: '1px solid rgba(255,255,255,0.15)'
              }}>
                📍 {district}
              </span>
            ))}
          </div>
        </div>

        {/* Read More Accordion */}
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            backgroundColor: 'var(--color-red)',
            color: 'var(--color-light)',
            border: 'none',
            borderRadius: '25px',
            padding: '12px 28px',
            fontSize: '0.95rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(230,0,0,0.3)',
            transition: 'var(--transition)'
          }}
        >
          {expanded ? 'Hide Detailed Background ▲' : 'Read Full Station Background →'}
        </button>

        {expanded && (
          <div style={{
            marginTop: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(10px)',
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            borderLeft: '4px solid var(--color-red)',
            fontSize: '0.95rem',
            lineHeight: '1.7',
            color: '#f8fafc',
            animation: 'fadeIn 0.4s ease'
          }}>
            <p>
              <strong>Legal & Organizational Profile:</strong> Elgon FM is registered under <strong>UCC Registration No. 125005</strong>. Operating independently since 2009, the station serves eastern Uganda with balanced news, educative community programming, commercial advertising, and musical entertainment.
            </p>
            <p>
              <strong>Leadership & Contacts:</strong><br />
              • <strong>Station Manager:</strong> Mr. Barashaki Roger (+256 776 042 121 / +256 701 371 616)<br />
              • <strong>Director:</strong> Mr. Pkweshek Victor (+256 776 425 664)<br />
              • <strong>Station Email:</strong> elgonradio@gmail.com
            </p>
          </div>
        )}

      </div>
    </section>
  );
};

export default AnnouncementSection;
