import type { ProductionStatus } from "@/db/schema";
import type { OrderBundle } from "@/lib/orders";
import { fmt, type ShopText } from "@/lib/i18n-shop";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { formatMinor } from "@/lib/money";

const STAGES: ProductionStatus[] = ["received", "cutting", "sewing", "quality_check", "ready", "dispatched"];

export function formatDay(d: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(d);
}

/** One order as the buyer sees it: lines, totals, dispatches and made-to-measure progress. */
export function OrderDetail({ bundle, s, market }: { bundle: OrderBundle; s: ShopText; market: MarketCode }) {
  const { order: o, items, shipments, jobs } = bundle;
  const locale = MARKETS[market].hreflang;
  const money = (n: number) => formatMinor(n, o.currency, locale);
  return (
    <div className="order-detail">
      <div className="order-head">
        <div>
          <h2>{fmt(s.order, { n: o.number })}</h2>
          <p className="muted">{fmt(s.placed, { date: formatDay(o.createdAt, locale) })}</p>
        </div>
        <span className={`status-pill status-${o.status}`}>{s.status[o.status]}</span>
      </div>
      {o.paymentMethod === "invoice" && o.invoiceDueAt && !o.paidAt && (
        <p className="trade-note">{fmt(s.invoiceDue, { date: formatDay(o.invoiceDueAt, locale) })}</p>
      )}

      <table className="data-table order-items">
        <caption className="visually-hidden">{s.items}</caption>
        <tbody>
          {items.map((i) => {
            const job = jobs.find((j) => j.orderItemId === i.id);
            return (
              <tr key={i.id}>
                <td>
                  <strong>{i.name}</strong>
                  {i.measurements && (
                    <small className="muted block">
                      {Object.entries(i.measurements)
                        .map(([k, v]) => `${s.measurements[k as keyof typeof s.measurements] ?? k} ${v}`)
                        .join(" · ")}
                    </small>
                  )}
                  {job && (
                    <ol className="stage-track" aria-label={s.production}>
                      {STAGES.map((st, n) => (
                        <li key={st} data-done={n <= STAGES.indexOf(job.status) || undefined} />
                      ))}
                    </ol>
                  )}
                </td>
                <td className="num">× {i.qty}</td>
                <td className="num">{money(i.unitMinor * i.qty)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <dl className="totals">
        <div>
          <dt>{s.subtotal}</dt>
          <dd>{money(o.subtotalMinor)}</dd>
        </div>
        <div>
          <dt>{s.delivery}</dt>
          <dd>{o.shippingMinor ? money(o.shippingMinor) : s.deliveryFree}</dd>
        </div>
        {o.channel === "b2b" && o.taxMinor > 0 && (
          <div>
            <dt>{s.tax}</dt>
            <dd>{money(o.taxMinor)}</dd>
          </div>
        )}
        <div className="totals-total">
          <dt>{s.total}</dt>
          <dd>{money(o.totalMinor)}</dd>
        </div>
      </dl>

      {shipments.length > 0 && (
        <div>
          <h3>{s.shipments}</h3>
          <ul className="plain-list">
            {shipments.map((sh) => (
              <li key={sh.id}>
                {formatDay(sh.shippedAt, locale)}
                {sh.trackingNumber && ` · ${fmt(s.tracking, { carrier: sh.carrier ?? "", number: sh.trackingNumber })}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
