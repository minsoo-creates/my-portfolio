/* eslint-disable react/prop-types -- The component props are documented with JSDoc. */
import { Activity } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import fallback from "../data/tokenUsage.json";
import { parseTokenActivitySnapshot, tokenActivityEasternDate } from "../data/tokenActivity.mjs";
import { useLocale } from "../lib/locale";

/** @typedef {typeof import("../data/copy").copyByLocale.en.tokenActivity} TokenCopy */
/** @typedef {{date: string, tokens: number}} TokenDay */

const weeks = 36;
const weekDays = 7;
const dayMs = 86_400_000;
const dayKeys = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -weekDays, ArrowRight: weekDays };

function utcDay(date) {
  return new Date(date + "T00:00:00Z");
}

function activityGrid(entries, lastDate) {
  const lastDay = utcDay(lastDate);
  const start = lastDay.getTime() - (lastDay.getUTCDay() + (weeks - 1) * weekDays) * dayMs;
  const dayCount = (lastDay.getTime() - start) / dayMs + 1;
  const tokensByDay = new Map(entries.map(({ date, tokens }) => [date, tokens]));
  const days = Array.from({ length: dayCount }, (_, index) => {
    const time = new Date(start + index * dayMs);
    const date = time.toISOString().slice(0, 10);
    return { date, time, tokens: tokensByDay.get(date) };
  });

  let total = 0;
  let busiestDay = null;
  for (const day of days) {
    if (day.tokens === undefined) continue;
    total += day.tokens;
    if (!busiestDay || day.tokens >= busiestDay.tokens) busiestDay = day;
  }

  const weekStarts = Array.from({ length: weeks }, (_, column) => ({
    time: days[column * weekDays].time, column,
  }));
  const months = weekStarts.filter(({ time, column }) => column === 0 ||
    time.getUTCMonth() !== weekStarts[column - 1].time.getUTCMonth());

  return { days, total, busiestDay, months };
}

/** @param {{ copy: TokenCopy, locale: string, provider: "codex" | "claude", id: string, entries: TokenDay[], lastDate: string, updatedOn: string }} props */
function TokenActivityCard({ copy, locale, provider, id, entries, lastDate, updatedOn }) {
  const [activeDate, setActiveDate] = useState(null);
  const [focusedDate, setFocusedDate] = useState(null);
  const [hoveredDate, setHoveredDate] = useState(null);
  const [visibleMonths, setVisibleMonths] = useState([]);
  const calendar = useRef(null);
  const monthLabels = useRef(null);
  const grid = useRef(null);
  const tooltip = useRef(null);

  const { days, total, busiestDay, months } = useMemo(() => activityGrid(entries, lastDate), [entries, lastDate]);
  const peak = Math.max(1, busiestDay?.tokens ?? 0);
  const tabStop = days.some(({ date }) => date === activeDate)
    ? activeDate
    : (days.findLast(({ tokens }) => tokens !== undefined) ?? days.at(-1)).date;
  const selectedIndex = days.findIndex(({ date }) => date === (hoveredDate ?? focusedDate));
  const selectedDay = days[selectedIndex];

  const { number, compactNumber, monthName, dateName, tooltipDate } = useMemo(() => ({
    number: new Intl.NumberFormat(locale),
    compactNumber: new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }),
    monthName: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }),
    dateName: new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }),
    tooltipDate: new Intl.DateTimeFormat(locale, {
      year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
    }),
  }), [locale]);

  const dayLabels = useMemo(() => days.map((day) => {
    const count = day.tokens === undefined ? copy.noRecord : copy.tokens.replace("{count}", number.format(day.tokens));
    return tooltipDate.format(day.time) + ": " + count;
  }), [days, copy, number, tooltipDate]);

  useLayoutEffect(() => {
    const row = monthLabels.current;
    const labels = Array.from(row.children);
    const gap = 4;

    function fitLabels() {
      let nextLeft = row.clientWidth + gap;
      const visible = [];
      for (let index = labels.length - 1; index >= 0; index--) {
        const { offsetLeft, offsetWidth } = labels[index];
        if (offsetWidth > 0 && offsetLeft + offsetWidth + gap <= nextLeft) {
          visible.push(index);
          nextLeft = offsetLeft;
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
  }, [locale, lastDate]);

  useLayoutEffect(() => {
    if (selectedIndex < 0) return;
    const box = calendar.current;
    const cell = grid.current.children[selectedIndex];
    const popover = tooltip.current;

    function positionTooltip() {
      const centered = cell.offsetLeft + (cell.offsetWidth - popover.offsetWidth) / 2;
      const left = Math.max(0, Math.min(centered, box.clientWidth - popover.offsetWidth));
      popover.style.left = left + "px";
      popover.style.top = cell.offsetTop - popover.offsetHeight - 6 + "px";
    }

    positionTooltip();
    const observer = new ResizeObserver(positionTooltip);
    observer.observe(box);
    observer.observe(popover);
    return () => observer.disconnect();
  }, [selectedIndex, lastDate]);

  function moveFocus(event, index) {
    if (event.key === "Escape") {
      setFocusedDate(null);
      setHoveredDate(null);
      return;
    }

    let next;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = days.length - 1;
    else if (Object.hasOwn(dayKeys, event.key)) next = index + dayKeys[event.key];
    else return;

    event.preventDefault();
    const weekday = index % weekDays;
    if ((event.key === "ArrowUp" && weekday === 0) ||
        (event.key === "ArrowDown" && weekday === weekDays - 1)) return;

    grid.current.children[next]?.focus();
  }

  return (
    <section id={id} className="panel token-activity-panel" data-provider={provider} aria-labelledby={id + "-title"}>
      <div className="panel-heading">
        <h2 id={id + "-title"} className="panel-title">{copy.headings[provider]}</h2>
        <Activity className="widget-icon" aria-hidden="true" />
      </div>
      <div className="token-activity-summary">
        <div className="token-activity-total">
          <strong title={number.format(total)}>{compactNumber.format(total)}</strong>
          <span>{copy.period.replace("{weeks}", number.format(weeks))}</span>
        </div>
        <div className="token-activity-peak">
          <span>{copy.busiestDay}</span>
          {busiestDay ? (
            <div>
              <strong title={copy.tokens.replace("{count}", number.format(busiestDay.tokens))}>
                {compactNumber.format(busiestDay.tokens)}
              </strong>
              <time dateTime={busiestDay.date}>{dateName.format(busiestDay.time)}</time>
            </div>
          ) : <span>{copy.noRecord}</span>}
        </div>
      </div>
      <div className="token-activity-calendar" style={{ "--token-week-count": weeks }} ref={calendar}>
        <p id={id + "-hint"} className="sr-only">{copy.chartHint}</p>
        <div className="token-activity-months" ref={monthLabels} aria-hidden="true">
          {months.map(({ time, column }, index) => (
            <span key={column} style={{ gridColumn: column + 1 }}
              data-obscured={!visibleMonths.includes(index) || undefined}>
              {monthName.format(time)}
            </span>
          ))}
        </div>
        <div
          className="token-activity-grid"
          role="group"
          aria-label={copy.chart.replace("{weeks}", number.format(weeks))}
          aria-describedby={id + "-hint"}
          ref={grid}
          onPointerLeave={() => setHoveredDate(null)}
        >
          {days.map((day, index) => (
            <button
              key={day.date}
              type="button"
              className="token-activity-day"
              data-level={day.tokens ? Math.ceil(4 * Math.sqrt(day.tokens / peak)) : 0}
              tabIndex={day.date === tabStop ? 0 : -1}
              aria-label={dayLabels[index]}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setHoveredDate(day.date);
              }}
              onFocus={() => {
                setActiveDate(day.date);
                setFocusedDate(day.date);
                setHoveredDate(null);
              }}
              onBlur={() => setFocusedDate(null)}
              onClick={(event) => {
                event.currentTarget.focus();
                setFocusedDate(day.date);
              }}
              onKeyDown={(event) => moveFocus(event, index)}
            />
          ))}
        </div>
        {selectedDay && (
          <span className="token-activity-tooltip" ref={tooltip} aria-hidden="true">
            {tooltipDate.format(selectedDay.time)}: {selectedDay.tokens === undefined
              ? copy.noRecord
              : copy.tokens.replace("{count}", compactNumber.format(selectedDay.tokens))}
          </span>
        )}
      </div>
      <p className="token-activity-updated">{copy.updated.replace("{date}", dateName.format(utcDay(updatedOn)))}</p>
    </section>
  );
}

export const TokenActivitySection = () => {
  const { locale, copy: { tokenActivity: copy } } = useLocale();
  const [snapshot, setSnapshot] = useState(fallback);
  const today = tokenActivityEasternDate(new Date());
  const codexDays = useMemo(() => snapshot.days.filter(({ date }) => date < today), [snapshot, today]);
  const claude = snapshot.claude ?? fallback.claude;
  const lastCodexDate = codexDays.at(-1)?.date ?? "";
  const lastClaudeDate = claude.days.at(-1)?.date ?? "";
  const lastDate = (lastCodexDate > lastClaudeDate ? lastCodexDate : lastClaudeDate) || snapshot.updatedOn;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/.netlify/functions/token-activity", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        const current = parseTokenActivitySnapshot(data?.snapshot);
        if (controller.signal.aborted || !current) return;
        const newer = current.capturedAt
          ? current.capturedAt >= fallback.capturedAt
          : current.asOf > fallback.asOf;
        if (newer) setSnapshot(current);
      })
      .catch(() => {}); // Keep the bundled snapshot when the live feed is unavailable.
    return () => controller.abort();
  }, []);

  return (
    <>
      <TokenActivityCard copy={copy} locale={locale} provider="codex" id="token-activity"
        entries={codexDays} lastDate={lastDate} updatedOn={snapshot.updatedOn} />
      <TokenActivityCard copy={copy} locale={locale} provider="claude" id="claude-token-activity"
        entries={claude.days} lastDate={lastDate} updatedOn={snapshot.claude ? snapshot.updatedOn : fallback.updatedOn} />
    </>
  );
};
