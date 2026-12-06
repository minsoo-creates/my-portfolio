import { Github, Linkedin, MapPin, UserRound } from "lucide-react";
import { useLocale } from "../lib/locale";

export const HeroSection = () => {
  const { copy } = useLocale();
  return (
    <section id="hero" className="panel hero-panel" aria-labelledby="hero-title">
      <div className="hero-identity" id="about">
        <div className="hero-portrait">
          <img src="/images/minsoo-ku-portrait.webp" alt="" width="768" height="1024" fetchPriority="high" />
        </div>
        <div className="hero-copy">
          <div className="panel-heading">
            <h1 id="hero-title">{copy.name}</h1>
            <UserRound className="widget-icon" aria-hidden="true" />
          </div>
          <p className="hero-role">{copy.hero.role}</p>
          <p className="hero-location"><MapPin size={14} aria-hidden="true" />{copy.hero.location}</p>
          <p className="hero-intro">{copy.hero.intro}</p>
        </div>
      </div>
      <div className="hero-actions">
        <a className="site-button site-button-primary" href="/minsoo-ku-resume.pdf" target="_blank" rel="noreferrer">
          {copy.resume}
        </a>
        <a className="site-button site-button-outline" href="#projects">{copy.hero.projects}</a>
        <div className="hero-socials">
          <a className="icon-button" href="https://github.com/minsoo-creates" aria-label={copy.social.github} target="_blank" rel="noreferrer">
            <Github size={22} aria-hidden="true" />
          </a>
          <a className="icon-button" href="https://linkedin.com/in/minsooku" aria-label={copy.social.linkedin} target="_blank" rel="noreferrer">
            <Linkedin size={22} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
