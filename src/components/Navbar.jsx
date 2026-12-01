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
          <NavLink to="/" end>{nav.home}</NavLink>
          <NavLink to="/coursework" end>{nav.coursework}</NavLink>
          <NavLink to="/now" end>{nav.now}</NavLink>
          <NavLink to="/daily-reflection" end>{nav.reflection}</NavLink>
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
