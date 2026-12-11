import Link from "next/link";
import { assignQuote, priceQuote } from "@/lib/quote-actions";
import type { QuoteBundle } from "@/lib/quotes";
import { formatMinor } from "@/lib/money";
import { QuoteThread } from "./quote-thread";

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/** Portal view of a quote: price lines, add extras, send to the buyer, message. */
export function QuoteWorkbench({
  bundle,
  makers,
}: {
  bundle: QuoteBundle;
  /** Present for admins, who can reassign. */
  makers?: { id: string; name: string }[];
}) {
  const q = bundle.quote;
  const editable = ["new", "assigned", "quoted"].includes(q.status);
  const amount = (n: number | null) => (n == null ? "" : (n / 100).toFixed(2));
  return (
    <div className="workbench">
      <div className="panel">
        <p>
          <strong>{q.contactName}</strong> · <a href={`mailto:${q.contactEmail}`}>{q.contactEmail}</a>
          {q.organisation && ` · ${q.organisation}`}
        </p>
        <p className="muted small">
          Market {q.market} · prices in {q.currency}, excluding VAT · received {date.format(q.createdAt)}
          {q.validUntil && ` · valid until ${date.format(q.validUntil)}`}
          {!q.userId && " · guest request: reply by email until email sending is connected"}
        </p>
        <span className={`status status-${q.status === "quoted" || q.status === "accepted" ? "approved" : "pending"}`}>{q.status}</span>
      </div>

      {makers && editable && (
        <form action={assignQuote} className="inline-form">
          <input type="hidden" name="quoteId" value={q.id} />
          <label htmlFor="maker">Manufacturer to price this</label>
          <select id="maker" name="manufacturerId" defaultValue={q.manufacturerId ?? ""}>
            <option value="">Unassigned (admin prices it)</option>
            {makers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <button type="submit" className="button button-outline button-sm">
            Assign
          </button>
        </form>
      )}

      <form action={priceQuote} className="form portal-form">
        <input type="hidden" name="quoteId" value={q.id} />
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Qty</th>
              <th scope="col">Unit price ({q.currency})</th>
              <th scope="col">Line</th>
            </tr>
          </thead>
          <tbody>
            {bundle.lines.map((l) => (
              <tr key={l.id}>
                <th scope="row">
                  {l.description}
                  {l.productId && <small>catalogue product</small>}
                </th>
                <td>{l.qty}</td>
                <td>
                  <label className="visually-hidden" htmlFor={`price_${l.id}`}>
                    Unit price
                  </label>
                  <input id={`price_${l.id}`} name={`price_${l.id}`} defaultValue={amount(l.unitMinor)} inputMode="decimal" disabled={!editable} />
                </td>
                <td className="num">{l.unitMinor != null ? formatMinor(l.unitMinor * l.qty, q.currency, "en-GB") : "–"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={3}>
                Subtotal
              </th>
              <td className="num">{formatMinor(bundle.subtotal, q.currency, "en-GB")}</td>
            </tr>
          </tfoot>
        </table>
        {editable && (
          <>
            <fieldset>
              <legend>Add a line (delivery, branding, extra items)</legend>
              <div className="field-row three">
                <div className="field">
                  <label htmlFor="extra_desc">Description</label>
                  <input id="extra_desc" name="extra_desc" />
                </div>
                <div className="field">
                  <label htmlFor="extra_qty">Qty</label>
                  <input id="extra_qty" name="extra_qty" type="number" min={1} defaultValue={1} />
                </div>
                <div className="field">
                  <label htmlFor="extra_price">Unit price</label>
                  <input id="extra_price" name="extra_price" inputMode="decimal" />
                </div>
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="message">Message to the buyer (optional)</label>
              <textarea id="message" name="message" rows={3} />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="validDays">Valid for (days)</label>
                <input id="validDays" name="validDays" type="number" min={1} max={120} defaultValue={30} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="button button-outline">
                Save prices
              </button>
              <button type="submit" name="send" value="1" className="button button-dark">
                Send quote to buyer
              </button>
            </div>
            <p className="field-hint">The quote is sent only when every line has a price.</p>
          </>
        )}
      </form>

      <h2>Messages</h2>
      <QuoteThread bundle={bundle} labels={{ reply: "Write to the buyer", send: "Send" }} canReply={!!q.userId && editable} />
    </div>
  );
}

export function QuoteTable({ rows, base }: { rows: QuoteBundle["quote"][]; base: string }) {
  if (!rows.length) return <p className="empty-note">No quote requests yet.</p>;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Quote</th>
            <th scope="col">From</th>
            <th scope="col">Market</th>
            <th scope="col">Received</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((q) => (
            <tr key={q.id}>
              <th scope="row">
                <Link href={`${base}${q.id}/`}>Quote {q.number}</Link>
                <small>{q.message.slice(0, 90)}</small>
              </th>
              <td>
                {q.contactName}
                <small>{q.organisation}</small>
              </td>
              <td>{q.market}</td>
              <td>{date.format(q.createdAt)}</td>
              <td>
                <span className={`status status-${q.status === "quoted" || q.status === "accepted" ? "approved" : q.status === "declined" || q.status === "expired" ? "rejected" : "pending"}`}>
                  {q.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
