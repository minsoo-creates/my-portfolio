import { BarChart3, Code2, Sigma } from "lucide-react";
import { courses } from "../data/coursework";
import { useLocale } from "../lib/locale";

const seasons = ["winter", "spring", "summer", "fall"];
const standaloneTerm = "fall2023";
const maxCoursesPerRow = 6;

const termRank = (term) => Number(term.slice(-4)) * seasons.length + seasons.indexOf(term.slice(0, -4));

const coursesByTerm = new Map();
for (const course of courses) {
  if (!course.term || course.status === "ap") continue;
  if (!coursesByTerm.has(course.term)) coursesByTerm.set(course.term, []);
  coursesByTerm.get(course.term).push(course);
}

const semesters = [...coursesByTerm]
  .sort(([left], [right]) => termRank(right) - termRank(left))
  .map(([id, courses]) => ({ id, courses }));

const scheduledCourses = semesters.flatMap((semester) => semester.courses);
const departmentCards = [
  { department: "CMSC", Icon: Code2 },
  { department: "MATH", Icon: Sigma },
  { department: "STAT", Icon: BarChart3 },
].map(({ department, Icon }) => ({
  department,
  Icon,
  count: scheduledCourses.filter((course) => course.department === department).length,
})).filter(({ count }) => count > 0);

const semesterRows = [];
for (const semester of semesters) {
  const row = semesterRows.at(-1);
  const canJoin = row?.length === 1
    && row[0].id !== standaloneTerm
    && semester.id !== standaloneTerm
    && row[0].courses.length + semester.courses.length <= maxCoursesPerRow;

  if (canJoin) row.push(semester);
  else semesterRows.push([semester]);
}

export const Coursework = () => {
  const { copy: { coursework }, locale } = useLocale();

  return (
    <div className="coursework-page">
      <div className="coursework-overview">
        <header className="panel now-intro coursework-intro">
          <div>
            <h1>{coursework.heading}</h1>
            <p>{coursework.intro}</p>
          </div>
          <img
            className="coursework-logo"
            src="/images/umd logo.svg"
            alt=""
            width="96"
            height="96"
          />
        </header>
        <ul className="coursework-subjects" aria-label={coursework.departmentsLabel}>
          {departmentCards.map(({ department, Icon, count }) => (
            <li
              className="panel coursework-subject-card"
              key={department}
              data-department={department.toLowerCase()}
            >
              <Icon className="coursework-subject-icon" size={22} aria-hidden="true" />
              <span className="coursework-subject-name">{coursework.departments[department]}</span>
              <span className="coursework-subject-count">
                {count === 1 ? coursework.singleCourse : coursework.courseCount.replace("{count}", count)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="coursework-semesters">
        {semesterRows.map((row) => (
          <div
            className="coursework-row"
            key={row[0].id}
            style={{ "--row-columns": row.reduce((total, semester) => total + semester.courses.length, 0) }}
          >
            {row.map(({ id, courses: termCourses }) => (
              <section
                className="coursework-semester"
                key={id}
                aria-labelledby={id}
                style={{ "--term-columns": termCourses.length }}
              >
                <h2 id={id} className="panel-title">{coursework.terms[id] ?? id}</h2>
                <div className="coursework-grid" role="group" aria-labelledby={id} tabIndex={0}>
                  {termCourses.map((course) => {
                    const { title, overview, learned } = course[locale];
                    const status = coursework.statuses[course.status];
                    return (
                      <article
                        className="panel coursework-card"
                        key={course.code}
                        id={course.code}
                        aria-labelledby={`${course.code}-title`}
                        data-department={course.department.toLowerCase()}
                      >
                        <div className="coursework-meta">
                          <span className="coursework-code">{course.code}</span>
                          {status && <span>{status}</span>}
                        </div>
                        <h3 id={`${course.code}-title`} className="coursework-card-title">{title}</h3>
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
        ))}
      </div>
    </div>
  );
};
