import { Link } from "react-router-dom";
import { ghostDieDieNote } from "../data/ghostDieDieNote";
import { useLocale } from "../lib/locale";

export const GhostDieDieNote = () => {
  const { locale } = useLocale();
  const { title, description, sections, back, play, details } = ghostDieDieNote[locale];

  return (
    <article className="tech-note" aria-labelledby="tech-note-title">
      <Link className="tech-note-back quiet-link" to="/#project-ghostdiedie">{back}</Link>
      <header className="now-intro">
        <h1 id="tech-note-title">{title}</h1>
        <p>{description}</p>
      </header>
      {sections.map(({ title: sectionTitle, paragraphs }) => (
        <section className="tech-note-section" key={sectionTitle}>
          <h2 className="panel-title">{sectionTitle}</h2>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
      ))}
      <footer className="project-links tech-note-links">
        <a href={ghostDieDieNote.demo} target="_blank" rel="noreferrer">{play}</a>
        <a href={ghostDieDieNote.source} target="_blank" rel="noreferrer">{details}</a>
      </footer>
    </article>
  );
};
