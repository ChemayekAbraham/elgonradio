import React, { useState } from 'react';

const ContactModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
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
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg({ type: 'success', text: data.message });
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => {
          onClose();
          setStatusMsg(null);
        }, 2000);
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
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1100,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'var(--color-light)',
            borderRadius: 'var(--radius-md)',
            padding: '30px',
            maxWidth: '440px',
            width: '100%',
            position: 'relative',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <button
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                backgroundColor: 'transparent',
                border: 'none',
                fontSize: '1.5rem',
                cursor: 'pointer',
                color: 'var(--color-gray)'
              }}
            >
              ✕
            </button>

            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--color-red)', margin: '0 0 16px' }}>
              Contact Elgon Radio
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-gray)', marginBottom: '20px' }}>
              Send a direct message to our studio team in Kapchorwa.
            </p>

            {statusMsg && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '0.88rem',
                fontWeight: '600',
                backgroundColor: statusMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#166534' : '#991b1b'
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
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-dark)', display: 'block', marginBottom: '4px' }}>
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Your message here..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.95rem'
                  }}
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
                  padding: '12px',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  marginTop: '8px',
                  boxShadow: '0 4px 12px rgba(230,0,0,0.3)'
                }}
              >
                {submitting ? 'Sending...' : 'Send Message →'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ContactModal;
