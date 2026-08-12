import React, { useState } from 'react';

const ContactModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    subject: 'Advertising Booking Inquiry', 
    message: '' 
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          targetEmail: 'elgonradio@gmail.com'
        })
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg({ 
          type: 'success', 
          text: '✓ Message sent! Your request has been routed to elgonradio@gmail.com and station management.' 
        });
        setFormData({ name: '', email: '', phone: '', subject: 'Advertising Booking Inquiry', message: '' });
        setTimeout(() => {
          onClose();
          setStatusMsg(null);
        }, 2500);
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Submission failed.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Server connection error.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating envelope icon trigger button */}
      <button
        onClick={isOpen ? onClose : () => isOpen || onClose(true)}
        aria-label="Open contact form"
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '24px',
          backgroundColor: 'var(--color-red)',
          color: 'var(--color-light)',
          width: '54px',
          height: '54px',
          borderRadius: '50%',
          border: 'none',
          fontSize: '1.5rem',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          cursor: 'pointer',
          boxShadow: '0 6px 16px rgba(230,0,0,0.4)',
          zIndex: 1050,
          transition: 'var(--transition)'
        }}
      >
        ✉
      </button>

      {/* Contact Modal Window */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2100,
          padding: '20px'
        }}>
          <div className="fade-in-section" style={{
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            padding: '32px',
            maxWidth: '520px',
            width: '100%',
            position: 'relative',
            boxShadow: 'var(--shadow-lg)',
            maxHeight: '90vh',
            overflowY: 'auto',
            borderTop: '5px solid var(--color-red)'
          }}>
            <button
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                backgroundColor: '#f1f5f9',
                border: 'none',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                fontSize: '1.1rem',
                cursor: 'pointer',
                color: 'var(--color-gray)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <img 
                src="/elgon-radio-logo.jpg" 
                alt="Elgon Radio Logo" 
                style={{ width: '42px', height: '42px', borderRadius: '50%', border: '2px solid var(--color-red)' }} 
              />
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-dark)', margin: 0 }}>
                  Contact Elgon Radio
                </h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-red)', fontWeight: '700' }}>
                  Target Inbox: elgonradio@gmail.com
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--color-gray)', marginBottom: '20px' }}>
              Send an inquiry or message directly to Station Manager Mr. Barashaki Roger & team.
            </p>

            {statusMsg && (
              <div style={{
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '18px',
                fontSize: '0.9rem',
                fontWeight: '700',
                backgroundColor: statusMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#166534' : '#991b1b',
                borderLeft: `4px solid ${statusMsg.type === 'success' ? '#10b981' : '#ef4444'}`
              }}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., John Cheptegei"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                    Phone Contact
                  </label>
                  <input
                    type="tel"
                    placeholder="+256 700 000 000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                  Inquiry Subject *
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  style={inputStyle}
                >
                  <option value="Advertising Booking Inquiry">📢 Advertising & Spot Messages Booking</option>
                  <option value="Talk Show Airtime Inquiry">🎙️ Radio Talk Show Package Booking</option>
                  <option value="News Bulletin Sponsorship">📰 News Bulletin / Headlines Sponsorship</option>
                  <option value="General Inquiry">✉️ General Station Inquiry</option>
                  <option value="News Tip">📰 News Tip / Community Report</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Write your message here..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  backgroundColor: 'var(--color-red)',
                  color: 'var(--color-light)',
                  border: 'none',
                  borderRadius: '25px',
                  padding: '14px',
                  fontWeight: '800',
                  fontSize: '0.98rem',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  marginTop: '8px',
                  boxShadow: '0 4px 14px rgba(230,0,0,0.3)',
                  transition: 'var(--transition)'
                }}
              >
                {submitting ? 'Routing Message to elgonradio@gmail.com...' : '✉️ Send Message to Station →'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1.5px solid #cbd5e1',
  fontSize: '0.92rem',
  backgroundColor: '#f8fafc',
  outline: 'none',
  boxSizing: 'border-box'
};

export default ContactModal;
