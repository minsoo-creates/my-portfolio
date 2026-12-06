import { Link } from "react-router-dom";
import { SkillsSection } from "../components/CodingSkillsSection";
import { ContactSection } from "../components/ContactSection";
import { DaysAliveSection } from "../components/DaysAliveSection";
import { HeroSection } from "../components/HeroSection";
import { InstagramSection } from "../components/InstagramSection";
import { MusicSection } from "../components/MusicSection";
import { PhotographySection } from "../components/PhotographySection";
import { ProjectCard } from "../components/ProjectCard";
import { TokenActivitySection } from "../components/TokenActivitySection";
import { WorkExperienceSection } from "../components/WorkExperienceSection";
import { useLocale } from "../lib/locale";

const educationGpa = "3.72/4.00";

export const Home = () => {
  const { copy } = useLocale();

  return (
    <div className="home-overview">
      <HeroSection />
      <DaysAliveSection />
      <Link
        to="/coursework"
        id="education"
        className="panel education-panel"
        aria-labelledby="education-title"
        aria-describedby="education-summary"
      >
        <div className="panel-heading">
          <h2 id="education-title" className="panel-title">{copy.education.heading}</h2>
          <img className="education-logo" src="/images/umd logo.svg" alt="" width="32" height="32" />
        </div>
        <div id="education-summary" className="education-summary">
          <div>
            <p className="education-school">{copy.education.school}</p>
            <p className="quiet education-attendance">{copy.education.attendance}</p>
            <p className="quiet">{copy.education.degree}</p>
          </div>
          <div className="education-results">
            <p className="education-gpa"><span className="quiet">{copy.education.gpa}</span> <strong>{educationGpa}</strong></p>
          </div>
        </div>
      </Link>
      <PhotographySection />
      <WorkExperienceSection />
      <InstagramSection />
      <ProjectCard projectId="ghostdiedie" />
      <SkillsSection />
      <ContactSection />
      <MusicSection />
      <TokenActivitySection />
    </div>
  );
};
