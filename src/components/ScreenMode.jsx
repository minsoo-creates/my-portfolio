import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export const ScreenMode = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  return (
    <button type="button" className="icon-button theme-toggle"
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setIsDarkMode((dark) => !dark)}>
      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};
