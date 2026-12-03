import React from 'react';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'listen', label: 'Listen Live' },
  { id: 'news', label: 'News' },
  { id: 'programmes', label: 'Programmes' },
  { id: 'team', label: 'Presenters' },
  { id: 'about', label: 'About Us' },
  { id: 'feedback', label: 'Feedback' },
];

const Icon = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const PinIcon = () => <Icon d={<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>} />;
const PhoneIcon = () => <Icon d={<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />} />;
const MailIcon = () => <Icon d={<><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>} />;
const RadioIcon = () => <Icon d={<><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" /><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" /><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" /><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" /></>} />;

const Footer = ({ onNavClick }) => (
  <footer className="site-footer">
    <div className="site-container">
      <div className="site-footer-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="/elgon-radio-logo.png" alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-red)' }} />
            <div>
              <div style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.4px', lineHeight: 1 }}>
                ELGON <span style={{ color: 'var(--color-red)' }}>RADIO</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4, fontWeight: 600 }}>95.4 FM · We Inform To Inspire</div>
            </div>
          </div>
          <p className="site-footer-about">
            A licensed independent commercial radio station (UCC Reg No. 125005, est. 2009) serving 14 districts of eastern
            Uganda with balanced news, 70% Kupsabiny programming and quality entertainment.
          </p>
        </div>

        <nav aria-label="Footer">
          <h3>Explore</h3>
          <ul className="site-footer-links">
            {LINKS.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => onNavClick(l.id)}>{l.label}</button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3>Contact</h3>
          <ul className="site-footer-contact">
            <li><PinIcon /><span>Masha Road, Senior Quarters, Kapchorwa Municipality<small>P.O. Box 11, Kapchorwa</small></span></li>
            <li>
              <PhoneIcon />
              <span>
                <a href="tel:+256776042121">+256 776 042 121</a> · <a href="tel:+256701371616">+256 701 371 616</a>
                <small>Station Manager — Mr. Barashaki Roger</small>
              </span>
            </li>
            <li>
              <PhoneIcon />
              <span><a href="tel:+256776425664">+256 776 425 664</a><small>Director — Mr. Pkweshek Victor</small></span>
            </li>
            <li><MailIcon /><span><a href="mailto:elgonradio@gmail.com">elgonradio@gmail.com</a></span></li>
            <li><RadioIcon /><span>95.4 FM (Elgon FM)</span></li>
          </ul>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} Elgon Radio 95.4 FM Kapchorwa. All rights reserved.</span>
        <span>Design &amp; development by <strong>DJ Shirley Beats</strong></span>
      </div>
    </div>
  </footer>
);

export default Footer;
