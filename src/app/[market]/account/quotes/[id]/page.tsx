import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { formatDay } from "@/components/order-detail";
import { QuoteThread } from "@/components/quote-thread";
import { VAT_RATE } from "@/content/shipping";
import { fmt, shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS, type MarketCode } from "@/lib/markets";
import { formatMinor } from "@/lib/money";
import { respondToQuote } from "@/lib/quote-actions";
import { quoteBundle } from "@/lib/quotes";
import { companyFor, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Quote", robots: { index: false, follow: false } };
export const instant = false;

export default async function QuoteDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const { id } = await params;
  const { error } = await searchParams;
  const user = await requireUser(undefined, { login: `/${market}/account/login/?next=/${market}/account/quotes/${id}/` });
  const bundle = await quoteBundle(id);
  if (!bundle || bundle.quote.userId !== user.id) notFound();
  const q = bundle.quote;
  const qm = q.market as MarketCode;
  const money = (n: number) => formatMinor(n, q.currency, m.hreflang);
  const tax = Math.round(bundle.subtotal * VAT_RATE[qm]);
  const trade = await companyFor(user.id, "trade");
  const addr = trade?.address;

  return (
    <div className="container section narrow">
      <p className="eyebrow">
        <Link href={`/${market}/account/quotes/`}>← {s.quotesTitle}</Link>
      </p>
      <div className="order-head">
        <div>
          <h1>{fmt(s.quote, { n: q.number })}</h1>
          <p className="muted">
            {formatDay(q.createdAt, m.hreflang)}
            {q.validUntil && q.status === "quoted" && ` · ${fmt(s.validUntil, { date: formatDay(q.validUntil, m.hreflang) })}`}
          </p>
        </div>
        <span className={`status-pill status-${q.status}`}>{s.quoteStatus[q.status]}</span>
      </div>

      {bundle.lines.length > 0 && (
        <div className="order-detail">
          <table className="order-items">
            <tbody>
              {bundle.lines.map((l) => (
                <tr key={l.id}>
                  <td>
                    <strong>{l.description}</strong>
                  </td>
                  <td className="num">× {l.qty}</td>
                  <td className="num">{l.unitMinor != null ? money(l.unitMinor * l.qty) : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {q.status !== "new" && q.status !== "assigned" && (
            <dl className="totals">
              <div>
                <dt>{s.subtotal}</dt>
                <dd>{money(bundle.subtotal)}</dd>
              </div>
              {tax > 0 && (
                <div>
                  <dt>{s.tax}</dt>
                  <dd>{money(tax)}</dd>
                </div>
              )}
              <div className="totals-total">
                <dt>{s.total}</dt>
                <dd>{money(bundle.subtotal + tax)}</dd>
              </div>
            </dl>
          )}
        </div>
      )}

      {q.status === "quoted" && (
        <form action={respondToQuote} className="form panel accept-form">
          <input type="hidden" name="quoteId" value={q.id} />
          <h2>{s.shipTo}</h2>
          {error === "address" && <p className="form-alert">{s.errors.invalid}</p>}
          <div className="field">
            <label htmlFor="name">{s.fullName}</label>
            <input id="name" name="name" required defaultValue={user.name} autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="line1">{s.line1}</label>
            <input id="line1" name="line1" required defaultValue={addr?.line1} autoComplete="address-line1" />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="city">{s.city}</label>
              <input id="city" name="city" required defaultValue={addr?.city} autoComplete="address-level2" />
            </div>
            <div className="field">
              <label htmlFor="postcode">{s.postcode}</label>
              <input id="postcode" name="postcode" required defaultValue={addr?.postcode} autoComplete="postal-code" />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="phone">{s.phone}</label>
              <input id="phone" name="phone" required defaultValue={trade?.phone ?? ""} autoComplete="tel" />
            </div>
            <div className="field">
              <label htmlFor="poRef">{s.poRef}</label>
              <input id="poRef" name="poRef" />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" name="decision" value="accept" className="button button-honey">
              {s.acceptQuote}
            </button>
            <button type="submit" name="decision" value="decline" className="button button-outline" formNoValidate>
              {s.declineQuote}
            </button>
          </div>
        </form>
      )}

      <QuoteThread bundle={bundle} labels={{ reply: s.reply, send: s.send }} canReply={!["accepted", "declined", "expired"].includes(q.status)} />
    </div>
  );
}
