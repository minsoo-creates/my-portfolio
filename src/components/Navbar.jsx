import { Menu, X } from "lucide-react";
import { useState } from "react";
import { ScreenMode } from "./ScreenMode";

const navItems = [
  { name: "Experience", href: "#experience" },
  { name: "Projects", href: "#projects" },
  { name: "Skills", href: "#skills" },
  { name: "Instagram", href: "#instagram" },
  { name: "Contact", href: "#contact" },
];

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="portfolio-shell header-inner">
        <a href="#hero" className="site-brand" onClick={() => setIsMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">MK</span>
          Minsoo Ku
        </a>
        <nav id="site-nav" className={isMenuOpen ? "site-nav is-open" : "site-nav"} aria-label="Main navigation">
          {navItems.map(({ name, href }) => (
            <a key={href} href={href} onClick={() => setIsMenuOpen(false)}>{name}</a>
          ))}
        </nav>
        <div className="header-controls">
          <ScreenMode />
          <button type="button" className="icon-button menu-toggle"
            aria-expanded={isMenuOpen} aria-controls="site-nav" aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((open) => !open)}>
            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
};
