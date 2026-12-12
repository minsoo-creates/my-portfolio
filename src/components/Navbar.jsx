import { BookOpen, Check, Gamepad2, House, Languages, NotebookPen } from "lucide-react";
import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { ScreenMode } from "./ScreenMode";
import { useLocale } from "../lib/locale";

const languageOptions = [
  { value: "en", label: "English" },
  { value: "ko", label: "한국어" },
];

export const Navbar = () => {
  const { copy, locale, setLocale } = useLocale();
  const { nav } = copy;
  const languageMenuRef = useRef(null);
  const languageToggleRef = useRef(null);

  useEffect(() => {
    const menu = languageMenuRef.current;
    const dismissOnOutsideClick = (event) => {
      if (!menu.contains(event.target)) menu.open = false;
    };

    document.addEventListener("pointerdown", dismissOnOutsideClick);
    return () => document.removeEventListener("pointerdown", dismissOnOutsideClick);
  }, []);

  const closeLanguageMenu = () => {
    languageMenuRef.current.open = false;
    languageToggleRef.current.focus();
  };

  return (
    <header className="site-header">
      <div className="portfolio-shell header-inner">
        <a href="/" className="site-brand" aria-label={copy.name}>
          <img className="brand-mark" src="/images/minsoo-memoji.png" alt="" width="26" height="26" />
          <span className="brand-name">{copy.name}</span>
        </a>
        <nav className="site-nav" aria-label={nav.label}>
          <NavLink to="/" end><House aria-hidden="true" />{nav.home}</NavLink>
          <NavLink to="/coursework" end><BookOpen aria-hidden="true" />{nav.coursework}</NavLink>
          <NavLink to="/daily-reflection" end><NotebookPen aria-hidden="true" />{nav.reflection}</NavLink>
          <NavLink to="/mini-games" end><Gamepad2 aria-hidden="true" />{nav.games}</NavLink>
        </nav>
        <div className="header-controls">
          <details
            className="language-menu"
            ref={languageMenuRef}
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.preventDefault();
                closeLanguageMenu();
              }
            }}
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                event.currentTarget.open = false;
              }
            }}
          >
            <summary className="icon-button language-toggle" ref={languageToggleRef} aria-label={nav.language}>
              <Languages size={18} aria-hidden="true" />
            </summary>
            <ul className="language-options" aria-label={nav.language}>
              {languageOptions.map(({ value, label }) => (
                <li key={value}>
                  <button
                    type="button"
                    lang={value}
                    aria-pressed={locale === value}
                    onClick={() => {
                      setLocale(value);
                      closeLanguageMenu();
                    }}
                  >
                    {label}
                    {locale === value && <Check size={14} aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ul>
          </details>
          <ScreenMode />
        </div>
      </div>
    </header>
  );
};
