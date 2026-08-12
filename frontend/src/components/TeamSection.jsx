import React, { useState } from 'react';
import { useScrollAnimationAll } from '../hooks/useScrollAnimation';

const TeamSection = ({ teamMembers }) => {
  const [expandedId, setExpandedId] = useState(null);
  const cardGridRef = useScrollAnimationAll('.motion-card', 'animate__backInLeft');

  if (!teamMembers) return null;

  const getImageSrc = (member) => {
    const img = member.image || member.image_url || '';
    if (!img) return '/background10.jpg';
    if (img.startsWith('http')) return img;
    return `/${img}`;
  };

  return (
    <section id="team" className="fade-in-section" style={{
      padding: '60px 20px',
      backgroundColor: 'var(--color-light)',
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div style={{ maxWidth: '1200px', width: '100%' }}>

        {/* Section header */}
        <div style={{
          marginBottom: '40px',
          backgroundColor: 'var(--color-gray-light)',
          padding: '24px 32px',
          borderRadius: 'var(--radius-md)',
          borderLeft: '5px solid var(--color-red)'
        }}>
          <span style={{
            color: 'var(--color-red)',
            fontWeight: '800',
            fontSize: '0.9rem',
            letterSpacing: '1px',
            textTransform: 'uppercase'
          }}>MEET THE VOICES</span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--color-dark)', margin: '4px 0 6px' }}>
            Our Dedicated Team &amp; Presenters
          </h2>
          <p style={{ color: 'var(--color-gray)', fontSize: '1rem', margin: 0 }}>
            The passionate personalities bringing you quality broadcasting every day.
          </p>
        </div>

        {/* Cards grid */}
        <div ref={cardGridRef} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}>
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="motion-card"
              style={{
                backgroundColor: 'var(--bg-light)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                transition: 'var(--transition)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* ── Photo area — consistent square fill for ALL cards ── */}
              <div style={{
                width: '100%',
                height: '240px',
                overflow: 'hidden',
                position: 'relative',
                backgroundColor: '#1e293b', // dark bg so any transparency shows cleanly
                flexShrink: 0,
              }}>
                <img
                  src={getImageSrc(member)}
                  alt={member.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',        // fills the box, cropped to center
                    objectPosition: 'top center', // favour face at top
                    display: 'block',
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/background10.jpg';
                  }}
                />
                {/* Red accent line at bottom of photo */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  height: '3px', backgroundColor: 'var(--color-red)',
                }} />
              </div>

              {/* ── Text & button ── */}
              <div style={{
                padding: '20px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '140px',        // keeps cards same height even with short role text
              }}>
                <div>
                  <h3 style={{
                    fontSize: '1.15rem', fontWeight: '800',
                    color: 'var(--color-red)', margin: '0 0 4px',
                    lineHeight: '1.3',
                  }}>
                    {member.name}
                  </h3>
                  <p style={{
                    color: 'var(--color-dark)', fontWeight: '600',
                    fontSize: '0.88rem', margin: '0 0 12px',
                    lineHeight: '1.4',
                    minHeight: '2.8em',    // reserve 2 lines so role text doesn't shift button
                  }}>
                    {member.role}
                  </p>

                  {expandedId === member.id && member.bio && (
                    <p style={{
                      color: 'var(--color-gray)', fontSize: '0.85rem',
                      lineHeight: '1.55', marginTop: '10px',
                    }}>
                      {member.bio}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => setExpandedId(expandedId === member.id ? null : member.id)}
                  className="motion-button"
                  style={{
                    marginTop: '16px',
                    backgroundColor: 'var(--color-red)',
                    color: 'var(--color-light)',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '8px 20px',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    alignSelf: 'flex-start',
                    boxShadow: '0 2px 8px rgba(230,0,0,0.2)',
                    transition: 'var(--transition)',
                  }}
                >
                  {expandedId === member.id ? 'Hide Bio ▲' : 'Read Bio →'}
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default TeamSection;
