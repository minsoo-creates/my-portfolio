import { courses } from "../data/coursework";
import { useLocale } from "../lib/locale";

const departments = ["CMSC", "MATH", "STAT"];

export const Coursework = () => {
  const { copy: { coursework }, locale } = useLocale();

  return (
    <div className="coursework-page">
      <header className="now-intro">
        <h1>{coursework.heading}</h1>
        <p>{coursework.intro}</p>
      </header>
      <nav className="coursework-nav" aria-label={coursework.departmentsLabel}>
        {departments.map((department) => (
          <a className="site-button site-button-outline" key={department} href={`#${department.toLowerCase()}`}>
            {coursework.departments[department]}
          </a>
        ))}
      </nav>
      {departments.map((department) => (
        <section className="coursework-group" key={department} aria-labelledby={department.toLowerCase()}>
          <h2 id={department.toLowerCase()} className="panel-title">{coursework.departments[department]}</h2>
          <div className="coursework-grid">
            {courses.filter((course) => course.department === department).map((course) => {
              const { title, overview, learned } = course[locale];
              const metadata = [coursework.terms[course.term], coursework.statuses[course.status]].filter(Boolean);

              return (
                <article className="panel coursework-card" key={course.code} aria-labelledby={course.code}>
                  <div className="coursework-meta">
                    <span className="coursework-code">{course.code}</span>
                    <span>{metadata.join(" · ")}</span>
                  </div>
                  <h3 id={course.code}>{title}</h3>
                  <p>{overview}</p>
                  <div className="coursework-learning">
                    <h4>{coursework.learned}</h4>
                    <p>{learned}</p>
                  </div>
                  <a className="quiet-link coursework-source" href={course.source}
                    aria-label={`${course.code} ${coursework.official}`}>
                    {coursework.official}
                  </a>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
