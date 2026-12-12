import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, matchPath, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { copyByLocale } from "./data/copy";
import { ghostDieDieNote } from "./data/ghostDieDieNote";
import { prepareGlassPress } from "./lib/glassPress";
import { LocaleContext } from "./lib/locale";
import { Coursework } from "./pages/Coursework";
import { DailyReflection } from "./pages/DailyReflection";
import { GhostDieDieNote } from "./pages/GhostDieDieNote";
import { Home } from "./pages/Home";

const MiniGames = lazy(() => import("./pages/MiniGames"));
const websiteViewsEndpoint = "/.netlify/functions/website-views";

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
    { path: "/mini-games", title: copy.nav.games, description: copy.gamesIntro },
    { path: "/coursework", title: copy.nav.coursework, description: copy.coursework.intro },
  ].find(({ path }) => matchPath(path, pathname));
  const title = page ? `${page.title} | ${copy.name}` : copy.pageTitle;
  const description = page?.description ?? copy.pageDescription;
  const shouldTrackView = pathname === "/" || Boolean(page);

  useEffect(() => {
    document.addEventListener("pointerdown", prepareGlassPress, true);
    document.addEventListener("click", prepareGlassPress, true);
    return () => {
      document.removeEventListener("pointerdown", prepareGlassPress, true);
      document.removeEventListener("click", prepareGlassPress, true);
    };
  }, []);

  useEffect(() => {
    if (!shouldTrackView || trackedPath.current === pathname) return;

    trackedPath.current = pathname;
    fetch(websiteViewsEndpoint, { method: "POST", keepalive: true }).catch(() => {});
  }, [pathname, shouldTrackView]);

  useEffect(() => {
    if (pathname !== "/") return;

    const controller = new AbortController();
    let timer;

    async function loadViews() {
      let delay = 60_000;
      try {
        const response = await fetch(websiteViewsEndpoint, { signal: controller.signal });
        if (!response.ok) throw new Error("Website views unavailable");
        const data = await response.json();
        if (controller.signal.aborted) return;
        setWebsiteViews(data);
        const remaining = Date.parse(data.nextUpdateAt) - Date.now();
        if (Number.isFinite(remaining)) {
          delay = Math.max(1_000, remaining + 1_000);
        }
      } catch {
        if (controller.signal.aborted) return;
        setWebsiteViews((previous) => previous ?? null);
      }
      timer = window.setTimeout(loadViews, delay);
    }

    loadViews();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [pathname]);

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
          <Route path="mini-games" element={<Suspense fallback={null}><MiniGames /></Suspense>} />
          <Route path={ghostDieDieNote.path} element={<GhostDieDieNote />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
