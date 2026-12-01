import { Headphones, Music2 } from "lucide-react";
import { useEffect, useState } from "react";
import { playlistId, recentTrackLimit } from "../data/music.mjs";
import { useLocale } from "../lib/locale";

const playlistUrl = `https://music.youtube.com/playlist?list=${playlistId}`;
const playlistPreview = [
  { id: "LCpjdohpuEE", title: "Permission to Dance", artist: "BTS" },
  { id: "-lcVA_rn-7s", title: "My Love", artist: "이승철" },
  { id: "AdnsXcZRf0w", title: "Thank You Lord (인도 : 심종호)", artist: "MARKERS WORSHIP" },
  { id: "t6VgxIIHsqk", title: "when we first met", artist: "토일" },
];

export const MusicSection = () => {
  const { copy: { now: { music } } } = useLocale();

  const [playlistTracks, setPlaylistTracks] = useState(null);
  const tracks = playlistTracks ?? playlistPreview;
  const listLabel = playlistTracks ? music.recentTracks : music.previewTracks;

  useEffect(() => {
    const controller = new AbortController();

    async function loadPlaylist() {
      try {
        const response = await fetch("/.netlify/functions/playlist", { signal: controller.signal });
        if (!response.ok) return;

        const { tracks } = await response.json();
        if (Array.isArray(tracks) && !controller.signal.aborted) {
          setPlaylistTracks(tracks.slice(0, recentTrackLimit));
        }
      } catch {
        // The saved preview stays visible when the live playlist is unavailable.
      }
    }

    loadPlaylist();
    return () => controller.abort();
  }, []);

  return (
    <section className="panel now-activity music-panel" aria-labelledby="now-music">
      <div className="music-header">
        <span className="now-activity-icon music-icon"><Headphones size={21} aria-hidden="true" /></span>
        <h2 id="now-music" className="panel-title">{music.heading}</h2>
      </div>
      {tracks.length > 0 && (
        <div>
          <h3 id="now-music-tracks" className="music-track-label">{listLabel}</h3>
          <ol className="music-tracks" aria-labelledby="now-music-tracks">
            {tracks.map(({ id, title, artist, artwork }) => (
              <li key={id}>
                <a href={`https://music.youtube.com/watch?v=${id}&list=${playlistId}`} target="_blank" rel="noreferrer">
                  <span className="music-artwork" aria-hidden="true">
                    <Music2 size={18} />
                    <img key={artwork ?? id} src={artwork || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
                      alt="" width="44" height="44" loading="lazy" decoding="async"
                      onError={(event) => { event.currentTarget.hidden = true; }} />
                  </span>
                  <span className="music-track-copy">
                    <span className="music-track-title">{title}</span>
                    {artist && <span className="music-artist">{artist}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      <a className="music-link" href={playlistUrl} target="_blank" rel="noreferrer">{music.playlist}</a>
    </section>
  );
};
