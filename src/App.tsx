import { useCallback, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CertificationsSection } from './components/CertificationsSection';
import { ContactSection } from './components/ContactSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { HeroSection, shouldSkipHeroIntro } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';

export function App() {
  const [navVisible, setNavVisible] = useState(() => shouldSkipHeroIntro());

  const handleRevealNavbar = useCallback(() => {
    setNavVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#071D16] text-[#D6F7E8] overflow-x-hidden">
      <Navbar visible={navVisible} />
      <main>
        <HeroSection onRevealNavbar={handleRevealNavbar} />
        <AboutSection />
        <SkillsSection />
        <ExperienceSection />
        <ProjectsSection />
        <CertificationsSection />
        <EducationSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
