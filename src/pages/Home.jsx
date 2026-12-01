import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import { SkillsSection } from "../components/CodingSkillsSection";
import { ContactSection } from "../components/ContactSection";
import { HeroSection } from "../components/HeroSection";
import { InstagramSection } from "../components/InstagramSection";
import { ProjectsSection } from "../components/ProjectsSection";
import { WorkExperienceSection } from "../components/WorkExperienceSection";
import { useLocale } from "../lib/locale";

const educationGpa = "3.72 / 4.00";

export const Home = () => {
  const { copy } = useLocale();

  return (
    <div className="home-overview">
      <HeroSection />
      <section id="education" className="panel education-panel" aria-labelledby="education-title">
        <div className="panel-heading">
          <h2 id="education-title" className="panel-title">{copy.education.heading}</h2>
          <GraduationCap className="widget-icon" aria-hidden="true" />
        </div>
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
        <Link to="/coursework" className="site-button site-button-outline education-link">
          {copy.education.coursework}
        </Link>
      </section>
      <InstagramSection />
      <WorkExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <ContactSection />
    </div>
  );
};
