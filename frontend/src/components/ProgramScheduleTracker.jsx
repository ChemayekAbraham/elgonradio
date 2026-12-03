import React, { useState, useEffect, useRef } from 'react';

/* ── helpers ─────────────────────────────────────────── */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function toMinutes(timeStr) {
  if (!timeStr) return 0;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;
  let [, h, m, period] = match;
  h = parseInt(h, 10); m = parseInt(m, 10);
  if (period.toUpperCase() === 'PM' && h !== 12) h += 12;
  if (period.toUpperCase() === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

function parseTimeSlot(timeStr) {
  if (!timeStr) return { start: 0, end: 0 };
  const [startPart, rest] = timeStr.split(' - ');
  const endPart = rest ? rest.replace(/\s*(Daily|Mon.*|Fri.*|Weekend.*)/i, '').trim() : '';
  return { start: toMinutes(startPart), end: toMinutes(endPart) || toMinutes(startPart) + 60 };
}

function buildWeek() {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - today.getDay() + i);
    return { dayIdx: i, label: DAYS[i], date: d.getDate(), isToday: d.toDateString() === today.toDateString() };
  });
}

function showsForDay(programmes, dayIdx) {
  if (!programmes) return [];
  const { dailyShows = [], newsTimes = [], specialShows = [] } = programmes;
  const all = [
    ...dailyShows.map(s => ({ ...s, category: 'daily' })),
    ...newsTimes.map(s => ({ ...s, category: 'news' })),
    ...specialShows.map(s => ({ ...s, category: 'special' })),
  ];
  return all.filter(s => {
    const t = (s.time || '').toLowerCase();
    if (t.includes('daily')) return true;
    if (t.includes('mon') && dayIdx === 1) return true;
    if (t.includes('tue') && dayIdx === 2) return true;
    if (t.includes('wed') && dayIdx === 3) return true;
    if (t.includes('thu') && dayIdx === 4) return true;
    if (t.includes('fri') && dayIdx === 5) return true;
    if (t.includes('sat') && dayIdx === 6) return true;
    if (t.includes('sun') && dayIdx === 0) return true;
    if (t.includes('weekend') && (dayIdx === 0 || dayIdx === 6)) return true;
    if (!t.match(/mon|tue|wed|thu|fri|sat|sun|daily|weekend/i)) return true;
    return false;
  }).sort((a, b) => parseTimeSlot(a.time).start - parseTimeSlot(b.time).start);
}

function getStatus(timeStr, nowMinutes) {
  const { start, end } = parseTimeSlot(timeStr);
  if (nowMinutes >= start && nowMinutes < end) return 'live';
  return (start > nowMinutes && start - nowMinutes <= 120) ? 'next' : 'upcoming';
}

const CAT_COLOR = {
  daily:   { bg: 'rgba(230,0,0,0.12)',   border: 'rgba(230,0,0,0.35)',   text: '#e60000', label: 'Show' },
  news:    { bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.35)', text: '#3b82f6', label: 'News' },
  special: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)', text: '#f59e0b', label: 'Special' },
};

/* ══════════════════════════════════════════════════════
   Show Detail Modal
══════════════════════════════════════════════════════ */
const ShowDetailModal = ({ show, onClose, onListen }) => {
  const cat = CAT_COLOR[show.category] || CAT_COLOR.daily;
  const cleanTime = show.time?.replace(/\s*(Daily|Mon.*|Fri.*|Weekend.*)/i, '').trim();

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Prevent body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 10000,
        backgroundColor: 'rgba(15,23,42,0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
        animation: 'fadeInOverlay 0.2s ease',
      }}
    >
      <style>{`
        @keyframes fadeInOverlay { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUpModal  { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>

      {/* Modal panel */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 24,
          overflow: 'hidden',
          width: '100%',
          maxWidth: 480,
          boxShadow: '0 24px 80px rgba(15,23,42,0.35)',
          animation: 'slideUpModal 0.25s cubic-bezier(0.34,1.56,0.64,1)',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        {/* ── Hero image ── */}
        <div style={{ position: 'relative', height: 220, backgroundColor: '#0f172a', flexShrink: 0 }}>
          <img
            src={`/${show.image}`}
            alt={show.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', opacity: 0.9 }}
            onError={e => { e.target.src = '/background13.jpg'; }}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(15,23,42,0.9) 0%, rgba(15,23,42,0.2) 60%, transparent 100%)'
          }} />

          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: 14, right: 14,
              width: 36, height: 36, borderRadius: '50%',
              border: 'none', backgroundColor: 'rgba(15,23,42,0.65)',
              color: '#fff', fontSize: '1.1rem', fontWeight: '900',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(8px)',
              transition: 'background 0.2s',
            }}
          >✕</button>

          {/* Category badge */}
          <div style={{
            position: 'absolute', top: 14, left: 14,
            backgroundColor: cat.bg, color: cat.text,
            fontSize: '0.7rem', fontWeight: '800',
            padding: '4px 12px', borderRadius: 20,
            border: `1px solid ${cat.border}`,
            backdropFilter: 'blur(8px)',
            letterSpacing: '0.5px', textTransform: 'uppercase',
          }}>{cat.label}</div>

          {/* Time pill over image */}
          <div style={{
            position: 'absolute', bottom: 16, left: 20,
            backgroundColor: 'rgba(15,23,42,0.85)',
            color: '#fff', fontSize: '0.82rem', fontWeight: '600',
            padding: '5px 14px', borderRadius: 20,
            border: '1px solid rgba(255,255,255,0.15)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {cleanTime}
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: '22px 24px 28px' }}>

          {/* Title */}
          <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0f172a', margin: '0 0 8px', lineHeight: 1.3 }}>
            {show.title}
          </h2>

          {/* Host row */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18,
            padding: '10px 14px',
            backgroundColor: cat.bg,
            borderRadius: 12,
            border: `1px solid ${cat.border}`,
          }}>
            {/* Host avatar */}
            <div style={{
              width: 38, height: 38, borderRadius: '50%',
              backgroundColor: cat.text, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1rem', fontWeight: '600', flexShrink: 0,
            }}>
              {show.host ? show.host.charAt(0).toUpperCase() : 'S'}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: '600', color: cat.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Hosted by
              </p>
              <p style={{ margin: 0, fontSize: '0.92rem', fontWeight: '600', color: '#0f172a' }}>
                {show.host || 'Station Presenter'}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: '#f1f5f9', marginBottom: 16 }} />

          {/* Programme info rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Broadcast Time</p>
                <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500', color: '#0f172a' }}>{cleanTime}</p>
              </div>
            </div>

            {show.time && /daily/i.test(show.time) && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Schedule</p>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500', color: '#0f172a' }}>Every day — Monday to Sunday</p>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Station</p>
                <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500', color: '#0f172a' }}>Elgon Radio 95.4 FM</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 24 }}>
            <p style={{ margin: '0 0 6px', fontSize: '0.72rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              About this programme
            </p>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', lineHeight: 1.65 }}>
              {show.summary || show.details || 'Tune in for great entertainment and information on Elgon Radio.'}
            </p>
            {show.details && show.details !== show.summary && (
              <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: '#64748b', lineHeight: 1.65 }}>
                {show.details}
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onListen}
              style={{
                flex: 1, padding: '13px',
                background: 'linear-gradient(135deg, #e60000, #b50000)',
                border: 'none', borderRadius: 14,
                color: '#fff', fontWeight: '800', fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: '0 4px 18px rgba(230,0,0,0.35)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              }}
            >
              ▶ Listen Live
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '13px 20px',
                border: '1.5px solid #e2e8f0',
                borderRadius: 14,
                backgroundColor: '#fff',
                color: '#475569', fontWeight: '700', fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   ProgramCard — compact, time-first. The show photo only appears
   if it actually loads, so missing images never leave grey boxes.
══════════════════════════════════════════════════════ */
function splitStart(timeStr) {
  const m = (timeStr || '').match(/(\d{1,2}(?::\d{2})?)\s*(AM|PM)?/i);
  if (!m) return { clock: timeStr || '', period: '' };
  return { clock: m[1], period: (m[2] || '').toUpperCase() };
}

const ProgramCard = ({ show, status, onListen, onView }) => {
  const cat = CAT_COLOR[show.category] || CAT_COLOR.daily;
  const isLive = status === 'live';
  const isNext = status === 'next';
  const [imgOk, setImgOk] = useState(Boolean(show.image));
  const range = show.time?.replace(/\s*(Daily|Mon.*|Fri.*|Weekend.*)/i, '').trim();
  const { clock, period } = splitStart(range);

  return (
    <article className={`sched-card ${isLive ? 'is-live' : ''}`}>
      <div className="sched-time" aria-hidden="true">
        <strong>{clock}</strong>
        <span>{period}</span>
      </div>

      <div className="sched-body">
        <div className="sched-tags">
          <span className="sched-cat" style={{ color: cat.text, backgroundColor: cat.bg }}>{cat.label}</span>
          {isLive && <span className="sched-status is-live"><span className="dot" />On air</span>}
          {isNext && <span className="sched-status is-next">Up next</span>}
        </div>
        <h3 className="sched-title">
          {/* Stretched button: the whole card opens the show details */}
          <button type="button" className="sched-open" onClick={() => onView && onView(show)}>
            {show.title}
          </button>
        </h3>
        <p className="sched-meta">
          {show.host || 'Station Presenter'}
          <span aria-hidden="true"> · </span>
          <span className="sched-range">{range}</span>
        </p>
        {isLive && (
          <button type="button" className="site-btn sched-listen" onClick={() => onListen && onListen()}>
            <span style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 12 }} aria-hidden="true">
              <span className="equalizer-bar" style={{ width: 3, backgroundColor: '#fff' }} />
              <span className="equalizer-bar" style={{ width: 3, backgroundColor: '#fff' }} />
              <span className="equalizer-bar" style={{ width: 3, backgroundColor: '#fff' }} />
            </span>
            Listen live
          </button>
        )}
      </div>

      {imgOk && (
        <img
          className="sched-thumb"
          src={`/${show.image}`}
          alt=""
          loading="lazy"
          onError={() => setImgOk(false)}
        />
      )}
    </article>
  );
};

/* ══════════════════════════════════════════════════════
   Main Component
══════════════════════════════════════════════════════ */
const ProgramScheduleTracker = ({ programmesData, onListenClick, onViewAll }) => {
  const week = buildWeek();
  const todayIdx = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [nowMinutes, setNowMinutes] = useState(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  });
  const [viewingShow, setViewingShow] = useState(null); // show detail modal

  useEffect(() => {
    const t = setInterval(() => {
      const n = new Date();
      setNowMinutes(n.getHours() * 60 + n.getMinutes());
    }, 60000);
    return () => clearInterval(t);
  }, []);

  const shows = showsForDay(programmesData, selectedDay);
  const isToday = selectedDay === todayIdx;
  const liveShow = isToday ? shows.find(s => getStatus(s.time, nowMinutes) === 'live') : null;

  const getStatusForDay = (show) => {
    if (!isToday) return 'upcoming';
    return getStatus(show.time, nowMinutes);
  };

  return (
    <section id="schedule" className="site-section" style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
      <style>{`
        @keyframes livePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(230,0,0,0.6); }
          50%       { box-shadow: 0 0 0 6px rgba(230,0,0,0); }
        }
        .day-pill:hover { border-color: #e60000 !important; color: #e60000 !important; }
        .sched-days { display: flex; gap: 8px; margin-bottom: 28px; overflow-x: auto; padding: 2px 2px 8px; scroll-snap-type: x proximity; scrollbar-width: none; }
        .sched-days::-webkit-scrollbar { display: none; }
        .sched-days .day-pill { scroll-snap-align: start; }
        .schedule-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
        @media (max-width: 1100px) { .schedule-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 680px)  { .schedule-grid { grid-template-columns: 1fr; gap: 10px; } }

        .sched-card {
          position: relative; display: flex; gap: 14px; align-items: flex-start;
          background: #fff; border: 1px solid #e2e8f0; border-radius: 14px;
          padding: 14px 14px 14px 0; overflow: hidden;
          transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
        }
        .sched-card:hover { border-color: #cbd5e1; box-shadow: 0 10px 24px -14px rgba(15,23,42,0.35); transform: translateY(-2px); }
        .sched-card:focus-within { border-color: #e60000; }
        .sched-card.is-live { border-color: rgba(230,0,0,0.45); box-shadow: 0 10px 28px -14px rgba(230,0,0,0.45); background: linear-gradient(90deg, rgba(230,0,0,0.05), #fff 60%); }
        .sched-time {
          flex: 0 0 74px; align-self: stretch;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          border-right: 1px solid #f1f5f9; margin: -14px 0; padding: 14px 0;
          color: #0f172a;
        }
        .sched-card.is-live .sched-time { border-right-color: rgba(230,0,0,0.2); color: #e60000; }
        .sched-time strong { font-size: 1.15rem; font-weight: 800; line-height: 1; letter-spacing: -0.3px; }
        .sched-time span { font-size: 0.7rem; font-weight: 700; color: #94a3b8; margin-top: 4px; letter-spacing: 0.6px; }
        .sched-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
        .sched-tags { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
        .sched-cat, .sched-status { font-size: 0.66rem; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; padding: 3px 8px; border-radius: 999px; }
        .sched-status.is-live { display: inline-flex; align-items: center; gap: 5px; background: #e60000; color: #fff; }
        .sched-status.is-live .dot { width: 6px; height: 6px; border-radius: 50%; background: #fff; animation: livePulse 2s infinite; }
        .sched-status.is-next { background: rgba(245,158,11,0.15); color: #b45309; }
        .sched-title { margin: 0; font-size: 0.98rem; font-weight: 700; line-height: 1.3; color: #0f172a; }
        .sched-open { all: unset; cursor: pointer; }
        .sched-open::after { content: ''; position: absolute; inset: 0; border-radius: 14px; }
        .sched-open:focus-visible { outline: none; }
        .sched-meta { margin: 0; font-size: 0.82rem; color: #64748b; line-height: 1.4; }
        .sched-range { white-space: nowrap; }
        .sched-listen { position: relative; z-index: 1; align-self: flex-start; margin-top: 6px; padding: 8px 14px; font-size: 0.82rem; }
        .sched-thumb { width: 56px; height: 56px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
      `}</style>

      <div className="site-container">

        {/* ── Header ── */}
        <div className="section-head is-left" style={{ maxWidth: 'none', marginBottom: 20 }}>
          <span className="section-eyebrow">On-air schedule</span>
          <h2 className="section-title">{isToday ? 'Today on Elgon Radio' : `${FULL_DAYS[selectedDay]}'s programmes`}</h2>
          <p className="section-lead" style={{ marginTop: 6 }}>
            {shows.length} programme{shows.length !== 1 ? 's' : ''}
            {isToday && liveShow && (
              <span style={{ color: '#e60000', fontWeight: 600 }}> · On air now: {liveShow.title}</span>
            )}
          </p>
        </div>

        {/* ── Day selector ── */}
        <div className="sched-days" role="tablist" aria-label="Choose a day">
          {week.map(({ dayIdx, label, date, isToday: dayIsToday }) => (
            <button
              key={dayIdx}
              className="day-pill"
              role="tab"
              aria-selected={selectedDay === dayIdx}
              onClick={() => setSelectedDay(dayIdx)}
              style={{
                flexShrink: 0, padding: '8px 14px', borderRadius: 12,
                border: selectedDay === dayIdx ? 'none' : '1.5px solid #e2e8f0',
                backgroundColor: selectedDay === dayIdx ? '#e60000' : '#ffffff',
                color: selectedDay === dayIdx ? '#ffffff' : '#475569',
                fontWeight: selectedDay === dayIdx ? '600' : '400', fontSize: '0.88rem', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                boxShadow: selectedDay === dayIdx ? '0 6px 16px rgba(230,0,0,0.3)' : 'none',
                transition: 'all 0.2s ease', position: 'relative', minWidth: 56
              }}
            >
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{label.toUpperCase()}</span>
              <span style={{ fontSize: '1.15rem', fontWeight: '600', lineHeight: 1 }}>{date}</span>
              {dayIsToday && selectedDay !== dayIdx && (
                <span style={{ position: 'absolute', bottom: -4, width: 5, height: 5, borderRadius: '50%', backgroundColor: '#e60000' }} />
              )}
            </button>
          ))}
        </div>

        {/* ── Grid ── */}
        {shows.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#fff', borderRadius: 20, border: '1px solid #e2e8f0' }}>
            <p style={{ color: '#64748b', fontWeight: '400', fontSize: '1.05rem' }}>
              No programs scheduled for {FULL_DAYS[selectedDay]}.
            </p>
          </div>
        ) : (
          <div className="schedule-grid">
            {shows.map((show) => (
              <ProgramCard
                key={show.id}
                show={show}
                status={getStatusForDay(show)}
                onListen={onListenClick}
                onView={(s) => setViewingShow(s)}
              />
            ))}
          </div>
        )}

        {/* ── CTA ── */}
        {onViewAll && (
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <button type="button" className="site-btn is-dark" onClick={onViewAll}>See the full weekly guide</button>
          </div>
        )}
      </div>

      {/* ── Show Detail Modal ── */}
      {viewingShow && (
        <ShowDetailModal
          show={viewingShow}
          onClose={() => setViewingShow(null)}
          onListen={() => { onListenClick && onListenClick(); setViewingShow(null); }}
        />
      )}
    </section>
  );
};

export default ProgramScheduleTracker;
