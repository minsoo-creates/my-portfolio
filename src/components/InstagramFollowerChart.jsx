import { useEffect, useState } from "react";
import { useLocale } from "../lib/locale";

const dayFormats = {
  en: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }),
  ko: new Intl.DateTimeFormat("ko-KR", { weekday: "narrow", timeZone: "UTC" }),
};
const compactDayFormat = new Intl.DateTimeFormat("en-US", { weekday: "narrow", timeZone: "UTC" });
const dateFormats = {
  en: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", weekday: "long", timeZone: "UTC" }),
  ko: new Intl.DateTimeFormat("ko-KR", { month: "short", day: "numeric", weekday: "long", timeZone: "UTC" }),
};

export const InstagramFollowerChart = () => {
  const { copy: { instagram: copy }, locale } = useLocale();
  const [days, setDays] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;

    async function refresh() {
      if (loading || document.hidden) return;
      loading = true;
      try {
        const response = await fetch("/.netlify/functions/instagram-daily", { signal: controller.signal });
        if (!response.ok) {
          if (!controller.signal.aborted) setUnavailable(true);
          return;
        }
        const { days } = await response.json();
        if (!controller.signal.aborted && Array.isArray(days) && days.length === 7 &&
            days.every(({ date }) => /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)))) {
          setDays(days);
          setUnavailable(false);
        }
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      } finally {
        loading = false;
      }
    }

    refresh();
    const refreshTimer = window.setInterval(refresh, 15 * 60 * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(refreshTimer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  if (!days) {
    return unavailable ? (
      <figure className="instagram-daily">
        <figcaption>{copy.daily}</figcaption>
        <p>{copy.dailyFeedUnavailable}</p>
      </figure>
    ) : null;
  }
  const formatChange = new Intl.NumberFormat(locale, { signDisplay: "exceptZero" });
  const changes = days.map(({ change }) => Number.isSafeInteger(change) ? change : 0);
  const high = Math.max(0, ...changes);
  const low = Math.min(0, ...changes);
  const span = high - low || 1;
  const baseline = -low / span * 100;

  return (
    <figure className="instagram-daily">
      <figcaption>{copy.daily}</figcaption>
      <ol>
        {days.map(({ date, change }) => {
          const hasChange = Number.isSafeInteger(change);
          const value = hasChange ? formatChange.format(change) : "–";
          const title = `${dateFormats[locale].format(new Date(date))}: ${hasChange ? value : copy.dailyUnavailable}`;
          const height = hasChange ? Math.abs(change) / span * 100 : 0;
          return (
            <li key={date} title={title}>
              <span className="sr-only">{title}</span>
              <span className="instagram-day-value" aria-hidden="true">{value}</span>
              <div className="instagram-day-track" aria-hidden="true">
                {hasChange && (
                  <span
                    className={change < 0 ? "instagram-day-bar is-negative" : "instagram-day-bar"}
                    style={{ "--bar-base": `${change < 0 ? baseline - height : baseline}%`, "--bar-height": `${height}%` }}
                  />
                )}
              </div>
              <time dateTime={date} aria-hidden="true">
                {locale === "en" ? (
                  <>
                    <span className="instagram-day-label">{dayFormats.en.format(new Date(date))}</span>
                    <span className="instagram-day-label-compact">{compactDayFormat.format(new Date(date))}</span>
                  </>
                ) : dayFormats.ko.format(new Date(date))}
              </time>
            </li>
          );
        })}
      </ol>
    </figure>
  );
};
