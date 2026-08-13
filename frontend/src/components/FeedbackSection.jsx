import React, { useState, useEffect } from 'react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const FeedbackSection = ({ testimonials, onFeedbackSubmitted }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const testimonialCardRef = useScrollAnimation('animate__backInLeft');

  useEffect(() => {
    if (!testimonials || testimonials.length === 0) return;
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [testimonials]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg({ type: 'success', text: data.message });
        setFormData({ name: '', email: '', message: '' });
        if (onFeedbackSubmitted) onFeedbackSubmitted();
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to submit.' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Error connecting to server.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="feedback" style={{
      padding: '60px 20px',
      backgroundColor: 'var(--bg-light)',
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div style={{ maxWidth: '1100px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span style={{ color: 'var(--color-red)', fontWeight: '600', fontSize: '0.9rem', letterSpacing: '1px', textTransform: 'uppercase' }}>
            💬 LISTENER VOICE
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--color-dark)', margin: '8px 0' }}>
            We Value Your Feedback
          </h2>
          <p style={{ color: 'var(--color-gray)', fontSize: '1.1rem', fontWeight: '400' }}>
            Connecting with our community across Kapchorwa and the entire Elgon region.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '30px',
          alignItems: 'start'
        }}>
          {/* Feedback Form */}
          <div style={{
            backgroundColor: 'var(--color-light)',
            borderRadius: 'var(--radius-md)',
            padding: '30px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '600', color: 'var(--color-dark)', marginBottom: '20px' }}>
              Share Your Thoughts
            </h3>

            {statusMsg && (
              <div style={{
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '0.9rem',
                fontWeight: '500',
                backgroundColor: statusMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#166534' : '#991b1b'
              }}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--color-dark)', display: 'block', marginBottom: '6px' }}>
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mary Chebet"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.95rem',
                    fontWeight: '400',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--color-dark)', display: 'block', marginBottom: '6px' }}>
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.95rem',
                    fontWeight: '400',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--color-dark)', display: 'block', marginBottom: '6px' }}>
                  Your Message / Feedback
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us what you love about Elgon Radio..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.95rem',
                    fontWeight: '400',
                    outline: 'none',
                    resize: 'vertical'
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
                  borderRadius: '30px',
                  padding: '14px',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 12px rgba(230,0,0,0.3)',
                  transition: 'var(--transition)'
                }}
              >
                {submitting ? 'Submitting...' : '💬 Submit Feedback'}
              </button>
            </form>
          </div>

          {/* Testimonial Carousel */}
          <div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '600', color: 'var(--color-dark)', marginBottom: '20px' }}>
              What Our Listeners Say
            </h3>

            {testimonials && testimonials.length > 0 && (
              <div
                ref={testimonialCardRef}
                className="motion-card"
                style={{
                backgroundColor: 'var(--color-light)',
                borderRadius: 'var(--radius-md)',
                padding: '30px',
                boxShadow: 'var(--shadow-sm)',
                borderLeft: '5px solid var(--color-red)',
                minHeight: '260px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <p style={{ fontSize: '1.05rem', fontStyle: 'italic', color: 'var(--color-dark)', lineHeight: '1.6', fontWeight: '400' }}>
                  "{testimonials[carouselIndex].quote}"
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '20px' }}>
                  <img
                    src={`/${testimonials[carouselIndex].photo}`}
                    alt={testimonials[carouselIndex].name}
                    style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
                    onError={(e) => { e.target.src = '/1739961603277.jpg'; }}
                  />
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: '600', color: 'var(--color-red)', margin: 0 }}>
                      {testimonials[carouselIndex].name}
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--color-gray)', margin: 0, fontWeight: '400' }}>
                      {testimonials[carouselIndex].role}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeedbackSection;
