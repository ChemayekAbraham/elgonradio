import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import LivePlayer from './components/LivePlayer';
import AnnouncementSection from './components/AnnouncementSection';
import ProgrammesSection from './components/ProgrammesSection';
import TeamSection from './components/TeamSection';
import NewsSection from './components/NewsSection';
import GossipSection from './components/GossipSection';
import FeedbackSection from './components/FeedbackSection';
import PartnersCarousel from './components/PartnersCarousel';
import ContactModal from './components/ContactModal';
import Footer from './components/Footer';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isContactOpen, setIsContactOpen] = useState(false);

  // API Data state
  const [programmesData, setProgrammesData] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [newsArticles, setNewsArticles] = useState([]);
  const [gossipArticles, setGossipArticles] = useState([]);
  const [mixes, setMixes] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    fetch('/api/programmes')
      .then((res) => res.json())
      .then((data) => setProgrammesData(data))
      .catch((err) => console.error("Error fetching programmes:", err));

    fetch('/api/team')
      .then((res) => res.json())
      .then((data) => setTeamMembers(data))
      .catch((err) => console.error("Error fetching team:", err));

    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => setNewsArticles(data))
      .catch((err) => console.error("Error fetching news:", err));

    fetch('/api/gossip')
      .then((res) => res.json())
      .then((data) => setGossipArticles(data))
      .catch((err) => console.error("Error fetching gossip:", err));

    fetch('/api/mixes')
      .then((res) => res.json())
      .then((data) => setMixes(data))
      .catch((err) => console.error("Error fetching mixes:", err));

    fetchTestimonials();
  }, []);

  const fetchTestimonials = () => {
    fetch('/api/testimonials')
      .then((res) => res.json())
      .then((data) => setTestimonials(data))
      .catch((err) => console.error("Error fetching testimonials:", err));
  };

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOpenContact={() => setIsContactOpen(true)}
      />

      <main>
        {activeTab === 'home' && (
          <>
            <HeroBanner 
              onListenClick={() => handleNavClick('listen')}
              onAboutClick={() => {
                const el = document.getElementById('announcement-anchor');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />
            <div id="announcement-anchor">
              <AnnouncementSection />
            </div>
            <ProgrammesSection programmesData={programmesData} />
            <NewsSection newsArticles={newsArticles} />
            <FeedbackSection testimonials={testimonials} onFeedbackSubmitted={fetchTestimonials} />
            <PartnersCarousel />
          </>
        )}

        {activeTab === 'listen' && (
          <LivePlayer mixes={mixes} />
        )}

        {activeTab === 'programmes' && (
          <ProgrammesSection programmesData={programmesData} />
        )}

        {activeTab === 'team' && (
          <TeamSection teamMembers={teamMembers} />
        )}

        {activeTab === 'news' && (
          <NewsSection newsArticles={newsArticles} />
        )}

        {activeTab === 'feedback' && (
          <FeedbackSection testimonials={testimonials} onFeedbackSubmitted={fetchTestimonials} />
        )}

        {activeTab === 'gossip' && (
          <GossipSection gossipArticles={gossipArticles} />
        )}
      </main>

      <Footer onNavClick={handleNavClick} />

      <ContactModal 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
      />
    </div>
  );
}

export default App;
