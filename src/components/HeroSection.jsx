import { Github, Linkedin } from "lucide-react";
import { useLocale } from "../lib/locale";
import { GlassCard } from "./liquid-glass/glass-card";

export const HeroSection = () => {
  const { copy } = useLocale();
  return (
    <GlassCard id="hero" className="panel hero-panel pastel-glass rounded-[18px]" role="region" aria-labelledby="hero-title">
      <div className="hero-identity" id="about">
        <div className="hero-portrait">
          <img src="/images/minsoo-ku-portrait.webp" alt="" width="768" height="1024" fetchPriority="high" />
        </div>
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-name">{copy.name}</h1>
          <p className="hero-role">{copy.hero.role}</p>
          <ul className="hero-intro">
            {copy.hero.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        </div>
      </div>
      <div className="hero-actions">
        <a className="site-button site-button-primary" href="/minsoo-ku-resume.pdf" target="_blank" rel="noreferrer">
          {copy.resume}
        </a>
        <div className="hero-socials">
          <a className="icon-button" href="https://github.com/minsoo-creates" aria-label={copy.social.github} target="_blank" rel="noreferrer">
            <Github size={22} aria-hidden="true" />
          </a>
          <a className="icon-button" href="https://linkedin.com/in/minsooku" aria-label={copy.social.linkedin} target="_blank" rel="noreferrer">
            <Linkedin size={22} aria-hidden="true" />
          </a>
        </div>
      </div>
    </GlassCard>
  );
};
