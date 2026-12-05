import { Instagram } from "lucide-react";
import { useEffect, useState } from "react";
import { instagramHandle, instagramProfile } from "../data/instagram.mjs";
import { useLocale } from "../lib/locale";
import { InstagramFollowerChart } from "./InstagramFollowerChart";

const numberFormats = { en: new Intl.NumberFormat("en-US"), ko: new Intl.NumberFormat("ko-KR") };
const signedFormats = {
  en: new Intl.NumberFormat("en-US", { signDisplay: "exceptZero" }),
  ko: new Intl.NumberFormat("ko-KR", { signDisplay: "exceptZero" }),
};

export const InstagramSection = () => {
  const { copy: { instagram: copy }, locale } = useLocale();
  const [stats, setStats] = useState(null);
  const format = numberFormats[locale];
  const weeklyChange = stats?.weeklyChange;
  const hasFollowerChange = Number.isSafeInteger(weeklyChange?.followers);
  const hasPostChange = Number.isSafeInteger(weeklyChange?.posts);
  const formatChange = signedFormats[locale];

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
    <section id="instagram" className="panel instagram-panel" aria-labelledby="instagram-title">
      <div className="instagram-identity">
        <div className="instagram-heading">
          <span className="instagram-icon"><Instagram size={22} aria-hidden="true" /></span>
          <a className="instagram-handle" href={instagramProfile} target="_blank" rel="noreferrer">@{instagramHandle}</a>
        </div>
        <h2 id="instagram-title" className="panel-title instagram-title">{copy.heading}</h2>
        <p className="instagram-intro">{copy.intro}</p>
      </div>
      {stats && (
        <div className="instagram-results">
          <h3 className="sr-only">{copy.metrics}</h3>
          <dl className="instagram-stats">
            <div><dt>{copy.followers}</dt><dd>{format.format(stats.followers)}{copy.followerUnit}</dd></div>
            <div><dt>{copy.posts}</dt><dd>{format.format(stats.posts)}{copy.postUnit}</dd></div>
          </dl>
        </div>
      )}
      {stats && (
        <div className="instagram-weekly">
          <h3>{copy.weekly}</h3>
          {hasFollowerChange || hasPostChange ? (
            <dl className="instagram-stats">
              <div>
                <dt>{copy.followers}</dt>
                <dd>{hasFollowerChange ? `${formatChange.format(weeklyChange.followers)}${copy.followerUnit}` : copy.pending}</dd>
              </div>
              <div>
                <dt>{copy.posts}</dt>
                <dd>{hasPostChange ? `${formatChange.format(weeklyChange.posts)}${copy.postUnit}` : copy.pending}</dd>
              </div>
            </dl>
          ) : (
            <p>{copy.collecting}</p>
          )}
        </div>
      )}
      {stats && <InstagramFollowerChart />}
    </section>
  );
};
