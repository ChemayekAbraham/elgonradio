import React from 'react';

/**
 * News grid. On the home page pass `limit` and `onViewAll` to show the latest few
 * stories with a link to the full News page.
 */
const NewsSection = ({ newsArticles, onSelectArticle, limit, onViewAll }) => {
  if (!newsArticles) return null;
  const items = limit ? newsArticles.slice(0, limit) : newsArticles;

  return (
    <section id="news" className="site-section" style={{ backgroundColor: 'var(--bg-light)' }}>
      <div className="site-container">
        <div className="section-head">
          <span className="section-eyebrow">Stay informed</span>
          <h2 className="section-title">Latest News &amp; Station Updates</h2>
          <p className="section-lead">Local updates, broadcasting milestones and community stories from across the Elgon region.</p>
        </div>

        {items.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-gray)' }}>No news stories yet. Check back soon.</p>
        ) : (
          <div className="news-grid">
            {items.map((article) => (
              <button
                key={article.id}
                type="button"
                className="news-card"
                onClick={() => onSelectArticle && onSelectArticle(article.id)}
              >
                <img
                  className="news-card-img"
                  src={/^https?:\/\//.test(article.image || '') ? article.image : `/${article.image}`}
                  alt=""
                  loading="lazy"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/background-optimized.webp'; }}
                />
                <span className="news-card-body">
                  <span className="news-card-meta">
                    <span className="by">{article.author || 'Elgon News Desk'}</span>
                    {article.date && <><span aria-hidden="true">·</span><span>{article.date}</span></>}
                  </span>
                  <span className="news-card-title">{article.title}</span>
                  <span className="news-card-summary">{article.summary}</span>
                  <span className="news-card-more">Read story →</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {onViewAll && limit && newsArticles.length > limit && (
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <button type="button" className="site-btn is-dark" onClick={onViewAll}>View all news</button>
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsSection;
