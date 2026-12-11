import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { CartRefresh } from "@/components/cart-badge";
import { Photo } from "@/components/photo";
import { getPage } from "@/content/pages";
import { loadCart } from "@/lib/cart";
import { fmt, shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { formatMinor } from "@/lib/money";
import { pagePath, productPath } from "@/lib/routes";
import { OrderTotals } from "@/components/order-totals";
import { removeCartLine, updateCartLine } from "./actions";

export const metadata: Metadata = { title: "Bag", robots: { index: false, follow: false } };

// Reads the cart cookie at request time.
export const instant = false;

export default async function CartPage() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const cart = await loadCart(market);
  const money = (n: number) => formatMinor(n, cart.currency, m.hreflang);
  const blocked = cart.lines.some((l) => !l.available || (!l.madeToMeasure && l.qty > l.stock));

  return (
    <div className="container section cart-page">
      <CartRefresh count={cart.count} />
      <h1>{s.bagTitle}</h1>
      {cart.lines.length === 0 ? (
        <div className="empty-state">
          <p>{s.bagEmpty}</p>
          <Link href={pagePath(getPage("bee-suits"), market)} className="button button-dark">
            {s.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-lines">
            {cart.lines.map((l) => (
              <li key={l.itemId} className="cart-line" data-unavailable={!l.available || undefined}>
                <Link href={productPath(market, l.slug)} className="cart-thumb">
                  <Photo name={l.photo} lang={m.lang} sizes="120px" decorative />
                </Link>
                <div className="cart-line-body">
                  <p className="cart-line-name">
                    <Link href={productPath(market, l.slug)}>{l.name}</Link>
                  </p>
                  <p className="muted small">
                    {l.size && `${s.size}: ${l.size}`}
                    {l.madeToMeasure && ` · ${s.madeToMeasure}`}
                  </p>
                  {l.measurements && (
                    <p className="muted small">
                      {Object.entries(l.measurements)
                        .map(([k, v]) => `${s.measurements[k as keyof typeof s.measurements] ?? k} ${v}`)
                        .join(" · ")}
                    </p>
                  )}
                  {!l.available && <p className="form-alert">{s.unavailable}</p>}
                  {l.available && !l.madeToMeasure && l.qty > l.stock && (
                    <p className="form-alert">{fmt(s.lowStock, { n: l.stock })}</p>
                  )}
                  <div className="cart-line-actions">
                    <form action={updateCartLine} className="qty-form">
                      <input type="hidden" name="itemId" value={l.itemId} />
                      <label className="visually-hidden" htmlFor={`qty-${l.itemId}`}>
                        {s.quantity}
                      </label>
                      <input id={`qty-${l.itemId}`} name="qty" type="number" min={0} max={500} defaultValue={l.qty} />
                      <button type="submit" className="button button-outline button-sm">
                        {s.update}
                      </button>
                    </form>
                    <form action={removeCartLine}>
                      <input type="hidden" name="itemId" value={l.itemId} />
                      <button type="submit" className="link-button">
                        {s.remove}
                      </button>
                    </form>
                  </div>
                </div>
                <div className="cart-line-price">
                  <strong>{money(l.lineMinor)}</strong>
                  {l.qty > 1 && (
                    <small className="muted">
                      {money(l.unitMinor)} {s.each}
                    </small>
                  )}
                  {l.unitMinor < l.retailMinor && (
                    <small className="muted strike">{money(l.retailMinor)}</small>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <aside className="panel cart-summary">
            <h2>{s.summary}</h2>
            {cart.trade && <p className="trade-note">{fmt(s.tradeApplied, { company: cart.trade.name })}</p>}
            <OrderTotals cart={cart} s={s} market={market} />
            {blocked ? (
              <p className="form-alert">{s.errors.stock}</p>
            ) : (
              <Link href={`/${market}/checkout/`} className="button button-honey button-lg button-block">
                {s.checkout}
              </Link>
            )}
            <Link href={pagePath(getPage("bee-suits"), market)} className="text-link">
              {s.continueShopping}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
