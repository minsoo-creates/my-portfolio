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
    <button type="button" className="icon-button theme-toggle"
      aria-label={isDarkMode ? nav.light : nav.dark}
      onClick={() => setIsDarkMode((dark) => !dark)}>
      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};
