import React, { useState } from 'react';
import { useScrollAnimationAll } from '../hooks/useScrollAnimation';

const NewsSection = ({ newsArticles, onSelectArticle }) => {
  const [expandedId, setExpandedId] = useState(null);
  const cardGridRef = useScrollAnimationAll('.motion-card', 'animate__backInLeft');

  if (!newsArticles) return null;

  return (
    <section id="news" className="fade-in-section" style={{
      padding: '60px 20px',
      backgroundColor: 'var(--bg-light)',
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div style={{ maxWidth: '1200px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span style={{
            color: 'var(--color-red)',
            fontWeight: '600',
            fontSize: '0.9rem',
            letterSpacing: '1px',
            textTransform: 'uppercase'
          }}>
            📰 STAY INFORMED
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--color-dark)', margin: '8px 0' }}>
            Latest News & Station Updates
          </h2>
          <p style={{ color: 'var(--color-gray)', fontSize: '1.1rem', fontWeight: '400' }}>
            Local updates, broadcasting milestones, and community stories.
          </p>
        </div>

        <div ref={cardGridRef} className="card-grid-2col" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '24px'
        }}>
          {newsArticles.map((article) => (
            <div
              key={article.id}
              className="motion-card"
              style={{
                backgroundColor: 'var(--color-light)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div className="motion-img-container" style={{ height: '200px', overflow: 'hidden' }}>
                <img
                  src={`/${article.image}`}
                  alt={article.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.src = '/background12.jpg'; }}
                />
              </div>

              <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: '600', color: 'var(--color-red)', marginBottom: '4px' }}>
                    <span>✍️ {article.author || 'Elgon News Desk'}</span>
                    <span>•</span>
                    <span>📅 {article.date}</span>
                  </div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: 'var(--color-dark)', margin: '8px 0 12px' }}>
                    {article.title}
                  </h3>
                  <p style={{ color: 'var(--color-gray)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '14px', fontWeight: '400' }}>
                    {article.summary}
                  </p>

                  {!onSelectArticle && expandedId === article.id && (
                    <div 
                      className="rich-article-body"
                      style={{
                        padding: '16px',
                        backgroundColor: 'var(--bg-light)',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: '4px solid var(--color-red)',
                        fontSize: '0.92rem',
                        lineHeight: '1.7',
                        color: 'var(--color-dark)',
                        marginBottom: '14px',
                        fontWeight: '400',
                        overflowX: 'auto'
                      }}
                      dangerouslySetInnerHTML={{ __html: article.details || 'No detailed content available for this news story.' }}
                    />
                  )}
                </div>

                <button
                  onClick={() => {
                    if (onSelectArticle) {
                      onSelectArticle(article.id);
                    } else {
                      setExpandedId(expandedId === article.id ? null : article.id);
                    }
                  }}
                  className="motion-button"
                  style={{
                    backgroundColor: 'var(--color-red)',
                    color: 'var(--color-light)',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '8px 18px',
                    fontSize: '0.88rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    alignSelf: 'flex-start',
                    transition: 'var(--transition)'
                  }}
                >
                  Read Full Story
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewsSection;
