import React, { useState } from 'react';

const TeamSection = ({ teamMembers }) => {
  const [expandedId, setExpandedId] = useState(null);

  if (!teamMembers) return null;

  return (
    <section id="team" className="fade-in-section" style={{
      padding: '60px 20px',
      backgroundColor: 'var(--color-light)',
      display: 'flex',
      justifyContent: 'center'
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
            MEET THE VOICES
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-dark)', margin: '8px 0' }}>
            Our Dedicated Team & Presenters
          </h2>
          <p style={{ color: 'var(--color-gray)', fontSize: '1.1rem' }}>
            The passionate personalities bringing you quality broadcasting every day.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '24px'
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
                flexDirection: 'column'
              }}
            >
              <div className="motion-img-container" style={{ height: '240px', overflow: 'hidden', position: 'relative' }}>
                <img
                  src={`/${member.image}`}
                  alt={member.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.src = '/background10.jpg'; }}
                />
              </div>

              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-red)', margin: '0 0 4px' }}>
                    {member.name}
                  </h3>
                  <p style={{ color: 'var(--color-dark)', fontWeight: '600', fontSize: '0.9rem', marginBottom: '12px' }}>
                    {member.role}
                  </p>

                  {expandedId === member.id && (
                    <p style={{ color: 'var(--color-gray)', fontSize: '0.88rem', lineHeight: '1.5', marginTop: '10px' }}>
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
                    padding: '8px 16px',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    alignSelf: 'center',
                    boxShadow: '0 2px 8px rgba(230,0,0,0.2)',
                    transition: 'var(--transition)'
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
