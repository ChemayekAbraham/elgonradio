import React, { useState } from 'react';

const GossipSection = ({ gossipArticles }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [showAd, setShowAd] = useState(true);

  if (!gossipArticles) return null;

  return (
    <section id="gossip" style={{
      padding: '60px 20px 100px',
      backgroundColor: 'var(--color-light)',
      display: 'flex',
      justifyContent: 'center',
      position: 'relative'
    }}>
      <div style={{ maxWidth: '1200px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span style={{
            color: 'var(--color-red)',
            fontWeight: '800',
            fontSize: '0.9rem',
            letterSpacing: '1px',
            textTransform: 'uppercase'
          }}>
            ENTERTAINMENT & HOT BUZZ
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-dark)', margin: '8px 0' }}>
            Elgon Radio Gossip & Celebrity Scoop
          </h2>
          <p style={{ color: 'var(--color-gray)', fontSize: '1.1rem' }}>
            Trending stories, artist features, and music industry highlights.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {gossipArticles.map((article) => (
            <div
              key={article.id}
              onClick={() => setExpandedId(expandedId === article.id ? null : article.id)}
              style={{
                backgroundColor: 'var(--bg-light)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                cursor: 'pointer',
                transition: 'var(--transition)',
                border: expandedId === article.id ? '2px solid var(--color-red)' : '2px solid transparent'
              }}
            >
              <div style={{ height: '160px', overflow: 'hidden' }}>
                <img
                  src={`/${article.image}`}
                  alt={article.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.src = '/background10.jpg'; }}
                />
              </div>

              <div style={{ padding: '16px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-red)', fontWeight: '700' }}>
                  🕒 {article.time}
                </span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--color-dark)', margin: '6px 0 10px', lineHeight: '1.4' }}>
                  {article.title}
                </h3>

                {expandedId === article.id && (
                  <div style={{
                    marginTop: '10px',
                    padding: '12px',
                    backgroundColor: 'var(--color-light)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.9rem',
                    color: 'var(--color-dark)',
                    lineHeight: '1.5',
                    borderLeft: '3px solid var(--color-red)'
                  }}>
                    {article.details}
                  </div>
                )}
                
                <span style={{ fontSize: '0.85rem', color: 'var(--color-gray)', fontWeight: '600' }}>
                  {expandedId === article.id ? 'Tap to collapse ▲' : 'Tap to read scoop ▼'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Contest / Promo Ad Banner */}
      {showAd && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'var(--color-dark)',
          color: 'var(--color-light)',
          padding: '16px 30px',
          borderRadius: '30px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          zIndex: 900,
          border: '2px solid var(--color-red)'
        }}>
          <div>
            <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: 'var(--color-red)' }}>
              🎉 WIN BIG WITH ELGON RADIO!
            </h4>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1' }}>
              Tune in to 95.4 FM for a chance to win cash prizes!
            </p>
          </div>
          <button
            onClick={() => setShowAd(false)}
            style={{
              backgroundColor: 'transparent',
              color: 'var(--color-light)',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
              fontWeight: '700'
            }}
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
};

export default GossipSection;
