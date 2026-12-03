import React, { useState } from 'react';

const TABS = [
  { id: 'daily', label: 'Daily shows', key: 'dailyShows' },
  { id: 'news', label: 'News bulletins', key: 'newsTimes' },
  { id: 'special', label: 'Special shows', key: 'specialShows' },
];

const ProgrammeCard = ({ prog }) => {
  const [open, setOpen] = useState(false);
  const [imgOk, setImgOk] = useState(Boolean(prog.image));
  return (
    <article className="prog-card">
      <div className="prog-head">
        <img
          src={imgOk ? `/${prog.image}` : '/elgon-radio-logo.png'}
          alt=""
          loading="lazy"
          onError={() => setImgOk(false)}
        />
        <div style={{ minWidth: 0 }}>
          <span className="prog-time">{prog.time}</span>
          <h3 className="prog-title">{prog.title}</h3>
        </div>
      </div>
      {prog.host && <p className="prog-host">With {prog.host}</p>}
      {prog.summary && <p className="prog-summary">{prog.summary}</p>}
      {prog.details && (
        <>
          {open && <div className="prog-details">{prog.details}</div>}
          <button type="button" className="prog-more" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Hide details' : 'More details'}
          </button>
        </>
      )}
    </article>
  );
};

const ProgrammesSection = ({ programmesData }) => {
  const [activeTab, setActiveTab] = useState('daily');
  if (!programmesData) return null;

  const current = TABS.find((t) => t.id === activeTab) || TABS[0];
  const list = programmesData[current.key] || [];

  return (
    <section id="programmes" className="site-section fade-in-section" style={{ backgroundColor: 'var(--bg-light)' }}>
      <div className="site-container">
        <div className="section-head">
          <span className="section-eyebrow">Programme guide</span>
          <h2 className="section-title">Station Programmes &amp; Schedule</h2>
          <p className="section-lead">Informative, entertaining and inspiring shows made for the Elgon region.</p>
          <div className="seg-tabs" role="tablist" aria-label="Programme type">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                className={`seg-tab ${activeTab === t.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}<span className="count">{(programmesData[t.key] || []).length}</span>
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-gray)' }}>Nothing listed here yet.</p>
        ) : (
          <div className="prog-grid">
            {list.map((prog) => <ProgrammeCard key={prog.id} prog={prog} />)}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProgrammesSection;
