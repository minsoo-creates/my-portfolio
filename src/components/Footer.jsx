import { useLocale } from "../lib/locale";

export const Footer = () => {
  const { copy } = useLocale();
  return (
    <footer className="portfolio-shell site-footer">
      <p>© {new Date().getFullYear()} {copy.name}</p>
      <a href="#hero">{copy.backToTop}</a>
    </footer>
  );
};
