import { Headphones } from "lucide-react";
import { useLocale } from "../lib/locale";

const playlistUrl = "https://music.youtube.com/playlist?list=PLD0XCmMeEQPk";

export const MusicSection = () => {
  const { copy: { now: { music } } } = useLocale();

  return (
    <section className="panel now-activity music-panel" aria-labelledby="now-music">
      <span className="now-activity-icon music-icon"><Headphones size={21} aria-hidden="true" /></span>
      <div className="now-activity-copy">
        <h2 id="now-music" className="panel-title">{music.heading}</h2>
        <p>YouTube Music</p>
        <a href={playlistUrl} target="_blank" rel="noreferrer">{music.playlist}</a>
      </div>
    </section>
  );
};
