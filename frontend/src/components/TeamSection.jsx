import React, { useState } from 'react';

const imageSrc = (member) => {
  const img = member.image || member.image_url || '';
  if (!img) return '';
  return /^https?:\/\//.test(img) ? img : `/${img}`;
};

const initials = (name = '') =>
  name.replace(/[^A-Za-z\s]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'ER';

const MemberCard = ({ member }) => {
  const [open, setOpen] = useState(false);
  const [imgOk, setImgOk] = useState(Boolean(imageSrc(member)));

  return (
    <article className="team-card">
      <div className="team-photo">
        {imgOk ? (
          <img src={imageSrc(member)} alt={member.name} loading="lazy" onError={() => setImgOk(false)} />
        ) : (
          <span className="team-initials" aria-hidden="true">{initials(member.name)}</span>
        )}
      </div>
      <div className="team-body">
        <h3 className="team-name">{member.name}</h3>
        <p className="team-role">{member.role}</p>
        {member.bio && (
          <>
            {open && <p className="team-bio">{member.bio}</p>}
            <button type="button" className="team-bio-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              {open ? 'Hide bio' : 'Read bio'}
            </button>
          </>
        )}
      </div>
    </article>
  );
};

const TeamSection = ({ teamMembers }) => {
  if (!teamMembers) return null;

  return (
    <section id="team" className="site-section fade-in-section" style={{ backgroundColor: 'var(--color-light)' }}>
      <div className="site-container">
        <div className="section-head">
          <span className="section-eyebrow">Meet the voices</span>
          <h2 className="section-title">Our Presenters &amp; Team</h2>
          <p className="section-lead">The people bringing you news, music and conversation on 95.4 FM every day.</p>
        </div>

        {teamMembers.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-gray)' }}>Team profiles are coming soon.</p>
        ) : (
          <div className="team-grid">
            {teamMembers.map((member) => <MemberCard key={member.id} member={member} />)}
          </div>
        )}
      </div>
    </section>
  );
};

export default TeamSection;
