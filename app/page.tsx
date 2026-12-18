import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Skills from '@/components/Skills';
import Projects from '@/components/Projects';
import Certificates from '@/components/Certificates';
import Achievements from '@/components/Achievements';
import Experience from '@/components/Experience';
import Gallery from '@/components/Gallery';
import Education from '@/components/Education';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import PortfolioExtras from '@/components/PortfolioExtras';
import PublicContentSync from '@/components/PublicContentSync';
import ResumeTabs from '@/components/ResumeTabs';
import { publicPortfolio } from '@/lib/public-data';
import { getDbData } from '@/lib/db';

export const revalidate = 0; // Dynamic rendering for real-time admin update reflection

export default function Home() {
  const data = getDbData();

  const publicData = publicPortfolio(data);

  return (
    <main id="main-content" className="min-h-screen bg-dark-bg text-gray-100 selection:bg-brand-500 selection:text-white">
      <PublicContentSync />
      <Navbar name={publicData.about.name} />
      <Hero about={publicData.about} socials={publicData.socials} />
      <About about={publicData.about} />
      <PortfolioExtras data={publicData} />
      <Skills skills={publicData.skills} />
      <Projects projects={publicData.projects} />
      <Certificates certificates={publicData.certificates} />
      <Achievements achievements={publicData.achievements} />
      <ResumeTabs data={publicData} />
      <Gallery gallery={publicData.gallery} />

      <Contact socials={publicData.socials} />
      <Footer name={publicData.about.name} title={publicData.about.title} />
    </main>
  );
}
