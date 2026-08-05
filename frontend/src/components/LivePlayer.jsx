import React, { useState, useRef, useEffect } from 'react';

const LivePlayer = ({ mixes }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState('live'); // 'live' or 'mixes'
  const [selectedDj, setSelectedDj] = useState(null);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Playback error:", err));
    }
  };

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
      <h2 style={{ fontSize: '2.4rem', fontWeight: '800', marginBottom: '10px', color: 'var(--color-light)' }}>
        LISTEN LIVE & DJ MIXES
      </h2>
      <p style={{ color: 'var(--color-gray)', marginBottom: '30px', fontSize: '1.1rem' }}>
        Broadcasting Crystal Clear Sound across the Elgon Region on 95.4 & 101.5 FM
      </p>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '35px',
        backgroundColor: 'var(--color-dark-surface)',
        padding: '6px',
        borderRadius: '30px'
      }}>
        <button
          onClick={() => setActiveTab('live')}
          style={{
            padding: '10px 24px',
            border: 'none',
            borderRadius: '25px',
            fontSize: '1rem',
            fontWeight: '700',
            cursor: 'pointer',
            backgroundColor: activeTab === 'live' ? 'var(--color-red)' : 'transparent',
            color: 'var(--color-light)',
            transition: 'var(--transition)'
          }}
        >
          Listen Live Stream
        </button>
        <button
          onClick={() => setActiveTab('mixes')}
          style={{
            padding: '10px 24px',
            border: 'none',
            borderRadius: '25px',
            fontSize: '1rem',
            fontWeight: '700',
            cursor: 'pointer',
            backgroundColor: activeTab === 'mixes' ? 'var(--color-red)' : 'transparent',
            color: 'var(--color-light)',
            transition: 'var(--transition)'
          }}
        >
          DJ Mixes & Downloads
        </button>
      </div>

      {/* Content based on tab */}
      {activeTab === 'live' ? (
        <div className="motion-card fade-in-section" style={{
          backgroundColor: 'var(--color-light)',
          color: 'var(--color-dark)',
          borderRadius: 'var(--radius-lg)',
          padding: '40px 30px',
          maxWidth: '460px',
          width: '100%',
          boxShadow: '0 15px 30px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          {/* ON AIR BADGE */}
          <div style={{
            backgroundColor: 'var(--color-red)',
            color: 'var(--color-light)',
            padding: '6px 20px',
            borderRadius: '20px',
            fontSize: '0.9rem',
            fontWeight: '800',
            letterSpacing: '2px',
            boxShadow: isPlaying ? '0 0 15px rgba(230,0,0,0.8)' : 'none',
            animation: isPlaying ? 'pulseBeacon 2s infinite' : 'none'
          }}>
            ● ON AIR NOW
          </div>

          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-dark)', margin: '0 0 6px' }}>
              The Elgon Zone Mux
            </h3>
            <p style={{ color: 'var(--color-gray)', fontSize: '0.95rem', margin: 0 }}>
              Hosted by DJ Erico | 2:00 PM - 6:00 PM
            </p>
          </div>

          <div className="motion-img-container" style={{
            width: '160px',
            height: '160px',
            borderRadius: '50%',
            overflow: 'hidden',
            boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
            border: '4px solid var(--color-red)'
          }}>
            <img 
              src="/dj-erico.jpg" 
              alt="DJ Erico" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.src = '/background10.jpg'; }}
            />
          </div>

          {/* Equalizer Visualizer */}
          {isPlaying && (
            <div style={{ display: 'flex', gap: '6px', height: '36px', alignItems: 'flex-end', margin: '10px 0' }}>
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
            </div>
          )}

          {/* Play / Stop Button */}
          <button
            onClick={togglePlay}
            className="motion-button"
            style={{
              backgroundColor: isPlaying ? 'var(--color-dark)' : 'var(--color-red)',
              color: 'var(--color-light)',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 40px',
              fontSize: '1.1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 6px 15px rgba(0,0,0,0.2)',
              transition: 'var(--transition)'
            }}
          >
            <span>{isPlaying ? '■ Pause Stream' : '▶ Play Radio Stream'}</span>
          </button>

          <audio ref={audioRef} preload="none">
            <source src="http://stream.elgonradio.ug:8000/stream" type="audio/mpeg" />
            Your browser does not support audio playback.
          </audio>
        </div>
      ) : (
        <div style={{ maxWidth: '900px', width: '100%' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            {mixes && mixes.map((djGroup) => (
              <div
                key={djGroup.id}
                onClick={() => setSelectedDj(selectedDj === djGroup.id ? null : djGroup.id)}
                style={{
                  backgroundColor: 'var(--color-dark-surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: '20px',
                  cursor: 'pointer',
                  border: selectedDj === djGroup.id ? '2px solid var(--color-red)' : '2px solid transparent',
                  transition: 'var(--transition)',
                  textAlign: 'center'
                }}
              >
                <img
                  src={`/${djGroup.image}`}
                  alt={djGroup.dj}
                  style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', marginBottom: '12px' }}
                  onError={(e) => { e.target.src = '/background10.jpg'; }}
                />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0 0 6px', color: 'var(--color-light)' }}>
                  {djGroup.dj}
                </h3>
                <p style={{ color: 'var(--color-gray)', fontSize: '0.9rem', margin: 0 }}>
                  {djGroup.mixes.length} Available Mixes ▼
                </p>

                {selectedDj === djGroup.id && (
                  <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
                    {djGroup.mixes.map((mix) => (
                      <div 
                        key={mix.id}
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '10px 14px',
                          marginBottom: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#e2e8f0' }}>
                          🎵 {mix.title}
                        </span>
                        <a 
                          href="#"
                          onClick={(e) => { e.preventDefault(); alert(`Downloading ${mix.title}...`); }}
                          style={{
                            color: 'var(--color-red)',
                            fontWeight: '700',
                            fontSize: '0.85rem',
                            textDecoration: 'none',
                            backgroundColor: 'rgba(230,0,0,0.15)',
                            padding: '4px 10px',
                            borderRadius: '12px'
                          }}
                        >
                          Download
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LivePlayer;
