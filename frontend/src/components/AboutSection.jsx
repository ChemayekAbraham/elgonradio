import React from 'react';
import { useScrollAnimationAll } from '../hooks/useScrollAnimation';

const AboutSection = ({ onRateCardClick, onOpenContact }) => {
  const contentRef = useScrollAnimationAll('.motion-card', 'animate__backInLeft');
  const coverageDistricts = [
    "Kapchorwa", "Kween", "Bukwo", "Moroto", "Amudat", "Nakapiriprit",
    "Bukedea", "Kumi", "Ngora", "Soroti", "Katakwi", "Sironko", "Bulambuli", "Mbale", "Pallisa"
  ];

  const aimsAndObjectives = [
    "To make the public aware of an organization's or company's products and services through verbal communication over the media.",
    "To entertain the public through engaging talk shows, live concerts, and diverse music programming.",
    "To educate the community about new services, products, and associated modern technologies.",
    "To keep the public informed on current affairs, breaking news, and global events in real time.",
    "To inform the public on government development programs, public health, and civic policies.",
    "To foster community development by partnering with civil society organizations and commercial brands."
  ];

  return (
    <div className="fade-in-section" style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '110px 20px 60px' }}>
      <div ref={contentRef} style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Executive Header Banner */}
        <div style={{
          backgroundColor: 'var(--color-dark-surface)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '40px',
          marginBottom: '36px',
          boxShadow: 'var(--shadow-lg)',
          borderLeft: '6px solid var(--color-red)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '24px'
        }}>
          <div style={{ maxWidth: '750px' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <span style={{
                backgroundColor: 'var(--color-red)',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: '800',
                padding: '4px 14px',
                borderRadius: '20px',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                UCC REG NO: 125005
              </span>
              <span style={{
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                color: 'var(--accent-gold)',
                fontSize: '0.8rem',
                fontWeight: '800',
                padding: '4px 14px',
                borderRadius: '20px',
                border: '1px solid rgba(245, 158, 11, 0.4)'
              }}>
                ESTABLISHED 2009
              </span>
              <span style={{
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                color: '#10b981',
                fontSize: '0.8rem',
                fontWeight: '800',
                padding: '4px 14px',
                borderRadius: '20px',
                border: '1px solid rgba(16, 185, 129, 0.4)'
              }}>
                70% KUPSABINY PROGRAMMING
              </span>
            </div>

            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0, color: '#ffffff' }}>
              About Elgon Radio <span style={{ color: 'var(--color-red)' }}>95.4 FM</span>
            </h1>
            <p style={{ color: '#94a3b8', margin: '10px 0 0', fontSize: '1.1rem', lineHeight: '1.6' }}>
              Elgon Radio (Elgon FM) is a licensed, private independent commercial radio station located along Masha Road, Senior Quarters in Kapchorwa Municipality, broadcasting across eastern Uganda.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              onClick={onRateCardClick}
              className="motion-button"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: '#0f172a',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '25px',
                fontWeight: '800',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              📋 View Official Rate Card
            </button>

            <button 
              onClick={onOpenContact}
              className="motion-button"
              style={{
                backgroundColor: '#ffffff',
                color: 'var(--color-dark)',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '25px',
                fontWeight: '800',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 255, 255, 0.2)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              ✉️ Send Email Message
            </button>

            <a 
              href="tel:+256776042121"
              style={{
                backgroundColor: 'var(--color-red)',
                color: '#ffffff',
                padding: '12px 24px',
                borderRadius: '25px',
                fontWeight: '800',
                fontSize: '0.9rem',
                textDecoration: 'none',
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(230,0,0,0.3)'
              }}
            >
              📞 Call Advertising Office
            </a>
          </div>
        </div>

        {/* Vision, Mission & Core Values Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '36px'
        }}>
          {/* Station Vision */}
          <div className="motion-card" style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            borderTop: '5px solid var(--color-red)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '1.8rem' }}>🎯</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-dark)', margin: 0 }}>
                Station Vision
              </h3>
            </div>
            <p style={{ fontSize: '1rem', color: 'var(--color-gray)', margin: 0, lineHeight: '1.7', fontStyle: 'italic' }}>
              "An informed, educated and entertained community that enjoys information equity."
            </p>
          </div>

          {/* Mission Statement */}
          <div className="motion-card" style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            borderTop: '5px solid var(--accent-gold)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '1.8rem' }}>🚀</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-dark)', margin: 0 }}>
                Mission Statement
              </h3>
            </div>
            <p style={{ fontSize: '1rem', color: 'var(--color-gray)', margin: 0, lineHeight: '1.7', fontStyle: 'italic' }}>
              "To work with communities and institutions to find access to balanced, accurate information and entertainment."
            </p>
          </div>

          {/* Core Values */}
          <div className="motion-card" style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            borderTop: '5px solid #10b981'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '1.8rem' }}>💎</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-dark)', margin: 0 }}>
                Core Values
              </h3>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {["Independence", "Reliability", "Accountability", "Accuracy", "Responsibility"].map((val) => (
                <span key={val} style={{
                  backgroundColor: '#dcfce7',
                  color: '#166534',
                  padding: '6px 14px',
                  borderRadius: '15px',
                  fontSize: '0.85rem',
                  fontWeight: '800'
                }}>
                  ✓ {val}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Aims and Objectives Section */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '36px',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '36px'
        }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--color-dark)', marginBottom: '20px' }}>
            🎯 Station Aims & Objectives
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
            {aimsAndObjectives.map((obj, i) => (
              <div key={i} className="motion-card" style={{
                backgroundColor: '#f8fafc',
                padding: '18px 20px',
                borderRadius: 'var(--radius-sm)',
                borderLeft: '4px solid var(--color-red)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <span style={{ backgroundColor: 'var(--color-red)', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.75rem', fontWeight: '800', flexShrink: 0 }}>
                  {i + 1}
                </span>
                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-dark)', lineHeight: '1.6', fontWeight: '500' }}>
                  {obj}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 150km Radius Signal Coverage Grid */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '36px',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '36px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--color-dark)', margin: 0 }}>
                📡 Signal Coverage: 150 km Radius
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--color-gray)' }}>
                Broadcasting centered at Kapchorwa Town Hub across Sebei, Karamoja, Teso & Bugisu sub-regions.
              </p>
            </div>
            <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '6px 16px', borderRadius: '20px', fontWeight: '800', fontSize: '0.85rem' }}>
              14 Primary Districts
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
            {coverageDistricts.map((district) => (
              <div key={district} style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                padding: '12px',
                borderRadius: '8px',
                textAlign: 'center',
                fontWeight: '700',
                fontSize: '0.9rem',
                color: 'var(--color-dark)'
              }}>
                📍 {district}
              </div>
            ))}
          </div>
        </div>

        {/* Station Leadership & Official Contacts */}
        <div style={{
          backgroundColor: 'var(--color-dark-surface)',
          color: '#ffffff',
          padding: '36px',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-md)'
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '20px', color: 'var(--accent-gold)' }}>
            🏛️ Station Leadership & Contact Details
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '800' }}>Mr. Barashaki Roger</h4>
              <span style={{ color: 'var(--color-red)', fontWeight: '800', fontSize: '0.85rem' }}>STATION MANAGER</span>
              <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                Mob: <strong>+256 (0) 776 042 121</strong><br />
                Alt: <strong>+256 (0) 701 371 616</strong>
              </p>
            </div>

            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '800' }}>Mr. Pkweshek Victor</h4>
              <span style={{ color: 'var(--accent-gold)', fontWeight: '800', fontSize: '0.85rem' }}>DIRECTOR</span>
              <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                Mob: <strong>+256 (0) 776 425 664</strong>
              </p>
            </div>

            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '800' }}>Physical Location</h4>
              <span style={{ color: '#10b981', fontWeight: '800', fontSize: '0.85rem' }}>HEADQUARTERS</span>
              <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.6' }}>
                Masha Road, Senior Quarters, Central Division, Kapchorwa Municipality.<br />
                P.O. Box 11 Kapchorwa | Email: <strong>elgonradio@gmail.com</strong>
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AboutSection;
