import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, matchPath, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { copyByLocale } from "./data/copy";
import { ghostDieDieNote } from "./data/ghostDieDieNote";
import { LocaleContext } from "./lib/locale";
import { Coursework } from "./pages/Coursework";
import { DailyReflection } from "./pages/DailyReflection";
import { GhostDieDieNote } from "./pages/GhostDieDieNote";
import { Home } from "./pages/Home";

function PortfolioLayout() {
  const { pathname, hash } = useLocation();
  const trackedPath = useRef();
  const [websiteViews, setWebsiteViews] = useState();
  const [locale, setLocale] = useState(() => (
    localStorage.getItem("portfolio-language") === "ko" ? "ko" : "en"
  ));
  const copy = copyByLocale[locale];
  const note = ghostDieDieNote[locale];
  const page = [
    { path: ghostDieDieNote.path, title: note.title, description: note.description },
    { path: "/daily-reflection", title: copy.nav.reflection, description: copy.reflection.intro },
    { path: "/coursework", title: copy.nav.coursework, description: copy.coursework.intro },
  ].find(({ path }) => matchPath(path, pathname));
  const title = page ? `${page.title} | ${copy.name}` : copy.pageTitle;
  const description = page?.description ?? copy.pageDescription;
  const shouldTrackView = pathname === "/" || Boolean(page);

  useEffect(() => {
    if (!shouldTrackView || trackedPath.current?.pathname === pathname) return;

    const visit = { pathname };
    trackedPath.current = visit;
    const isHome = pathname === "/";
    const endpoint = "/.netlify/functions/website-views" + (isHome ? "?summary=1" : "");

    fetch(endpoint, { method: "POST", keepalive: true })
      .then(async (response) => {
        if (!isHome) return;
        const data = response.ok ? await response.json() : null;
        if (trackedPath.current === visit) setWebsiteViews(data);
      })
      .catch(() => {
        if (isHome && trackedPath.current === visit) setWebsiteViews(null);
      });
  }, [pathname, shouldTrackView]);

  useEffect(() => {
    localStorage.setItem("portfolio-language", locale);
    document.documentElement.lang = locale;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [locale, title, description]);

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return (
    <LocaleContext.Provider value={{ copy, locale, setLocale }}>
      <div id="page-top" />
      <a className="skip-link" href="#main-content">{copy.skip}</a>
      <Navbar />
      <main id="main-content" className="portfolio-shell" tabIndex={-1}>
        <Outlet context={websiteViews} />
      </main>
      <Footer />
    </LocaleContext.Provider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PortfolioLayout />}>
          <Route index element={<Home />} />
          <Route path="coursework" element={<Coursework />} />
          <Route path="daily-reflection" element={<DailyReflection />} />
          <Route path={ghostDieDieNote.path} element={<GhostDieDieNote />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
