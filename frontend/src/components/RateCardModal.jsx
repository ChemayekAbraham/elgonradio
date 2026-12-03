import React, { useState } from 'react';

const RateCardModal = ({ isOpen, onClose, onOpenContact }) => {
  const [activeTab, setActiveTab] = useState('spots');

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(8px)',
      zIndex: 2000,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <div className="fade-in-section" style={{
        backgroundColor: '#ffffff',
        borderRadius: 'var(--radius-lg)',
        maxWidth: '900px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        position: 'relative'
      }}>

        {/* Modal Header */}
        <div style={{
          backgroundColor: 'var(--color-dark-surface)',
          color: '#ffffff',
          padding: '24px 32px',
          borderTopLeftRadius: 'var(--radius-lg)',
          borderTopRightRadius: 'var(--radius-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '3px solid var(--color-red)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img 
              src="/elgon-radio-logo.jpg" 
              alt="Elgon Radio Logo"
              style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid var(--color-red)' }} 
            />
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '700', margin: 0, color: '#ffffff' }}>
                ELGON RADIO 95.4 FM — <span style={{ color: 'var(--color-red)' }}>ADVERTISING RATE CARD</span>
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: '#94a3b8', fontWeight: '400' }}>
                UCC Reg No: 125005 | Official Commercial Advertising Charges (UGX)
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              border: 'none',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              fontSize: '1.2rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '28px' }}>
          
          {/* Rate Card Category Selector */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {[
              { id: 'spots', label: '📢 Radio Spot Messages' },
              { id: 'talkshows', label: '🎙️ Radio Talk Shows' },
              { id: 'bulletins', label: '📰 News Bulletins & Productions' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  backgroundColor: activeTab === tab.id ? 'var(--color-red)' : '#f1f5f9',
                  color: activeTab === tab.id ? '#ffffff' : 'var(--color-dark)',
                  border: activeTab === tab.id ? 'none' : '1px solid #cbd5e1',
                  padding: '10px 20px',
                  borderRadius: '25px',
                  fontWeight: activeTab === tab.id ? '600' : '400',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: SPOT MESSAGES */}
          {activeTab === 'spots' && (
            <div>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '600', margin: 0, color: 'var(--color-dark)' }}>
                  Charges for Radio Spot Messages
                </h3>
                <span style={{ fontSize: '0.8rem', backgroundColor: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: '12px', fontWeight: '500' }}>
                  All prices in UGX
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-dark-surface)', color: '#ffffff', textAlign: 'left' }}>
                      <th style={thStyle}>Broadcast Day / Time Slot</th>
                      <th style={thStyle}>30 Sec</th>
                      <th style={thStyle}>40 Sec</th>
                      <th style={thStyle}>60 Sec</th>
                      <th style={thStyle}>DJ Mention</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>6:00 AM - 10:00 AM</strong> (Peak Hrs)</td>
                      <td style={tdStyle}>30,000 UGX</td>
                      <td style={tdStyle}>40,000 UGX</td>
                      <td style={tdStyle}>60,000 UGX</td>
                      <td style={tdStyle}><span style={{ color: 'var(--color-red)', fontWeight: '600' }}>30,000 UGX</span> / mention</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>6:00 AM - 5:00 PM</strong> (Standard Time)</td>
                      <td style={tdStyle}>30,000 UGX</td>
                      <td style={tdStyle}>42,000 UGX</td>
                      <td style={tdStyle}>58,000 UGX</td>
                      <td style={tdStyle}><span style={{ color: 'var(--color-red)', fontWeight: '600' }}>25,000 UGX</span> / mention</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>5:00 AM - 9:00 PM</strong> (Peak Hrs)</td>
                      <td style={tdStyle}>28,000 UGX</td>
                      <td style={tdStyle}>42,000 UGX</td>
                      <td style={tdStyle}>60,000 UGX</td>
                      <td style={tdStyle}><span style={{ color: 'var(--color-red)', fontWeight: '600' }}>30,000 UGX</span> / mention</td>
                    </tr>
                    <tr style={{ backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>9:00 PM - 12:00 Midnight</strong> (Off Peak)</td>
                      <td style={tdStyle}>30,000 UGX</td>
                      <td style={tdStyle}>48,000 UGX</td>
                      <td style={tdStyle}>60,000 UGX</td>
                      <td style={tdStyle}><span style={{ color: 'var(--color-red)', fontWeight: '600' }}>30,000 UGX</span> / mention</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: TALK SHOWS */}
          {activeTab === 'talkshows' && (
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '16px', color: 'var(--color-dark)' }}>
                Rates for Radio Talk Shows
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray)', marginBottom: '16px', fontWeight: '400' }}>
                Includes DJ mentions, program moderation, and two (2) CD copies of the recorded live talk show.
              </p>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-dark-surface)', color: '#ffffff', textAlign: 'left' }}>
                      <th style={thStyle}>Show Duration</th>
                      <th style={thStyle}>Rate Amount (UGX)</th>
                      <th style={thStyle}>Includes</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>15 Minutes</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600', fontSize: '1.05rem' }}>400,000 UGX</td>
                      <td style={tdStyle}>DJ Mentions & Recorded Copies</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>30 Minutes</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600', fontSize: '1.05rem' }}>750,000 UGX</td>
                      <td style={tdStyle}>Moderation, DJ Mentions & Recording</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>1 Hour (60 mins)</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600', fontSize: '1.05rem' }}>1,500,000 UGX</td>
                      <td style={tdStyle}>Full Moderation, DJ Mentions & Audio Master Copy</td>
                    </tr>
                    <tr style={{ backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>2 Hours (120 mins)</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600', fontSize: '1.05rem' }}>3,000,000 UGX</td>
                      <td style={tdStyle}>Full Airtime, DJ Mentions, Producer Moderation & Copies</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: NEWS BULLETINS */}
          {activeTab === 'bulletins' && (
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '16px', color: 'var(--color-dark)' }}>
                Rates for News Bulletins & Audio Productions
              </h3>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-dark-surface)', color: '#ffffff', textAlign: 'left' }}>
                      <th style={thStyle}>Type of News / Production</th>
                      <th style={thStyle}>Sponsorship Amount (UGX)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>Main News Bulletin</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>1,800,000 UGX</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>News Headlines Sponsorship</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>1,500,000 UGX</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>Business News Segment</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>1,000,000 UGX</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>Sports News Segment</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>500,000 UGX</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>Weather Forecast Sponsorship</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>300,000 UGX</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>Custom Commercial Jingle Production</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>200,000 UGX</td>
                    </tr>
                    <tr style={{ backgroundColor: '#ffffff' }}>
                      <td style={tdStyle}><strong style={{ fontWeight: '600' }}>Live Stream Broadcast Coverage</strong></td>
                      <td style={{ ...tdStyle, color: 'var(--color-red)', fontWeight: '600' }}>2,000,000 UGX</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Booking Contact Bar */}
          <div style={{
            marginTop: '28px',
            backgroundColor: '#f8fafc',
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            borderLeft: '5px solid var(--accent-gold)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '600' }}>
                Book Advertising Airtime
              </h4>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--color-gray)', fontWeight: '400' }}>
                Station Manager (Mr. Barashaki Roger): <strong style={{ fontWeight: '500' }}>+256 776 042 121</strong> | Email: <strong style={{ fontWeight: '500' }}>elgonradio@gmail.com</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  onClose();
                  if (onOpenContact) onOpenContact();
                }}
                style={{
                  backgroundColor: 'var(--color-dark-surface)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '20px',
                  fontWeight: '500',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                ✉️ Send Email Message
              </button>

              <a 
                href="tel:+256776042121"
                style={{
                  backgroundColor: 'var(--color-red)',
                  color: '#ffffff',
                  padding: '10px 20px',
                  borderRadius: '20px',
                  fontWeight: '500',
                  fontSize: '0.9rem',
                  textDecoration: 'none',
                  boxShadow: '0 4px 12px rgba(230,0,0,0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                📞 Call Advertising Office
              </a>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

const thStyle = {
  padding: '14px 18px',
  fontSize: '0.9rem',
  fontWeight: '600',
  letterSpacing: '0.5px'
};

const tdStyle = {
  padding: '12px 18px',
  fontSize: '0.9rem',
  color: 'var(--color-dark)',
  fontWeight: '400'
};

export default RateCardModal;
