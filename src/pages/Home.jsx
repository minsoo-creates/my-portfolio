import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { SkillsSection } from "../components/CodingSkillsSection";
import { ContactSection } from "../components/ContactSection";
import { DaysAliveSection } from "../components/DaysAliveSection";
import { HeroSection } from "../components/HeroSection";
import { InstagramSection } from "../components/InstagramSection";
import { MusicSection } from "../components/MusicSection";
import { PhotographySection } from "../components/PhotographySection";
import { ProjectCard } from "../components/ProjectCard";
import { PurchasesSection } from "../components/PurchasesSection";
import { TokenActivitySection } from "../components/TokenActivitySection";
import { WebsiteViewsSection } from "../components/WebsiteViewsSection";
import { WorkExperienceSection } from "../components/WorkExperienceSection";
import { useLocale } from "../lib/locale";

const educationGpa = "3.72/4.00";
let hasEnteredHome = false;

export const Home = () => {
  const { copy } = useLocale();
  const websiteViews = useOutletContext();
  const [entrance, setEntrance] = useState(() => hasEnteredHome ? undefined : "waiting");

  useEffect(() => {
    if (hasEnteredHome) return;

    let frame;
    function startWhenVisible() {
      cancelAnimationFrame(frame);
      if (document.visibilityState !== "visible") return;

      // Let the starting pose paint before advancing the animation.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (document.visibilityState !== "visible") return;
          hasEnteredHome = true;
          setEntrance("playing");
          document.removeEventListener("visibilitychange", startWhenVisible);
        });
      });
    }

    document.addEventListener("visibilitychange", startWhenVisible);
    startWhenVisible();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", startWhenVisible);
    };
  }, []);

  return (
    <div className="home-overview" data-entrance={entrance}>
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
      <SkillsSection />
      <WorkExperienceSection />
      <InstagramSection />
      <ProjectCard projectId="ghostdiedie" />
      <PhotographySection />
      <TokenActivitySection />
      <MusicSection />
      <ContactSection />
      <WebsiteViewsSection data={websiteViews} />
      <PurchasesSection />
    </div>
  );
};
