/* eslint-disable react/prop-types -- The component props are documented with JSDoc. */
import { ChartNoAxesCombined } from "lucide-react";
import { useLocale } from "../lib/locale";

const chartWidth = 300;
const chartHeight = 70;

/** @typedef {{ date: string, views: number | null }} ViewDay */

/** @param {{ days: ViewDay[], label: string, formatDate: (date: string) => string, formatViews: (count: number) => string }} props */
function WebsiteViewsChart({ days, label, formatDate, formatViews }) {
  const max = Math.max(1, ...days.map(({ views }) => views ?? 0));
  const points = days.flatMap(({ date, views }, index) => views === null ? [] : [{
    date,
    views,
    x: 10 + index * (chartWidth - 20) / (days.length - 1),
    y: 8 + (1 - views / max) * (chartHeight - 20),
  }]);
  const line = points.map(({ x, y }) => x + "," + y).join(" ");
  const first = points[0];
  const last = points.at(-1);

  if (!first) return null;

  return (
    <div className="website-views-chart" role="group" aria-label={label}>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="website-views-fill" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.21" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.025" />
          </linearGradient>
        </defs>
        {points.length > 1 && (
          <>
            <polygon points={`${first.x},${chartHeight} ${line} ${last.x},${chartHeight}`}
              fill="url(#website-views-fill)" />
            <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {points.map(({ date, views, x, y }) => {
        const description = `${formatDate(date)}: ${formatViews(views)}`;
        const tooltipSide = x < chartWidth / 3 ? "start" : x > chartWidth * 2 / 3 ? "end" : undefined;
        return (
          <span
            key={date}
            className="website-views-point"
            data-single={points.length === 1 || undefined}
            data-tooltip-side={tooltipSide}
            style={{ left: (x / chartWidth) * 100 + "%", top: (y / chartHeight) * 100 + "%" }}
            role="img"
            aria-label={description}
            tabIndex={0}
          >
            <span className="website-views-tooltip" aria-hidden="true">{description}</span>
          </span>
        );
      })}
    </div>
  );
}

/** @param {{ data?: { days: ViewDay[], preview?: boolean } | null }} props */
export function WebsiteViewsSection({ data }) {
  const { locale, copy: { websiteViews: copy } } = useLocale();
  const number = new Intl.NumberFormat(locale);
  const dates = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const yesterday = data ? data.days.at(-1)?.views ?? 0 : undefined;

  return (
    <section className="panel website-views-panel" aria-labelledby="website-views-title">
      <div className="panel-heading">
        <h2 id="website-views-title" className="panel-title">{copy.heading}</h2>
        <ChartNoAxesCombined className="widget-icon" aria-hidden="true" />
      </div>
      <div className="website-views-total">
        <strong>{yesterday === undefined ? "—" : number.format(yesterday)}</strong>
        <span className="quiet">{data?.preview ? copy.preview : copy.period}</span>
      </div>
      {data
        ? <WebsiteViewsChart days={data.days} label={copy.chart}
            formatViews={(count) => (count === 1 ? copy.oneView : copy.viewCount).replace("{count}", number.format(count))}
            formatDate={(date) => dates.format(new Date(date + "T00:00:00Z"))} />
        : <p className="quiet website-views-status">{data === null ? copy.unavailable : copy.loading}</p>}
    </section>
  );
}
