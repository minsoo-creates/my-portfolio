import { Activity } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import fallback from "../data/codexUsage.json";
import { completedTokenActivity, parseTokenActivitySnapshot } from "../data/tokenActivity.mjs";
import { useLocale } from "../lib/locale";

const compactWeeks = 20;
const dayMs = 86_400_000;
const weekMs = 7 * dayMs;
const historyWidths = [
  [1920, 44], [1600, 36], [1280, 32], [1040, 26],
  // In the two-column layout, the token card has the full page width.
  [900, 40], [768, 32], [640, 26], [600, 24],
];

function displayWeeks() {
  return historyWidths.find(([width]) => window.innerWidth >= width)?.[1] ?? compactWeeks;
}

function activityGrid(snapshot, maxWeeks) {
  const lastDay = new Date(`${snapshot.lastDate}T00:00:00Z`);
  const updatedOn = new Date(`${snapshot.updatedOn}T00:00:00Z`);
  const lastWeekStart = lastDay.getTime() - lastDay.getUTCDay() * dayMs;
  const oldestDay = new Date((snapshot.days[0]?.date ?? snapshot.lastDate) + "T00:00:00Z").getTime();
  const recordedWeeks = 1 + Math.ceil((lastWeekStart - oldestDay) / weekMs);
  const weekCount = Math.min(maxWeeks, Math.max(compactWeeks, recordedWeeks));
  const start = lastWeekStart - (weekCount - 1) * weekMs;
  const tokensByDay = new Map(snapshot.days.map(({ date, tokens }) => [date, tokens]));
  const dayCount = (lastDay.getTime() - start) / dayMs + 1;
  const days = Array.from({ length: dayCount }, (_, index) => {
    const time = new Date(start + index * dayMs);
    const date = time.toISOString().slice(0, 10);
    return { time, date, tokens: tokensByDay.get(date) };
  });
  const total = days.reduce((sum, day) => sum + (day.tokens ?? 0), 0);
  const busiestDay = days.reduce((highest, day) => {
    if (day.tokens === undefined) return highest;
    return !highest || day.tokens >= highest.tokens ? day : highest;
  }, null);
  const peak = Math.max(1, busiestDay?.tokens ?? 0);

  const weeks = Array.from({ length: weekCount }, (_, column) => days[column * 7]);
  const months = weeks
    .map(({ time }, column) => ({ time, column }))
    .filter(({ time, column }) => column === 0 || time.getUTCMonth() !== weeks[column - 1].time.getUTCMonth());
  return { days, total, peak, busiestDay, months, updatedOn, weekCount };
}

export const TokenActivitySection = () => {
  const { locale, copy: { tokenActivity: copy } } = useLocale();
  const [snapshot, setSnapshot] = useState(fallback);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [maxWeeks, setMaxWeeks] = useState(displayWeeks);
  const completed = completedTokenActivity(snapshot);
  const { days, total, peak, busiestDay, months, updatedOn, weekCount } = activityGrid(completed, maxWeeks);
  const monthLabels = useRef(null);
  const [visibleMonths, setVisibleMonths] = useState([]);

  useLayoutEffect(() => {
    const row = monthLabels.current;
    const labels = Array.from(row.children);
    const gap = 8;

    function fitLabels() {
      const bounds = row.getBoundingClientRect();
      let nextLeft = bounds.right + gap;
      const visible = [];

      for (let index = labels.length - 1; index >= 0; index--) {
        const label = labels[index].getBoundingClientRect();
        if (label.left >= bounds.left && label.width > 0 && label.right + gap <= nextLeft) {
          visible.push(index);
          nextLeft = label.left;
        }
      }

      setVisibleMonths((previous) => previous.length === visible.length &&
        previous.every((index, position) => index === visible[position]) ? previous : visible);
    }

    fitLabels();
    const observer = new ResizeObserver(fitLabels);
    observer.observe(row);
    labels.forEach((label) => observer.observe(label));
    return () => observer.disconnect();
  }, [locale, completed.lastDate, weekCount]);


  useEffect(() => {
    function resizeCalendar() {
      setMaxWeeks(displayWeeks());
      setHoveredCell(null);
    }
    window.addEventListener("resize", resizeCalendar);
    return () => window.removeEventListener("resize", resizeCalendar);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/.netlify/functions/token-activity", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        const current = parseTokenActivitySnapshot(data?.snapshot);
        if (!controller.signal.aborted && current && current.asOf >= fallback.asOf) setSnapshot(current);
      })
      .catch(() => {}); // Keep the bundled snapshot when the live feed is unavailable.
    return () => controller.abort();
  }, []);

  const number = new Intl.NumberFormat(locale);
  const compactNumber = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const monthName = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const dateName = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const tooltipDate = new Intl.DateTimeFormat(locale, {
    year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
  });

  function showDay(event, date) {
    if (event.pointerType === "touch") return;
    const cell = event.currentTarget;
    setHoveredCell({
      date,
      x: cell.offsetLeft + cell.offsetWidth / 2,
      y: cell.offsetTop,
    });
  }

  const hoveredDay = hoveredCell && days.find(({ date }) => date === hoveredCell.date);
  const tooltip = hoveredDay && (hoveredDay.tokens === undefined
    ? copy.noRecord
    : copy.tokens.replace("{count}", compactNumber.format(hoveredDay.tokens)));

  return (
    <section id="token-activity" className="panel token-activity-panel" aria-labelledby="token-activity-title">
      <div className="panel-heading">
        <h2 id="token-activity-title" className="panel-title">{copy.heading}</h2>
        <Activity className="widget-icon" aria-hidden="true" />
      </div>
      <div className="token-activity-summary">
        <div className="token-activity-total">
          <strong title={number.format(total)}>{compactNumber.format(total)}</strong>
          <span>{copy.period.replace("{weeks}", number.format(weekCount))}</span>
        </div>
        {busiestDay && (
          <div className="token-activity-peak">
            <span>{copy.busiestDay}</span>
            <div>
              <strong title={copy.tokens.replace("{count}", number.format(busiestDay.tokens))}>
                {compactNumber.format(busiestDay.tokens)}
              </strong>
              <time dateTime={busiestDay.date}>{dateName.format(busiestDay.time)}</time>
            </div>
          </div>
        )}
      </div>
      <div className="token-activity-calendar" style={{ "--token-week-count": weekCount }}>
        <div className="token-activity-months" ref={monthLabels} aria-hidden="true">
          {months.map(({ time, column }, index) => (
            <span
              key={time.toISOString()}
              style={{ gridColumn: column + 1 }}
              data-obscured={!visibleMonths.includes(index) || undefined}
            >
              {monthName.format(time)}
            </span>
          ))}
        </div>
        <div className="token-activity-grid" role="img" aria-label={copy.chart.replace("{weeks}", number.format(weekCount))}>
          {days.map(({ date, tokens }) => (
            <span
              key={date}
              className="token-activity-day"
              data-level={tokens ? Math.ceil(4 * Math.sqrt(tokens / peak)) : 0}
              onPointerEnter={(event) => showDay(event, date)}
              onPointerLeave={() => setHoveredCell(null)}
            />
          ))}
          {hoveredDay && (
            <span
              className="token-activity-tooltip"
              style={{ "--tooltip-x": hoveredCell.x + "px", top: hoveredCell.y }}
              aria-hidden="true"
            >
              {tooltipDate.format(hoveredDay.time)}: {tooltip}
            </span>
          )}
        </div>
      </div>
      <p className="token-activity-updated">{copy.updated.replace("{date}", dateName.format(updatedOn))}</p>
    </section>
  );
};
