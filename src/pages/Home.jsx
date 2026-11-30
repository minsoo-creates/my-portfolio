import { Navbar } from "../components/Navbar";
import { HeroSection } from "../components/HeroSection";
import { SkillsSection } from "../components/CodingSkillsSection";
import { WorkExperienceSection } from "../components/WorkExperienceSection";
import { ProjectsSection } from "../components/ProjectsSection";
import { InstagramSection } from "../components/InstagramSection";
import { ContactSection } from "../components/ContactSection";
import { Footer } from "../components/Footer";

export const Home = () => (
  <>
    <a className="skip-link" href="#hero">Skip to content</a>
    <Navbar />
    <main className="portfolio-shell">
      <HeroSection />
      <div className="profile-layout">
        <WorkExperienceSection />
        <aside className="profile-sidebar" aria-label="More about Minsoo">
          <InstagramSection />
          <section className="panel education-panel" aria-labelledby="education-title">
            <h2 id="education-title" className="panel-title">Education</h2>
            <p className="education-school">University of Maryland</p>
            <p>B.S. in Computer Science</p>
            <p className="quiet">Expected May 2027</p>
          </section>
        </aside>
      </div>
      <ProjectsSection />
      <SkillsSection />
      <ContactSection />
    </main>
    <Footer />
  </>
);
