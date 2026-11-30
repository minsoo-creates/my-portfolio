import { Github, Linkedin, MapPin } from "lucide-react";
import { useLocale } from "../lib/locale";

export const HeroSection = () => {
  const { copy } = useLocale();
  return (
    <section id="hero" className="hero-panel" aria-labelledby="hero-title">
      <div className="hero-copy" id="about">
        <p className="hero-location"><MapPin size={15} aria-hidden="true" /> {copy.hero.location}</p>
        <h1 id="hero-title">{copy.name}</h1>
        <p className="hero-role">{copy.hero.role}</p>
        <p className="hero-intro">
          {copy.hero.intro}
        </p>
        <div className="hero-actions">
          <a className="site-button site-button-primary" href="/minsoo-ku-resume.pdf" target="_blank" rel="noreferrer">
            {copy.resume}
          </a>
          <a className="site-button site-button-outline" href="#projects">{copy.hero.projects}</a>
          <a className="icon-button" href="https://github.com/minsoo-creates" aria-label={copy.social.github} target="_blank" rel="noreferrer">
            <Github size={19} />
          </a>
          <a className="icon-button" href="https://linkedin.com/in/minsooku" aria-label={copy.social.linkedin} target="_blank" rel="noreferrer">
            <Linkedin size={19} />
          </a>
        </div>
      </div>
      <div className="hero-portrait">
        <img src="/images/4DE3A417-6B52-4182-AA3F-FFC47D807BC3.jpeg" alt={copy.name} width="1080" height="1440" fetchPriority="high" />
      </div>
    </section>
  );
};
