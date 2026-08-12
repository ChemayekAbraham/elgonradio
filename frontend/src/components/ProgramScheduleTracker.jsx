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
            position: 'absolute', bottom: 14, left: 14,
            backgroundColor: 'rgba(15,23,42,0.85)',
            color: '#fff', fontSize: '0.82rem', fontWeight: '800',
            padding: '5px 14px', borderRadius: 20,
            border: '1px solid rgba(255,255,255,0.15)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            🕐 {cleanTime}
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: '22px 24px 28px' }}>

          {/* Title */}
          <h2 style={{ fontSize: '1.3rem', fontWeight: '900', color: '#0f172a', margin: '0 0 8px', lineHeight: 1.3 }}>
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
              fontSize: '1rem', fontWeight: '900', flexShrink: 0,
            }}>
              {show.host ? show.host.charAt(0).toUpperCase() : '🎙'}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: '700', color: cat.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Hosted by
              </p>
              <p style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800', color: '#0f172a' }}>
                {show.host || 'Station Presenter'}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: '#f1f5f9', marginBottom: 16 }} />

          {/* Programme info rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>🕐</span>
              <div>
                <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Broadcast Time</p>
                <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#0f172a' }}>{cleanTime}</p>
              </div>
            </div>

            {show.time && /daily/i.test(show.time) && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>📅</span>
                <div>
                  <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Schedule</p>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#0f172a' }}>Every day — Monday to Sunday</p>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>📻</span>
              <div>
                <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Station</p>
                <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#0f172a' }}>Elgon Radio 95.4 FM · 101.5 FM</p>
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
   ProgramCard (with View button)
══════════════════════════════════════════════════════ */
const ProgramCard = ({ show, status, onListen, onView }) => {
  const cat = CAT_COLOR[show.category] || CAT_COLOR.daily;
  const isLive = status === 'live';
  const isNext = status === 'next';

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: 18,
        overflow: 'hidden',
        boxShadow: isLive
          ? '0 8px 32px rgba(230,0,0,0.18), 0 0 0 2px rgba(230,0,0,0.4)'
          : '0 4px 16px rgba(15,23,42,0.08)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        cursor: 'default',
        minWidth: 0,
        flex: '0 0 auto',
        width: '100%',
      }}
      className="schedule-card"
    >
      {/* Image area */}
      <div style={{ position: 'relative', height: 160, backgroundColor: '#0f172a', overflow: 'hidden', flexShrink: 0 }}>
        <img
          src={`/${show.image}`}
          alt={show.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isLive ? 1 : 0.85 }}
          onError={e => { e.target.src = '/background13.jpg'; }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15,23,42,0.85) 0%, transparent 55%)' }} />

        {/* Time pill */}
        <div style={{
          position: 'absolute', bottom: 10, left: 10,
          backgroundColor: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)',
          color: '#ffffff', fontSize: '0.78rem', fontWeight: '800',
          padding: '4px 10px', borderRadius: 20,
          border: '1px solid rgba(255,255,255,0.12)', letterSpacing: '0.3px'
        }}>
          {show.time?.replace(/\s*(Daily|Mon.*|Fri.*|Weekend.*)/i, '').trim()}
        </div>

        {/* Status badge */}
        {(isLive || isNext) && (
          <div style={{
            position: 'absolute', top: 10, right: 10,
            backgroundColor: isLive ? '#e60000' : '#f59e0b',
            color: '#ffffff', fontSize: '0.72rem', fontWeight: '900',
            padding: '4px 10px', borderRadius: 20,
            display: 'flex', alignItems: 'center', gap: 5,
            letterSpacing: '0.5px', textTransform: 'uppercase',
            boxShadow: isLive ? '0 0 12px rgba(230,0,0,0.5)' : 'none',
            animation: isLive ? 'livePulse 2s infinite' : 'none'
          }}>
            {isLive && <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#fff', display: 'inline-block' }} />}
            {isLive ? 'LIVE' : 'UP NEXT'}
          </div>
        )}

        {/* Category badge */}
        <div style={{
          position: 'absolute', top: 10, left: 10,
          backgroundColor: cat.bg, color: cat.text,
          fontSize: '0.68rem', fontWeight: '800',
          padding: '3px 9px', borderRadius: 20,
          border: `1px solid ${cat.border}`,
          backdropFilter: 'blur(8px)',
          letterSpacing: '0.5px', textTransform: 'uppercase'
        }}>
          {cat.label}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '16px 18px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: 1.3 }}>
          {show.title}
        </h3>
        <p style={{
          fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.5,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
        }}>
          {show.summary}
        </p>

        {/* Host */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 4 }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            backgroundColor: cat.bg, border: `2px solid ${cat.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.75rem', fontWeight: '800', color: cat.text, flexShrink: 0
          }}>
            {show.host ? show.host.charAt(0).toUpperCase() : '?'}
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>
            {show.host || 'Station Presenter'}
          </span>
        </div>

        {/* ── Buttons row ── */}
        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
          {/* View Details button — always shown */}
          <button
            onClick={() => onView && onView(show)}
            style={{
              flex: 1, padding: '9px 10px',
              border: `1.5px solid ${cat.border}`,
              borderRadius: 12,
              backgroundColor: cat.bg,
              color: cat.text, fontWeight: '800', fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
              transition: 'all 0.2s',
            }}
          >
            👁 View
          </button>

          {/* Listen Live (only when live) or schedule pill */}
          {isLive ? (
            <button
              onClick={() => onListen && onListen()}
              style={{
                flex: 1, padding: '9px 10px',
                background: 'linear-gradient(135deg, #e60000, #b50000)',
                border: 'none', borderRadius: 12,
                color: '#fff', fontWeight: '800', fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                boxShadow: '0 4px 14px rgba(230,0,0,0.35)',
              }}
            >
              ▶ Live
            </button>
          ) : (
            <div style={{
              flex: 1, padding: '9px 10px',
              border: '1px solid #e2e8f0', borderRadius: 12,
              color: '#94a3b8', fontSize: '0.8rem', fontWeight: '600',
              textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {isNext ? '⏰ Soon' : '📅 Sched.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   Main Component
══════════════════════════════════════════════════════ */
const ProgramScheduleTracker = ({ programmesData, onListenClick }) => {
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
    <section id="schedule" style={{ padding: '70px 20px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
      <style>{`
        @keyframes livePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(230,0,0,0.6); }
          50%       { box-shadow: 0 0 0 6px rgba(230,0,0,0); }
        }
        .schedule-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 36px rgba(15,23,42,0.14) !important;
        }
        .day-pill:hover { border-color: #e60000 !important; color: #e60000 !important; }
        .schedule-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        @media (max-width: 1100px) { .schedule-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 800px)  { .schedule-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px)  { .schedule-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div style={{ maxWidth: 1240, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
          <div>
            <span style={{ color: '#e60000', fontWeight: '800', fontSize: '0.82rem', letterSpacing: '2px', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              📻 ON AIR SCHEDULE
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '900', color: '#0f172a', margin: 0, lineHeight: 1.2 }}>
              {FULL_DAYS[selectedDay]}'s Programs
            </h2>
            <p style={{ color: '#64748b', margin: '6px 0 0', fontSize: '0.95rem' }}>
              {shows.length} program{shows.length !== 1 ? 's' : ''} scheduled
              {isToday && liveShow && (
                <span style={{ marginLeft: 10, color: '#e60000', fontWeight: '700' }}>
                  · 🔴 {liveShow.title} is LIVE now
                </span>
              )}
            </p>
          </div>
          {isToday && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              backgroundColor: '#fff', border: '1px solid #e2e8f0',
              borderRadius: 30, padding: '8px 18px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block', boxShadow: '0 0 0 3px rgba(16,185,129,0.25)', animation: 'livePulse 2s infinite' }} />
              <span style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.85rem' }}>Broadcast Active</span>
            </div>
          )}
        </div>

        {/* ── Day selector ── */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 36, overflowX: 'auto', paddingBottom: 4 }}>
          {week.map(({ dayIdx, label, date, isToday: dayIsToday }) => (
            <button
              key={dayIdx}
              className="day-pill"
              onClick={() => setSelectedDay(dayIdx)}
              style={{
                flexShrink: 0, padding: '10px 20px', borderRadius: 14,
                border: selectedDay === dayIdx ? 'none' : '1.5px solid #e2e8f0',
                backgroundColor: selectedDay === dayIdx ? '#e60000' : '#ffffff',
                color: selectedDay === dayIdx ? '#ffffff' : '#475569',
                fontWeight: '800', fontSize: '0.88rem', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                boxShadow: selectedDay === dayIdx ? '0 6px 20px rgba(230,0,0,0.35)' : '0 2px 6px rgba(0,0,0,0.04)',
                transition: 'all 0.2s ease', position: 'relative', minWidth: 62
              }}
            >
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{label.toUpperCase()}</span>
              <span style={{ fontSize: '1.15rem', fontWeight: '900', lineHeight: 1 }}>{date}</span>
              {dayIsToday && selectedDay !== dayIdx && (
                <span style={{ position: 'absolute', bottom: -4, width: 5, height: 5, borderRadius: '50%', backgroundColor: '#e60000' }} />
              )}
            </button>
          ))}
        </div>

        {/* ── Grid ── */}
        {shows.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#fff', borderRadius: 20, border: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '2rem', marginBottom: 12 }}>📅</p>
            <p style={{ color: '#64748b', fontWeight: '700', fontSize: '1.05rem' }}>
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
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 14 }}>
            Want to see the full weekly programme guide?
          </p>
          <a
            href="#programmes"
            onClick={e => { e.preventDefault(); document.getElementById('programmes')?.scrollIntoView({ behavior: 'smooth' }); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              backgroundColor: '#0f172a', color: '#ffffff',
              padding: '12px 28px', borderRadius: 30,
              fontWeight: '800', fontSize: '0.9rem',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(15,23,42,0.2)',
              transition: 'all 0.2s'
            }}
          >
            View All Programmes →
          </a>
        </div>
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
