import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "../lib/locale";

export const ScreenMode = () => {
  const { copy: { nav } } = useLocale();
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-label={nav.darkMode}
      aria-checked={isDarkMode}
      onClick={() => setIsDarkMode((dark) => !dark)}
    >
      <span className="theme-toggle-track" aria-hidden="true">
        <span className="theme-toggle-thumb">
          {isDarkMode ? <Moon size={12} /> : <Sun size={12} />}
        </span>
      </span>
    </button>
  );
};
