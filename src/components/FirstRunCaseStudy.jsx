import { firstRunCaseStudy, firstRunFigures } from "../data/firstRunCaseStudy";
import { useLocale } from "../lib/locale";

/** @param {{ image: keyof typeof firstRunFigures, caption: string, alt: string }} props */
// eslint-disable-next-line react/prop-types -- The figure props are typed above.
function CaseStudyFigure({ image, caption, alt }) {
  const { src, width, height } = firstRunFigures[image];
  return (
    <figure className="firstrun-figure">
      <img src={src} width={width} height={height} alt={alt} loading="lazy" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function FirstRunCaseStudy() {
  const { locale } = useLocale();
  const { term, headline, lead, research, design, test, iteration, next } = firstRunCaseStudy[locale];
  const [setup, failure] = iteration.comparisons;

  return (
    <article className="firstrun-study">
      <header>
        <p className="firstrun-term">{term}</p>
        <h3>{headline}</h3>
        <p className="firstrun-lead">{lead}</p>
      </header>

      <section>
        <h4>{research.heading}</h4>
        {research.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <CaseStudyFigure image="system" {...research.figure} />
      </section>

      <section>
        <h4>{design.heading}</h4>
        <p>{design.intro}</p>
        <dl className="firstrun-steps">
          {design.steps.map(({ title, text }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <CaseStudyFigure image="maintainer" {...design.figure} />
      </section>

      <section>
        <h4>{test.heading}</h4>
        <p>{test.intro}</p>
        <dl className="firstrun-results">
          {test.outcomes.map(({ label, result }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{result}</dd>
            </div>
          ))}
        </dl>
        <p>{test.limitation}</p>
      </section>

      <section>
        <h4>{iteration.heading}</h4>
        <div className="firstrun-iteration">
          <h5>{setup.title}</h5>
          <p>{setup.text}</p>
          <div className="firstrun-comparison">
            <CaseStudyFigure image="startBefore" {...setup.before} />
            <CaseStudyFigure image="startAfter" {...setup.after} />
          </div>
        </div>
        <div className="firstrun-iteration">
          <h5>{failure.title}</h5>
          <p>{failure.text}</p>
          <div className="firstrun-comparison">
            <CaseStudyFigure image="errorBefore" {...failure.before} />
            <CaseStudyFigure image="errorAfter" {...failure.after} />
          </div>
        </div>
      </section>

      <section>
        <h4>{next.heading}</h4>
        <p>{next.text}</p>
      </section>
    </article>
  );
}
