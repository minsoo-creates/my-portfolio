import { ArrowUpRight, Instagram } from "lucide-react";
import { useEffect, useState } from "react";
import { useMatch } from "react-router-dom";
import { instagramHandle, instagramProfile } from "../data/instagram.mjs";
import { useLocale } from "../lib/locale";

const dateFormats = {
  en: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "America/New_York" }),
  ko: new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "America/New_York" }),
};

const numberFormats = { en: new Intl.NumberFormat("en-US"), ko: new Intl.NumberFormat("ko-KR") };

export const InstagramSection = () => {
  const expanded = Boolean(useMatch("/now"));
  const { copy: { instagram: copy }, locale } = useLocale();
  const [stats, setStats] = useState(null);
  const format = numberFormats[locale];
  const videos = Array.isArray(stats?.videos) ? stats.videos.slice(0, expanded ? 6 : 2) : [];

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const response = await fetch("/.netlify/functions/instagram", { signal: controller.signal });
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
    <section id="instagram" className={expanded ? "panel instagram-panel instagram-expanded" : "panel instagram-panel"} aria-labelledby="instagram-title">
      <div className="instagram-identity">
        <div className="instagram-heading">
          <span className="instagram-icon"><Instagram size={22} aria-hidden="true" /></span>
          <p className="instagram-handle">@{instagramHandle}</p>
        </div>
        <h2 id="instagram-title" className="panel-title instagram-title">{copy.heading}</h2>
        <p className="instagram-intro">{expanded ? copy.expandedIntro : copy.intro}</p>
      </div>
      {stats && (
        <div className="instagram-results">
          <h3>{copy.metrics}</h3>
          <dl className="instagram-stats">
            <div><dt>{copy.followers}</dt><dd>{format.format(stats.followers)}{copy.followerUnit}</dd></div>
            <div><dt>{copy.posts}</dt><dd>{format.format(stats.posts)}{copy.postUnit}</dd></div>
          </dl>
        </div>
      )}
      {videos.length > 0 && (
        <div className="instagram-videos">
          <h3>{copy.videos}</h3>
          <ul className="instagram-video-list">
            {videos.map((video, index) => (
              <li key={video.id}>
                <a className="instagram-preview" href={video.permalink}
                  aria-label={`${copy.original} (${index + 1})`}>
                  {video.thumbnail && <img src={video.thumbnail} alt="" loading="lazy" />}
                  <span className="instagram-video-icon">
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </span>
                </a>
                {expanded && (
                  <div className="instagram-video-meta">
                    {Number.isSafeInteger(video.views) && video.views >= 0 && (
                      <span className="instagram-views">{copy.views.replace("{count}", format.format(video.views))}</span>
                    )}
                    {video.publishedAt && (
                      <time dateTime={video.publishedAt}>
                        {dateFormats[locale].format(new Date(video.publishedAt))}
                      </time>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <a className="site-button site-button-outline instagram-link" href={instagramProfile} target="_blank" rel="noreferrer">
        {copy.profile}
      </a>
    </section>
  );
};
