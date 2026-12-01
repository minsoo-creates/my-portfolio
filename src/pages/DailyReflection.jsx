import { useLocale } from "../lib/locale";

const sources = import.meta.glob("../content/reflections/*.txt", {
  eager: true,
  import: "default",
  query: "?raw",
});
const dateFormats = {
  en: new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }),
  ko: new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeZone: "UTC" }),
};
const entries = new Map();

for (const [path, source] of Object.entries(sources)) {
  const filename = path.match(/\/(\d{4}-\d{2}-\d{2})\.(en|ko)\.txt$/);
  if (!filename) continue;

  const [, date, language] = filename;
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) continue;

  const [title, ...lines] = source.trim().split(/\r?\n/);
  const paragraphs = lines.join("\n").trim().split(/\n[ \t]*\n+/).map((paragraph) => paragraph.trim()).filter(Boolean);
  if (!title.trim() || !paragraphs.length) continue;

  const translations = entries.get(date) ?? {};
  translations[language] = { title: title.trim(), paragraphs, language };
  entries.set(date, translations);
}

const dates = [...entries.keys()].sort().reverse();

export const DailyReflection = () => {
  const { copy: { reflection }, locale } = useLocale();

  return (
    <div className="reflection-page">
      <header className="now-intro">
        <h1>{reflection.heading}</h1>
        <p>{reflection.intro}</p>
      </header>
      {dates.length ? (
        <div className="reflection-list">
          {dates.map((date) => {
            const translations = entries.get(date);
            const { title, paragraphs, language } = translations[locale] ?? translations.ko ?? translations.en;
            return (
              <article className="panel reflection-entry" id={`reflection-${date}`} key={date}>
                <time dateTime={date}>{dateFormats[locale].format(new Date(`${date}T00:00:00Z`))}</time>
                <div className="reflection-text" lang={language}>
                  <h2 className="panel-title">{title}</h2>
                  {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="panel reflection-empty">{reflection.empty}</p>
      )}
    </div>
  );
};
