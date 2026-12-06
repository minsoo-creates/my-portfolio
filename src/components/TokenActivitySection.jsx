import { Activity } from "lucide-react";
import snapshot from "../data/codexUsage.json";
import { useLocale } from "../lib/locale";

const weekCount = 20;
const dayMs = 86_400_000;
const lastDay = new Date(`${snapshot.asOf}T00:00:00Z`);
const updatedOn = new Date(`${snapshot.updatedOn}T00:00:00Z`);
const lastWeekStart = lastDay.getTime() - ((lastDay.getUTCDay() + 6) % 7) * dayMs;
const start = lastWeekStart - (weekCount - 1) * 7 * dayMs;
const tokensByDay = new Map(snapshot.days.map(({ date, tokens }) => [date, tokens]));
const days = Array.from({ length: weekCount * 7 }, (_, index) => {
  const time = new Date(start + index * dayMs);
  const date = time.toISOString().slice(0, 10);
  return { time, date, tokens: tokensByDay.get(date), future: time > lastDay };
});
const total = days.reduce((sum, day) => sum + (day.tokens ?? 0), 0);
const peak = Math.max(1, ...days.map((day) => day.tokens ?? 0));

const weeks = Array.from({ length: weekCount }, (_, column) => days[column * 7]);
const months = weeks
  .map(({ time }, column) => ({ time, column }))
  .filter(({ time, column }) => column === 0 || time.getUTCMonth() !== weeks[column - 1].time.getUTCMonth());

export const TokenActivitySection = () => {
  const { locale, copy: { tokenActivity: copy } } = useLocale();
  const number = new Intl.NumberFormat(locale);
  const compactNumber = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const monthName = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const dateName = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <section id="token-activity" className="panel token-activity-panel" aria-labelledby="token-activity-title">
      <div className="panel-heading">
        <h2 id="token-activity-title" className="panel-title">{copy.heading}</h2>
        <Activity className="widget-icon" aria-hidden="true" />
      </div>
      <div className="token-activity-total">
        <strong title={number.format(total)}>{compactNumber.format(total)}</strong>
        <span>{copy.period}</span>
      </div>
      <div className="token-activity-months" aria-hidden="true">
        {months.map(({ time, column }) => (
          <span key={time.toISOString()} style={{ gridColumn: column + 1 }}>{monthName.format(time)}</span>
        ))}
      </div>
      <div className="token-activity-grid" role="img" aria-label={copy.chart}>
        {days.map(({ date, time, tokens, future }) => (
          <span
            key={date}
            className="token-activity-day"
            data-level={tokens ? Math.ceil(4 * Math.sqrt(tokens / peak)) : 0}
            data-future={future || undefined}
            title={future ? undefined : `${dateName.format(time)} · ${tokens === undefined ? copy.noRecord : copy.tokens.replace("{count}", number.format(tokens))}`}
          />
        ))}
      </div>
      <p className="token-activity-updated">{copy.updated.replace("{date}", dateName.format(updatedOn))}</p>
    </section>
  );
};
