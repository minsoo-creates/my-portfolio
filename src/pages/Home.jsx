import { useEffect, useState } from "react";
import { Navbar } from "../components/Navbar";
import { HeroSection } from "../components/HeroSection";
import { SkillsSection } from "../components/CodingSkillsSection";
import { WorkExperienceSection } from "../components/WorkExperienceSection";
import { ProjectsSection } from "../components/ProjectsSection";
import { InstagramSection } from "../components/InstagramSection";
import { ContactSection } from "../components/ContactSection";
import { Footer } from "../components/Footer";
import { copyByLocale } from "../data/copy";
import { LocaleContext } from "../lib/locale";

const educationGpa = "3.72 / 4.00";

export const Home = () => {
  const [locale, setLocale] = useState(() => (
    localStorage.getItem("portfolio-language") === "ko" ? "ko" : "en"
  ));
  const copy = copyByLocale[locale];

  useEffect(() => {
    localStorage.setItem("portfolio-language", locale);
    document.documentElement.lang = locale;
    document.title = copy.pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.pageDescription);
  }, [locale, copy]);

  return (
    <LocaleContext.Provider value={{ copy, locale, setLocale }}>
      <a className="skip-link" href="#hero">{copy.skip}</a>
      <Navbar />
      <main className="portfolio-shell">
        <HeroSection />
        <div className="profile-layout">
          <div className="profile-primary">
            <section className="panel education-panel" aria-labelledby="education-title">
              <h2 id="education-title" className="panel-title">{copy.education.heading}</h2>
              <div className="education-summary">
                <div>
                  <p className="education-school">{copy.education.school}</p>
                  <p className="quiet">{copy.education.degree}</p>
                </div>
                <div className="education-results">
                  <p><strong>{copy.education.gpa}</strong> {educationGpa}</p>
                  <p className="quiet">{copy.education.graduation}</p>
                </div>
              </div>
            </section>
            <WorkExperienceSection />
          </div>
          <InstagramSection />
        </div>
        <ProjectsSection />
        <SkillsSection />
        <ContactSection />
      </main>
      <Footer />
    </LocaleContext.Provider>
  );
};
