import React, { useState, useRef, useEffect, useCallback } from 'react';

const LivePlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  // ── Stream status state ──────────────────────────────────────
  const [streamStatus, setStreamStatus] = useState({
    isLive:    false,
    status:    'OFFLINE',
    listeners: 0,
    streamUrl: 'http://localhost:8000/elgon-radio',
  });
  const [nowPlaying, setNowPlaying] = useState({
    artist: 'Elgon Radio',
    title:  '95.4 FM — We Inform To Inspire',
  });
  const [statusLoading, setStatusLoading] = useState(true);

  // ── Fetch live status from backend (which queries Icecast) ───
  const fetchStreamStatus = useCallback(async () => {
    try {
      const [statusRes, npRes] = await Promise.all([
        fetch('/api/stream/status'),
        fetch('/api/stream/now-playing'),
      ]);
      const status = await statusRes.json();
      const np     = await npRes.json();

      setStreamStatus(status);
      setNowPlaying({ artist: np.artist, title: np.title });

      // Update audio src if URL changed
      if (audioRef.current && status.streamUrl) {
        const currentSrc = audioRef.current.querySelector?.('source')?.src || '';
        if (!currentSrc.includes(status.streamUrl)) {
          audioRef.current.load();
        }
      }
    } catch {
      /* Icecast not up yet — keep showing OFFLINE */
    } finally {
      setStatusLoading(false);
    }
  }, []);

  // Poll every 30 seconds
  useEffect(() => {
    fetchStreamStatus();
    const interval = setInterval(fetchStreamStatus, 30000);
    return () => clearInterval(interval);
  }, [fetchStreamStatus]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.load();
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.error('Playback error:', err));
    }
  };

  const { isLive, listeners, streamUrl } = streamStatus;

  return (
    <div id="listen-section" style={{
      backgroundColor: 'var(--color-dark)',
      color: 'var(--color-light)',
      padding: '60px 20px',
      textAlign: 'center',
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <style>{`
        @keyframes pulseBeacon {
          0%, 100% { box-shadow: 0 0 0 0 rgba(230,0,0,0.7); }
          50% { box-shadow: 0 0 0 10px rgba(230,0,0,0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes eqBar1 { 0%,100%{height:8px} 50%{height:28px} }
        @keyframes eqBar2 { 0%,100%{height:16px} 50%{height:6px} }
        @keyframes eqBar3 { 0%,100%{height:20px} 50%{height:36px} }
        @keyframes eqBar4 { 0%,100%{height:12px} 50%{height:24px} }
        @keyframes eqBar5 { 0%,100%{height:24px} 50%{height:10px} }
        .eq-bar { width: 5px; border-radius: 3px; background: var(--color-red); }
        .eq-bar:nth-child(1){animation:eqBar1 0.9s ease-in-out infinite}
        .eq-bar:nth-child(2){animation:eqBar2 0.7s ease-in-out infinite}
        .eq-bar:nth-child(3){animation:eqBar3 0.8s ease-in-out infinite}
        .eq-bar:nth-child(4){animation:eqBar4 1.0s ease-in-out infinite}
        .eq-bar:nth-child(5){animation:eqBar5 0.6s ease-in-out infinite}
      `}</style>

      <h2 style={{ fontSize: '2.4rem', fontWeight: '800', marginBottom: '10px', color: 'var(--color-light)' }}>
        LISTEN LIVE
      </h2>
      <p style={{ color: 'var(--color-gray)', marginBottom: '30px', fontSize: '1.1rem' }}>
        Broadcasting Crystal Clear Sound across the Elgon Region on 95.4 &amp; 101.5 FM
      </p>

      {(
        <div className="motion-card fade-in-section" style={{
          backgroundColor: 'var(--color-light)',
          color: 'var(--color-dark)',
          borderRadius: 'var(--radius-lg)',
          padding: '40px 30px',
          maxWidth: '480px',
          width: '100%',
          boxShadow: '0 15px 30px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '18px'
        }}>

          {/* ── Live / Offline status badge ── */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center'
          }}>
            <div style={{
              backgroundColor: isLive ? 'var(--color-red)' : '#475569',
              color: '#fff',
              padding: '6px 20px',
              borderRadius: '20px',
              fontSize: '0.88rem',
              fontWeight: '900',
              letterSpacing: '2px',
              display: 'flex', alignItems: 'center', gap: 7,
              animation: isLive && isPlaying ? 'pulseBeacon 2s infinite' : 'none',
              boxShadow: isLive ? '0 0 12px rgba(230,0,0,0.5)' : 'none',
            }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                backgroundColor: isLive ? '#fff' : '#94a3b8',
                display: 'inline-block',
              }} />
              {statusLoading ? 'CHECKING…' : isLive ? '● ON AIR NOW' : '● OFFLINE'}
            </div>

            {isLive && (
              <div style={{
                backgroundColor: 'rgba(230,0,0,0.08)',
                border: '1px solid rgba(230,0,0,0.2)',
                color: '#e60000',
                padding: '5px 14px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: '700',
              }}>
                👥 {listeners.toLocaleString()} listener{listeners !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* ── Now Playing info ── */}
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-dark)', margin: '0 0 4px' }}>
              {nowPlaying.title}
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0, fontWeight: '600' }}>
              {nowPlaying.artist}
              {isLive && <span style={{ color: '#e60000', marginLeft: 8 }}>• LIVE</span>}
            </p>
          </div>

          {/* ── Album art / station logo ── */}
          <div className="motion-img-container" style={{
            width: '150px', height: '150px', borderRadius: '50%', overflow: 'hidden',
            boxShadow: isLive && isPlaying
              ? '0 0 0 4px var(--color-red), 0 8px 24px rgba(230,0,0,0.3)'
              : '0 8px 20px rgba(0,0,0,0.15)',
            border: `4px solid ${isLive ? 'var(--color-red)' : '#e2e8f0'}`,
            transition: 'all 0.4s ease',
          }}>
            <img
              src="/elgon-radio-logo.png"
              alt="Elgon Radio"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.src = '/background10.jpg'; }}
            />
          </div>

          {/* ── Equalizer bars (when playing) ── */}
          {isPlaying && (
            <div style={{ display: 'flex', gap: '5px', height: '36px', alignItems: 'flex-end' }}>
              {[1,2,3,4,5].map(i => <div key={i} className="eq-bar" />)}
            </div>
          )}

          {/* ── Play / Pause button ── */}
          <button
            onClick={togglePlay}
            disabled={!isLive && false /* allow trying even when offline */}
            className="motion-button"
            style={{
              backgroundColor: isPlaying ? '#1e293b' : 'var(--color-red)',
              color: '#fff',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 44px',
              fontSize: '1.05rem',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: isPlaying ? '0 4px 12px rgba(0,0,0,0.2)' : '0 6px 20px rgba(230,0,0,0.4)',
              transition: 'var(--transition)',
              width: '100%',
              justifyContent: 'center',
            }}
          >
            <span>{isPlaying ? '■ Stop Listening' : '▶ Play Radio Stream'}</span>
          </button>

          {/* Offline note */}
          {!isLive && !statusLoading && (
            <p style={{
              fontSize: '0.8rem', color: '#94a3b8', margin: 0,
              backgroundColor: '#f8fafc', padding: '10px 16px',
              borderRadius: 10, border: '1px solid #e2e8f0',
            }}>
              📡 Stream is offline. We broadcast 24/7 — check back soon or tune in on FM 95.4
            </p>
          )}

          {/* Hidden audio element */}
          <audio ref={audioRef} preload="none" style={{ display: 'none' }}>
            <source src={streamUrl} type="audio/mpeg" />
            Your browser does not support audio playback.
          </audio>

          {/* Stream quality info */}
          {isLive && (
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>
              128 kbps MP3 · 44.1 kHz · Stereo
            </p>
          )}
        </div>

      )}
    </div>
  );
};

export default LivePlayer;
