import { Instagram, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { instagramEmbedUrl, instagramHandle, instagramProfile } from "../data/instagram.mjs";
import { useLocale } from "../lib/locale";

const numberFormats = { en: new Intl.NumberFormat("en-US"), ko: new Intl.NumberFormat("ko-KR") };

export const InstagramSection = () => {
  const { copy: { instagram: copy }, locale } = useLocale();
  const [stats, setStats] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const format = numberFormats[locale];
  const videos = Array.isArray(stats?.videos) ? stats.videos : [];
  const embedUrl = instagramEmbedUrl(selectedVideo?.permalink);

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

  function selectVideo(video) {
    setSelectedVideo(selectedVideo?.id === video.id ? null : video);
    setPlaybackFailed(false);
  }

  return (
    <section id="instagram" className="panel instagram-panel" aria-labelledby="instagram-title">
      <div className="instagram-heading">
        <span className="instagram-icon"><Instagram size={22} aria-hidden="true" /></span>
        <p className="instagram-handle">@{instagramHandle}</p>
      </div>
      <h2 id="instagram-title" className="panel-title instagram-title">{copy.heading}</h2>
      <p className="instagram-intro">{copy.intro}</p>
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
            {videos.map((video, index) => {
              const selected = selectedVideo?.id === video.id;
              const playable = Boolean(video.url || instagramEmbedUrl(video.permalink));
              const preview = (
                <>
                  {video.thumbnail && <img src={video.thumbnail} alt="" loading="lazy" />}
                  <span className="instagram-video-icon">
                    {playable ? <Play size={16} aria-hidden="true" /> : <Instagram size={16} aria-hidden="true" />}
                  </span>
                </>
              );

              return (
                <li key={video.id}>
                  {playable ? (
                    <button type="button" className="instagram-preview" aria-pressed={selected}
                      aria-label={`${video.url ? copy.play : copy.preview} ${index + 1}`} onClick={() => selectVideo(video)}>
                      {preview}
                    </button>
                  ) : (
                    <a className="instagram-preview" href={video.permalink} target="_blank" rel="noreferrer"
                      aria-label={`${copy.original} (${index + 1})`}>
                      {preview}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
          {selectedVideo && (
            <div className="instagram-player">
              {selectedVideo.url && !playbackFailed ? (
                <video key={selectedVideo.id} src={selectedVideo.url} poster={selectedVideo.thumbnail ?? undefined}
                  controls playsInline autoPlay onError={() => setPlaybackFailed(true)} aria-label={copy.play} />
              ) : embedUrl ? (
                <iframe src={embedUrl} title={copy.preview} allow="autoplay; fullscreen" allowFullScreen />
              ) : (
                <p role="status">{copy.playbackError}</p>
              )}
              <a className="quiet-link" href={selectedVideo.permalink} target="_blank" rel="noreferrer">{copy.original}</a>
            </div>
          )}
        </div>
      )}
      <a className="site-button site-button-outline instagram-link" href={instagramProfile} target="_blank" rel="noreferrer">
        {copy.profile}
      </a>
    </section>
  );
};
