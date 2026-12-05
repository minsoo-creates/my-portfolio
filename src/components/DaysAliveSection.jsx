import { Cake } from "lucide-react";
import { daysAliveAt } from "../data/age";
import { useLocale } from "../lib/locale";

export const DaysAliveSection = () => {
  const { copy, locale } = useLocale();
  const { totalDays, years, months, days } = daysAliveAt();
  const duration = [[years, "year"], [months, "month"], [days, "day"]].map(([value, unit]) =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(value),
  ).join(locale === "ko" ? " " : ", ");

  return (
    <section id="days-alive" className="panel days-alive-panel" aria-labelledby="days-alive-title">
      <div className="panel-heading">
        <h2 id="days-alive-title" className="panel-title">{copy.daysAlive}</h2>
        <Cake className="widget-icon" aria-hidden="true" />
      </div>
      <p className="days-alive-count">D+{new Intl.NumberFormat(locale).format(totalDays)}</p>
      <p className="days-alive-duration">{duration}</p>
    </section>
  );
};
