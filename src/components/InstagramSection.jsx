import { Instagram } from "lucide-react";
import { useEffect, useState } from "react";
import { instagramHandle, instagramProfile } from "../data/instagram.mjs";

const formatCount = new Intl.NumberFormat("en-US");

export const InstagramSection = () => {
  const [stats, setStats] = useState(null);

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
        // The profile link remains available if Instagram metrics are unavailable.
      }
    }

    loadStats();
    return () => controller.abort();
  }, []);

  return (
    <section id="instagram" className="panel instagram-panel" aria-labelledby="instagram-title">
      <div className="instagram-heading">
        <span className="instagram-icon"><Instagram size={22} aria-hidden="true" /></span>
        <div>
          <h2 id="instagram-title" className="panel-title">Instagram</h2>
          <p className="instagram-handle">@{instagramHandle}</p>
        </div>
      </div>
      {stats && (
        <dl className="instagram-stats">
          <div><dt>Followers</dt><dd>{formatCount.format(stats.followers)}</dd></div>
          <div><dt>Posts</dt><dd>{formatCount.format(stats.posts)}</dd></div>
        </dl>
      )}
      <a className="site-button site-button-outline instagram-link" href={instagramProfile} target="_blank" rel="noreferrer">
        View profile
      </a>
    </section>
  );
};
