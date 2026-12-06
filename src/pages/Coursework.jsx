import { ArrowDownRight, BarChart3, Code2, Sigma } from "lucide-react";
import { courses } from "../data/coursework";
import { useLocale } from "../lib/locale";

const groups = [
  { department: "CMSC", Icon: Code2 },
  { department: "MATH", Icon: Sigma },
  { department: "STAT", Icon: BarChart3 },
].map((group) => ({
  ...group,
  id: group.department.toLowerCase(),
  courses: courses.filter((course) => course.department === group.department),
}));

export const Coursework = () => {
  const { copy: { coursework }, locale } = useLocale();

  return (
    <div className="coursework-page">
      <div className="coursework-overview">
        <header className="panel now-intro coursework-intro">
          <h1>{coursework.heading}</h1>
          <p>{coursework.intro}</p>
        </header>
        <nav className="coursework-nav" aria-label={coursework.departmentsLabel}>
          {groups.map(({ department, Icon, id, courses: subjectCourses }) => (
            <a className="panel coursework-jump" key={id} href={`#${id}`} data-department={id}>
              <span className="coursework-jump-top">
                <Icon size={20} aria-hidden="true" />
                <ArrowDownRight size={16} aria-hidden="true" />
              </span>
              <span className="coursework-jump-name">{coursework.departments[department]}</span>
              <span className="coursework-jump-count">{coursework.courseCount.replace("{count}", subjectCourses.length)}</span>
            </a>
          ))}
        </nav>
      </div>
      <div className="coursework-subjects">
        {groups.map(({ department, id, courses: subjectCourses }) => (
          <section className={`coursework-group coursework-group-${id}`} key={id} aria-labelledby={id} data-department={id}>
            <h2 id={id} className="panel-title">{coursework.departments[department]}</h2>
            <div className="coursework-grid">
              {subjectCourses.map((course) => {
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
    </div>
  );
};
