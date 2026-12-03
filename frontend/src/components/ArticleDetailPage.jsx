import React, { useEffect } from 'react';
import { sanitizeHtml } from '../utils/security';

const ArticleDetailPage = ({ article, newsArticles = [], onBack, onSelectArticle }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article]);

  if (!article) return null;

  const relatedPosts = newsArticles
    .filter((item) => item.id !== article.id)
    .slice(0, 3);

  return (
    <div style={{ backgroundColor: 'var(--bg-light)', minHeight: '100vh', padding: 'clamp(20px, 5vw, 40px) 16px 80px' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        {/* Back Navigation */}
        <button
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '20px',
            padding: '8px 20px',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: 'var(--color-dark)',
            cursor: 'pointer',
            marginBottom: '28px',
            boxShadow: 'var(--shadow-sm)',
            transition: 'var(--transition)'
          }}
        >
          ← Back to News & Bulletins
        </button>

        {/* Main Article Container */}
        <article
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            overflow: 'hidden',
            marginBottom: '50px'
          }}
        >
          {/* Featured Image */}
          <div style={{ maxHeight: '420px', overflow: 'hidden', position: 'relative' }}>
            <img
              src={`/${article.image}`}
              alt={article.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => { e.target.src = '/background12.jpg'; }}
            />
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              backgroundColor: 'var(--color-red)',
              color: '#ffffff',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Elgon News
            </div>
          </div>

          {/* Article Header & Meta */}
          <div style={{ padding: 'clamp(20px, 5vw, 36px) clamp(18px, 5vw, 36px) 20px' }}>
            <h1 style={{
              fontSize: 'clamp(1.6rem, 1.1rem + 2.2vw, 2.3rem)',
              fontWeight: '800',
              color: 'var(--color-dark)',
              lineHeight: '1.2',
              letterSpacing: '-0.4px',
              marginBottom: '18px'
            }}>
              {article.title}
            </h1>

            {/* Author & Meta Bar */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '16px',
              padding: '12px 18px',
              backgroundColor: 'var(--bg-light)',
              borderRadius: 'var(--radius-sm)',
              borderLeft: '4px solid var(--color-red)',
              marginBottom: '28px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', color: 'var(--color-dark)', fontSize: '0.95rem' }}>
                <span>By</span>
                <span style={{ color: 'var(--color-red)' }}>{article.author || 'Elgon News Desk'}</span>
              </div>
              <div style={{ color: '#cbd5e1' }}>•</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--color-gray)', fontWeight: '500' }}>
                {article.date || 'Recent broadcast'}
              </div>
            </div>

            {/* Lead Summary */}
            {article.summary && (
              <p style={{
                fontSize: '1.15rem',
                lineHeight: '1.7',
                color: '#334155',
                fontWeight: '500',
                marginBottom: '28px',
                borderBottom: '1px dashed #e2e8f0',
                paddingBottom: '20px'
              }}>
                {article.summary}
              </p>
            )}

            {/* Full Story Content Body */}
            <div
              className="rich-article-body"
              style={{ minHeight: '200px' }}
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.details || article.summary) }}
            />
          </div>
        </article>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <section style={{ marginTop: '40px' }}>
            <div style={{ marginBottom: '24px' }}>
              <span style={{
                color: 'var(--color-red)',
                fontWeight: '700',
                fontSize: '0.85rem',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                MORE FROM ELGON NEWS
              </span>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--color-dark)', margin: '4px 0 0' }}>
                Related News & Stories
              </h2>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {relatedPosts.map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justify: 'space-between',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}
                >
                  <div>
                    <div style={{ height: '170px', overflow: 'hidden' }}>
                      <img
                        src={`/${item.image}`}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/background12.jpg'; }}
                      />
                    </div>
                    <div style={{ padding: '20px' }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--color-red)', marginBottom: '6px' }}>
                        {item.author || 'Elgon News Desk'} · {item.date}
                      </div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--color-dark)', margin: '0 0 10px', lineHeight: '1.4' }}>
                        {item.title}
                      </h3>
                      <p style={{
                        color: 'var(--color-gray)',
                        fontSize: '0.88rem',
                        lineHeight: '1.5',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div style={{ padding: '0 20px 20px' }}>
                    <button
                      onClick={() => onSelectArticle(item.id)}
                      style={{
                        backgroundColor: 'var(--color-red)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '20px',
                        padding: '8px 18px',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'var(--transition)'
                      }}
                    >
                      Read Full Story →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ArticleDetailPage;
