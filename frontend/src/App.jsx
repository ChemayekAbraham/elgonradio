import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import LivePlayer from './components/LivePlayer';
import ProgramScheduleTracker from './components/ProgramScheduleTracker';
import AnnouncementSection from './components/AnnouncementSection';
import ProgrammesSection from './components/ProgrammesSection';
import TeamSection from './components/TeamSection';
import NewsSection from './components/NewsSection';
import GossipSection from './components/GossipSection';
import FeedbackSection from './components/FeedbackSection';
import PartnersCarousel from './components/PartnersCarousel';
import ContactModal from './components/ContactModal';
import RateCardModal from './components/RateCardModal';
import AboutSection from './components/AboutSection';
import Footer from './components/Footer';
import StudioPortal from './components/StudioPortal';
import StaffPortal from './components/StaffPortal';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isRateCardOpen, setIsRateCardOpen] = useState(false);

  // API Data state
  const [programmesData, setProgrammesData] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [newsArticles, setNewsArticles] = useState([]);
  const [gossipArticles, setGossipArticles] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    // Admin portal — accessible at admin.localhost:3000 or ?admin
    if (window.location.hostname.startsWith('admin.') || window.location.search.includes('admin')) {
      setActiveTab('studio');
    }
    // Staff portal — accessible at staff.localhost:3000 or ?staff
    if (window.location.hostname.startsWith('staff.') || window.location.search.includes('staff')) {
      setActiveTab('staff');
    }
    fetchAllData();
  }, []);

  const fetchAllData = () => {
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


    fetchTestimonials();
  };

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

  if (activeTab === 'studio') {
    return (
      <div className="app-container studio-standalone-container">
        <StudioPortal 
          programmesData={programmesData}
          teamMembers={teamMembers}
          newsArticles={newsArticles}
          onRefreshData={fetchAllData}
        />
      </div>
    );
  }

  // Staff portal — accessible at staff.localhost:3000 or localhost:3000?staff
  if (activeTab === 'staff') {
    return (
      <div className="staff-portal-root">
        <StaffPortal onRefreshData={fetchAllData} />
      </div>
    );
  }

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
              onRateCardClick={() => setIsRateCardOpen(true)}
              onAboutClick={() => handleNavClick('about')}
            />
            <ProgramScheduleTracker
              programmesData={programmesData}
              onListenClick={() => handleNavClick('listen')}
            />
            <AnnouncementSection />
            <ProgrammesSection programmesData={programmesData} />
            <NewsSection newsArticles={newsArticles} />
            <FeedbackSection testimonials={testimonials} onFeedbackSubmitted={fetchTestimonials} />
            <PartnersCarousel />
          </>
        )}

        {activeTab === 'about' && (
          <AboutSection 
            onRateCardClick={() => setIsRateCardOpen(true)} 
            onOpenContact={() => setIsContactOpen(true)}
          />
        )}

        {activeTab === 'listen' && (
          <LivePlayer />
        )}

        {activeTab === 'programmes' && (
          <ProgrammesSection programmesData={programmesData} />
        )}

        {activeTab === 'team' && (
          <TeamSection 
            teamMembers={teamMembers} 
          />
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

      <RateCardModal
        isOpen={isRateCardOpen}
        onClose={() => setIsRateCardOpen(false)}
        onOpenContact={() => setIsContactOpen(true)}
      />
    </div>
  );
}

export default App;
