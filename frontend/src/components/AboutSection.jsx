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

        {/* Station Profile Card */}
        <div style={{
          backgroundImage: "linear-gradient(180deg, rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.96)), url('/background12.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: 'var(--radius-lg)',
          padding: '48px 36px',
          color: 'var(--color-light)',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          marginBottom: '36px',
        }}>
          {/* Top Badges */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <span style={{ backgroundColor: 'var(--color-red)', color: '#ffffff', fontSize: '0.8rem', fontWeight: '600', padding: '4px 12px', borderRadius: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              OFFICIAL STATION PROFILE
            </span>
            <span style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: 'var(--accent-gold)', fontSize: '0.8rem', fontWeight: '600', padding: '4px 12px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.4)' }}>
              70% KUPSABINY PRIME PROGRAMMING
            </span>
          </div>

          <h2 style={{ fontSize: '2.2rem', fontWeight: '700', margin: '0 0 16px', lineHeight: '1.3', color: '#ffffff' }}>
            Elgon Radio 95.4 FM (Elgon FM) — Kapchorwa, Uganda
          </h2>
          <p style={{ fontSize: '1.05rem', color: '#cbd5e1', marginBottom: '28px', lineHeight: '1.6', maxWidth: '900px', fontWeight: '400' }}>
            Established in <strong>2009</strong> and licensed by the <strong>Uganda Communications Commission (UCC Reg No. 125005)</strong>, Elgon FM is a self-sustaining private independent commercial radio station located along Masha Road, Senior Quarters in Kapchorwa Municipality.
          </p>

          {/* Vision, Mission & Core Values */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '28px' }}>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '24px', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-red)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--accent-gold)', margin: '0 0 8px' }}>🎯 Station Vision</h3>
              <p style={{ fontSize: '0.95rem', color: '#e2e8f0', margin: 0, lineHeight: '1.5', fontWeight: '400' }}>
                "An informed, educated and entertained community that enjoys information equity."
              </p>
            </div>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '24px', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--accent-gold)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-red)', margin: '0 0 8px' }}>🚀 Mission Statement</h3>
              <p style={{ fontSize: '0.95rem', color: '#e2e8f0', margin: 0, lineHeight: '1.5', fontWeight: '400' }}>
                "To work with communities and institutions to find access to balanced, accurate information and entertainment."
              </p>
            </div>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '24px', borderRadius: 'var(--radius-md)', borderLeft: '4px solid #10b981' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#10b981', margin: '0 0 8px' }}>💎 Core Values</h3>
              <p style={{ fontSize: '0.9rem', color: '#e2e8f0', margin: 0, lineHeight: '1.5', fontWeight: '400' }}>
                Independence • Reliability • Accountability • Accuracy • Responsibility
              </p>
            </div>
          </div>

          {/* Signal Coverage */}
          <div style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#ffffff', margin: 0 }}>
                📡 Signal Coverage: 150 km Radius from Kapchorwa Town Hub
              </h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--accent-gold)', fontWeight: '600' }}>14 Primary Districts Covered</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {coverageDistricts.map((district) => (
                <span key={district} style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#ffffff', padding: '6px 14px', borderRadius: '15px', fontSize: '0.85rem', fontWeight: '400', border: '1px solid rgba(255,255,255,0.15)' }}>
                  📍 {district}
                </span>
              ))}
            </div>
          </div>

          {/* Rate Card Action Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button
              onClick={onRateCardClick}
              className="motion-button"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: '#0f172a',
                border: 'none',
                padding: '14px 28px',
                borderRadius: '30px',
                fontWeight: '600',
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(245, 158, 11, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              View Official Advertising Rates
            </button>
          </div>
        </div>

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
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                color: 'var(--accent-gold)',
                fontSize: '0.8rem',
                fontWeight: '600',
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
                fontWeight: '600',
                padding: '4px 14px',
                borderRadius: '20px',
                border: '1px solid rgba(16, 185, 129, 0.4)'
              }}>
                70% KUPSABINY PROGRAMMING
              </span>
            </div>

            <h1 style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0, color: '#ffffff' }}>
              About Elgon Radio <span style={{ color: 'var(--color-red)' }}>95.4 FM</span>
            </h1>
            <p style={{ color: '#94a3b8', margin: '10px 0 0', fontSize: '1.05rem', lineHeight: '1.6', fontWeight: '400' }}>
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
                fontWeight: '600',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              View Official Rate Card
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
                fontWeight: '600',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 255, 255, 0.2)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              Send Email Message
            </button>

            <a 
              href="tel:+256776042121"
              style={{
                backgroundColor: 'var(--color-red)',
                color: '#ffffff',
                padding: '12px 24px',
                borderRadius: '25px',
                fontWeight: '600',
                fontSize: '0.9rem',
                textDecoration: 'none',
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(230,0,0,0.3)'
              }}
            >
              Call Advertising Office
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
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: 'var(--color-dark)', margin: '0 0 12px' }}>
              🎯 Station Vision
            </h3>
            <p style={{ fontSize: '1rem', color: 'var(--color-gray)', margin: 0, lineHeight: '1.7', fontStyle: 'italic', fontWeight: '400' }}>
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
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: 'var(--color-dark)', margin: '0 0 12px' }}>
              🚀 Mission Statement
            </h3>
            <p style={{ fontSize: '1rem', color: 'var(--color-gray)', margin: 0, lineHeight: '1.7', fontStyle: 'italic', fontWeight: '400' }}>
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
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: 'var(--color-dark)', margin: '0 0 12px' }}>
              💎 Core Values
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {["Independence", "Reliability", "Accountability", "Accuracy", "Responsibility"].map((val) => (
                <span key={val} style={{
                  backgroundColor: '#dcfce7',
                  color: '#166534',
                  padding: '6px 14px',
                  borderRadius: '15px',
                  fontSize: '0.85rem',
                  fontWeight: '400'
                }}>
                  {val}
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
          <h2 style={{ fontSize: '1.6rem', fontWeight: '600', color: 'var(--color-dark)', marginBottom: '20px' }}>
            Station Aims & Objectives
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
                <span style={{ backgroundColor: 'var(--color-red)', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.75rem', fontWeight: '600', flexShrink: 0 }}>
                  {i + 1}
                </span>
                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-dark)', lineHeight: '1.6', fontWeight: '400' }}>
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
              <h2 style={{ fontSize: '1.6rem', fontWeight: '600', color: 'var(--color-dark)', margin: 0 }}>
                📡 Signal Coverage: 150 km Radius
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--color-gray)', fontWeight: '400' }}>
                Broadcasting centered at Kapchorwa Town Hub across Sebei, Karamoja, Teso & Bugisu sub-regions.
              </p>
            </div>
            <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '6px 16px', borderRadius: '20px', fontWeight: '600', fontSize: '0.85rem' }}>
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
                fontWeight: '400',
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '20px', color: 'var(--accent-gold)' }}>
            Station Leadership & Contact Details
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '600' }}>Mr. Barashaki Roger</h4>
              <span style={{ color: 'var(--color-red)', fontWeight: '600', fontSize: '0.85rem' }}>STATION MANAGER</span>
              <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: '#cbd5e1', fontWeight: '400' }}>
                Mob: <strong style={{ fontWeight: '500' }}>+256 (0) 776 042 121</strong><br />
                Alt: <strong style={{ fontWeight: '500' }}>+256 (0) 701 371 616</strong>
              </p>
            </div>

            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '600' }}>Mr. Pkweshek Victor</h4>
              <span style={{ color: 'var(--accent-gold)', fontWeight: '600', fontSize: '0.85rem' }}>DIRECTOR</span>
              <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: '#cbd5e1', fontWeight: '400' }}>
                Mob: <strong style={{ fontWeight: '500' }}>+256 (0) 776 425 664</strong>
              </p>
            </div>

            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '600' }}>Physical Location</h4>
              <span style={{ color: '#10b981', fontWeight: '600', fontSize: '0.85rem' }}>HEADQUARTERS</span>
              <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.6', fontWeight: '400' }}>
                Masha Road, Senior Quarters, Central Division, Kapchorwa Municipality.<br />
                P.O. Box 11 Kapchorwa | Email: <strong style={{ fontWeight: '500' }}>elgonradio@gmail.com</strong>
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AboutSection;
