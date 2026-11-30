import { Github, Linkedin, MapPin } from "lucide-react";

export const HeroSection = () => (
  <section id="hero" className="hero-panel" aria-labelledby="hero-title">
    <div className="hero-copy" id="about">
      <p className="hero-location"><MapPin size={15} aria-hidden="true" /> College Park, Maryland</p>
      <h1 id="hero-title">Minsoo Ku</h1>
      <p className="hero-role">Computer Science at the University of Maryland</p>
      <p className="hero-intro">
        I build backend services, real-time systems, and mobile apps. I work in technical
        support at Terrapin Tech and previously served as a Korean–English interpreter
        on a UN peacekeeping mission.
      </p>
      <div className="hero-actions">
        <a className="site-button site-button-primary" href="/minsoo-ku-resume.pdf" target="_blank" rel="noreferrer">
          resume
        </a>
        <a className="site-button site-button-outline" href="#projects">Explore projects</a>
        <a className="icon-button" href="https://github.com/minsoo-creates" aria-label="Minsoo Ku on GitHub" target="_blank" rel="noreferrer">
          <Github size={19} />
        </a>
        <a className="icon-button" href="https://linkedin.com/in/minsooku" aria-label="Minsoo Ku on LinkedIn" target="_blank" rel="noreferrer">
          <Linkedin size={19} />
        </a>
      </div>
    </div>
    <div className="hero-portrait">
      <img src="/images/4DE3A417-6B52-4182-AA3F-FFC47D807BC3.jpeg" alt="Minsoo Ku" width="1080" height="1440" fetchPriority="high" />
    </div>
  </section>
);
