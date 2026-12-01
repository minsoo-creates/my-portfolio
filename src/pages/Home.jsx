import { HeroSection } from "../components/HeroSection";
import { SkillsSection } from "../components/CodingSkillsSection";
import { WorkExperienceSection } from "../components/WorkExperienceSection";
import { ProjectsSection } from "../components/ProjectsSection";
import { InstagramSection } from "../components/InstagramSection";
import { ContactSection } from "../components/ContactSection";
import { useLocale } from "../lib/locale";

const educationGpa = "3.72 / 4.00";
const sections = ["education", "experience", "projects", "skills", "instagram", "contact"];

export const Home = () => {
  const { copy } = useLocale();

  return (
    <>
      <HeroSection />
      <nav className="section-nav" aria-label={copy.nav.sections}>
        {sections.map((section) => (
          <a key={section} href={`#${section}`}>{copy.nav[section]}</a>
        ))}
      </nav>
      <div className="profile-layout">
        <div className="profile-primary">
          <section id="education" className="panel education-panel" aria-labelledby="education-title">
            <h2 id="education-title" className="panel-title">{copy.education.heading}</h2>
            <div className="education-summary">
              <div>
                <p className="education-school">{copy.education.school}</p>
                <p className="quiet">{copy.education.degree}</p>
              </div>
              <div className="education-results">
                <p><strong>{copy.education.gpa}</strong> {educationGpa}</p>
                <p className="quiet">{copy.education.attendance}</p>
              </div>
            </div>
            <p className="quiet education-leave">{copy.education.militaryLeave}</p>
          </section>
          <WorkExperienceSection />
        </div>
        <InstagramSection />
      </div>
      <ProjectsSection />
      <SkillsSection />
      <ContactSection />
    </>
  );
};
