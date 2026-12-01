import { BookOpen, Clock, House, NotebookPen } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { ScreenMode } from "./ScreenMode";
import { useLocale } from "../lib/locale";

export const Navbar = () => {
  const { copy, locale, setLocale } = useLocale();
  const nextLocale = locale === "en" ? "ko" : "en";
  const { nav } = copy;

  return (
    <header className="site-header">
      <div className="portfolio-shell header-inner">
        <Link to="/" className="site-brand" aria-label={copy.name}>
          <span className="brand-mark" aria-hidden="true">MK</span>
          <span className="brand-name">{copy.name}</span>
        </Link>
        <nav className="site-nav" aria-label={nav.label}>
          <NavLink to="/" end><House aria-hidden="true" />{nav.home}</NavLink>
          <NavLink to="/coursework" end><BookOpen aria-hidden="true" />{nav.coursework}</NavLink>
          <NavLink to="/now" end><Clock aria-hidden="true" />{nav.now}</NavLink>
          <NavLink to="/daily-reflection" end><NotebookPen aria-hidden="true" />{nav.reflection}</NavLink>
        </nav>
        <div className="header-controls">
          <button type="button" className="icon-button language-toggle" lang={nextLocale}
            onClick={() => setLocale(nextLocale)}>
            {nextLocale === "ko" ? "한국어" : "English"}
          </button>
          <ScreenMode />
        </div>
      </div>
    </header>
  );
};
