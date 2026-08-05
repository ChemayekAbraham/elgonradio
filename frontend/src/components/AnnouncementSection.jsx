import React, { useState } from 'react';

const AnnouncementSection = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section style={{
      backgroundColor: 'var(--bg-light)',
      padding: '40px 20px',
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div style={{
        maxWidth: '1100px',
        width: '100%',
        backgroundImage: "linear-gradient(180deg, rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.9)), url('/background12.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        color: 'var(--color-light)',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ maxWidth: '750px' }}>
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
            BREAKING ANNOUNCEMENT
          </span>

          <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: '16px 0 12px', lineHeight: '1.3' }}>
            Elgon Radio Kapchorwa Expands Reach, Joins New Frequencies
          </h2>

          <p style={{ fontSize: '1.05rem', color: '#cbd5e1', marginBottom: '24px', lineHeight: '1.6' }}>
            In a move to enhance accessibility and cater to the demands of its growing audience, Elgon Radio Kapchorwa, the leading voice of the Elgon region, has announced its expansion to new broadcasting frequencies.
          </p>

          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              backgroundColor: 'var(--color-red)',
              color: 'var(--color-light)',
              border: 'none',
              borderRadius: '25px',
              padding: '12px 24px',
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
            {expanded ? 'Show Less ▲' : 'Learn More →'}
          </button>

          {expanded && (
            <div style={{
              marginTop: '20px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              borderLeft: '4px solid var(--color-red)',
              fontSize: '0.95rem',
              lineHeight: '1.6',
              color: '#f8fafc',
              animation: 'fadeIn 0.4s ease'
            }}>
              <p>
                Elgon Radio Kapchorwa is excited to announce that starting March 2025, we will be available on additional frequencies, including <strong>102.3 FM</strong> and <strong>98.7 FM</strong>, covering more areas in the Elgon region. This expansion ensures that our listeners in remote areas can enjoy our programs without interruption. Stay tuned for updates!
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AnnouncementSection;
