import React, { useState } from 'react';
import { useScrollAnimationAll } from '../hooks/useScrollAnimation';

const ProgrammesSection = ({ programmesData }) => {
  const [activeTab, setActiveTab] = useState('daily');
  const [expandedId, setExpandedId] = useState(null);
  const cardGridRef = useScrollAnimationAll('.motion-card', 'animate__backInLeft');

  if (!programmesData) return null;

  const { dailyShows = [], newsTimes = [], specialShows = [] } = programmesData;

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getActiveList = () => {
    if (activeTab === 'daily') return dailyShows;
    if (activeTab === 'news') return newsTimes;
    if (activeTab === 'special') return specialShows;
    return dailyShows;
  };

  return (
    <section id="programmes" className="fade-in-section" style={{
      padding: '60px 20px',
      backgroundColor: 'var(--bg-light)',
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div style={{ maxWidth: '1200px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-dark)', marginBottom: '10px' }}>
            Station Programmes & Schedule
          </h2>
          <p style={{ color: 'var(--color-gray)', fontSize: '1.1rem' }}>
            Informative, entertaining, and inspiring shows crafted for the Elgon Region.
          </p>

          {/* Sub-category selector */}
          <div style={{
            display: 'inline-flex',
            gap: '10px',
            marginTop: '20px',
            backgroundColor: 'var(--color-light)',
            padding: '6px',
            borderRadius: '30px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <button
              onClick={() => setActiveTab('daily')}
              className="motion-button"
              style={{
                padding: '8px 20px',
                border: 'none',
                borderRadius: '20px',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                backgroundColor: activeTab === 'daily' ? 'var(--color-red)' : 'transparent',
                color: activeTab === 'daily' ? 'var(--color-light)' : 'var(--color-gray)',
                transition: 'var(--transition)'
              }}
            >
              Daily Shows ({dailyShows.length})
            </button>
            <button
              onClick={() => setActiveTab('news')}
              className="motion-button"
              style={{
                padding: '8px 20px',
                border: 'none',
                borderRadius: '20px',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                backgroundColor: activeTab === 'news' ? 'var(--color-red)' : 'transparent',
                color: activeTab === 'news' ? 'var(--color-light)' : 'var(--color-gray)',
                transition: 'var(--transition)'
              }}
            >
              News Bulletins ({newsTimes.length})
            </button>
            <button
              onClick={() => setActiveTab('special')}
              className="motion-button"
              style={{
                padding: '8px 20px',
                border: 'none',
                borderRadius: '20px',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                backgroundColor: activeTab === 'special' ? 'var(--color-red)' : 'transparent',
                color: activeTab === 'special' ? 'var(--color-light)' : 'var(--color-gray)',
                transition: 'var(--transition)'
              }}
            >
              Special Shows ({specialShows.length})
            </button>
          </div>
        </div>

        {/* Cards Grid */}
        <div ref={cardGridRef} className="card-grid-2col" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '24px'
        }}>
          {getActiveList().map((prog) => (
            <div
              key={prog.id}
              className="motion-card"
              style={{
                backgroundColor: 'var(--color-light)',
                borderRadius: 'var(--radius-md)',
                padding: '24px',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'var(--transition)',
                borderTop: '4px solid var(--color-red)'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  <div className="motion-img-container" style={{ width: '50px', height: '50px', borderRadius: '10px', flexShrink: 0 }}>
                    <img
                      src={`/${prog.image}`}
                      alt={prog.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = '/elgon-radio-logo.png'; }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-red)', textTransform: 'uppercase' }}>
                      🕒 {prog.time}
                    </span>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--color-dark)', margin: 0 }}>
                      {prog.title}
                    </h3>
                  </div>
                </div>

                <p style={{ color: 'var(--color-gray)', fontSize: '0.95rem', marginBottom: '16px', lineHeight: '1.5' }}>
                  {prog.summary}
                </p>

                {expandedId === prog.id && (
                  <div style={{
                    marginTop: '12px',
                    padding: '12px',
                    backgroundColor: 'var(--bg-light)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.9rem',
                    color: 'var(--color-dark)',
                    lineHeight: '1.5'
                  }}>
                    {prog.details}
                  </div>
                )}
              </div>

              <button
                onClick={() => toggleExpand(prog.id)}
                className="motion-button"
                style={{
                  marginTop: '16px',
                  backgroundColor: 'transparent',
                  color: 'var(--color-red)',
                  border: '1px solid var(--color-red)',
                  borderRadius: '20px',
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  alignSelf: 'flex-start',
                  transition: 'var(--transition)'
                }}
              >
                {expandedId === prog.id ? 'Close Details ▲' : 'Show Full Schedule →'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProgrammesSection;
