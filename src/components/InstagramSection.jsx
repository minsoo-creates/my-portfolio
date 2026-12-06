import { Instagram } from "lucide-react";
import { useEffect, useState } from "react";
import { instagramHandle, instagramProfile } from "../data/instagram.mjs";
import { useLocale } from "../lib/locale";
import { InstagramFollowerChart } from "./InstagramFollowerChart";

const numberFormats = { en: new Intl.NumberFormat("en-US"), ko: new Intl.NumberFormat("ko-KR") };

export const InstagramSection = () => {
  const { copy: { instagram: copy }, locale } = useLocale();
  const [stats, setStats] = useState(null);
  const format = numberFormats[locale];

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const response = await fetch("/.netlify/functions/instagram?view=weekly", { signal: controller.signal });
        if (!response.ok) return;

        const data = await response.json();
        if (!controller.signal.aborted && Number.isSafeInteger(data.followers) && Number.isSafeInteger(data.posts)) {
          setStats(data);
        }
      } catch {
        // The profile link remains available when Instagram is unavailable.
      }
    }

    loadStats();
    return () => controller.abort();
  }, []);

  return (
    <a
      id="instagram"
      className="panel instagram-panel"
      href={instagramProfile}
      target="_blank"
      rel="noreferrer"
      aria-labelledby="instagram-title instagram-handle"
      aria-describedby={stats ? "instagram-results" : undefined}
    >
      <div className="panel-heading">
        <div>
          <h2 id="instagram-title" className="panel-title">{copy.heading}</h2>
          <p id="instagram-handle" className="quiet instagram-handle">@{instagramHandle}</p>
        </div>
        <Instagram className="instagram-icon" size={24} aria-hidden="true" />
      </div>
      {stats && (
        <div id="instagram-results" className="instagram-results">
          <h3 className="sr-only">{copy.metrics}</h3>
          <dl className="instagram-stats">
            <div><dt>{copy.followers}</dt><dd>{format.format(stats.followers)}{copy.followerUnit}</dd></div>
            <div><dt>{copy.posts}</dt><dd>{format.format(stats.posts)}{copy.postUnit}</dd></div>
          </dl>
        </div>
      )}
      {stats && <InstagramFollowerChart />}
    </a>
  );
};
