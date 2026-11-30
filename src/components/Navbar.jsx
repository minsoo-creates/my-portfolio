import { Menu, X } from "lucide-react";
import { useState } from "react";
import { ScreenMode } from "./ScreenMode";
import { useLocale } from "../lib/locale";

const sections = ["experience", "projects", "skills", "instagram", "contact"];

export const Navbar = () => {
  const { copy, locale, setLocale } = useLocale();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const nextLocale = locale === "en" ? "ko" : "en";
  const { nav } = copy;

  return (
    <header className="site-header">
      <div className="portfolio-shell header-inner">
        <a href="#hero" className="site-brand" onClick={() => setIsMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">MK</span>
          {copy.name}
        </a>
        <nav id="site-nav" className={isMenuOpen ? "site-nav is-open" : "site-nav"} aria-label={nav.label}>
          {sections.map((section) => (
            <a key={section} href={`#${section}`} onClick={() => setIsMenuOpen(false)}>{nav[section]}</a>
          ))}
        </nav>
        <div className="header-controls">
          <button type="button" className="icon-button language-toggle" lang={nextLocale}
            onClick={() => setLocale(nextLocale)}>
            {nextLocale === "ko" ? "한국어" : "English"}
          </button>
          <ScreenMode />
          <button type="button" className="icon-button menu-toggle"
            aria-expanded={isMenuOpen} aria-controls="site-nav" aria-label={isMenuOpen ? nav.close : nav.open}
            onClick={() => setIsMenuOpen((open) => !open)}>
            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
};
