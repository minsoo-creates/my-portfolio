import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "../lib/locale";

const monthFormats = {
  en: new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }),
  ko: new Intl.DateTimeFormat("ko-KR", { month: "short", year: "numeric", timeZone: "UTC" }),
};

export const PurchasesSection = () => {
  const { copy: { now }, locale } = useLocale();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/.netlify/functions/purchases", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data?.items)) setItems(data.items);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  if (!items.length) return null;

  return (
    <section className="panel now-activity" aria-labelledby="now-purchases">
      <span className="now-activity-icon"><ShoppingBag size={21} aria-hidden="true" /></span>
      <div className="now-activity-copy">
        <h2 id="now-purchases" className="panel-title">{now.purchases}</h2>
        <ul className="purchase-list">
          {items.map(({ name, month }, index) => (
            <li key={`${month}-${name}-${index}`}>
              <span>{name}</span>
              <time dateTime={month}>{monthFormats[locale].format(new Date(`${month}-01T00:00:00Z`))}</time>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
