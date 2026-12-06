import { ShoppingBag } from "lucide-react";
import highlights from "../data/purchaseHighlights.json";
import { useLocale } from "../lib/locale";

const slots = ["purchase", "meal", "splurge"];

export function PurchasesSection() {
  const { copy: { purchases: copy }, locale } = useLocale();
  const monthFormat = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <section className="panel purchases-panel" aria-labelledby="purchases-title">
      <div className="panel-heading">
        <h2 id="purchases-title" className="panel-title">{copy.heading}</h2>
        <ShoppingBag className="widget-icon" aria-hidden="true" />
      </div>
      <dl className="purchase-highlights">
        {slots.map((slot) => {
          const item = highlights[slot];
          return (
            <div className="purchase-highlight" key={slot}>
              <dt>{copy[slot]}</dt>
              <dd>
                {item ? (
                  <>
                    <div className="purchase-highlight-summary">
                      <span>{item.name}</span>
                      <time dateTime={item.month}>{monthFormat.format(new Date(item.month + "-01T00:00:00Z"))}</time>
                    </div>
                    {item.description && <p className="purchase-highlight-description">{item.description}</p>}
                  </>
                ) : <span className="quiet" aria-label={copy.empty}>—</span>}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
