import Nav from '@/components/site/Nav';
import Hero from '@/components/site/Hero';
import Stats from '@/components/site/Stats';
import Activity from '@/components/site/Activity';
import About from '@/components/site/About';
import Roles from '@/components/site/Roles';
import Work from '@/components/site/Work';
import Capabilities from '@/components/site/Capabilities';
import Bands from '@/components/site/Bands';
import Toolkit from '@/components/site/Toolkit';
import Services from '@/components/site/Services';
import Cases from '@/components/site/Cases';
import Projects from '@/components/site/Projects';
import ZenithSection from '@/components/site/ZenithSection';
import Proof from '@/components/site/Proof';
import Recommendations from '@/components/site/Recommendations';
import Notes from '@/components/site/Notes';
import Contact from '@/components/site/Contact';
import SiteFX from '@/components/site/SiteFX';

/**
 * Home page. Every section is a server component (static HTML, no JS of its own); SiteFX loads each
 * section's small behaviour module only when it nears the viewport. React-heavy pieces (covers, readers,
 * Zenith chat) mount through their own lazy wrappers inside Cases, Notes, Proof and ZenithSection.
 */
export default function Home() {
  return (
    <>
      <div className="progress" id="progress" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Activity />
        <About />
        <Roles />
        <Work />
        <Capabilities />
        <Bands />
        <Toolkit />
        <Services />
        <Cases />
        <Projects />
        <ZenithSection />
        <Proof />
        <Recommendations />
        <Notes />
        <Contact />
      </main>
      <SiteFX />
    </>
  );
}
