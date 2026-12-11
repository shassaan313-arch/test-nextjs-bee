import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { CheckoutForm } from "@/components/checkout-form";
import { OrderTotals } from "@/components/order-totals";
import { loadCart } from "@/lib/cart";
import { fmt, shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { formatMinor } from "@/lib/money";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export const instant = false;

export default async function CheckoutPage() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const cart = await loadCart(market);
  // No redirect here: right after an order is placed the router may refresh
  // this page, and a redirect would race the one to the confirmation page.
  if (!cart.lines.length) {
    return (
      <div className="container section checkout-page">
        <h1>{s.checkoutTitle}</h1>
        <div className="empty-state">
          <p>{s.bagEmpty}</p>
          <Link href={`/${market}/cart/`} className="button button-dark">
            {s.viewBag}
          </Link>
        </div>
      </div>
    );
  }
  const user = await getSessionUser();
  const invoiceDays = cart.trade?.invoiceTermsDays;

  return (
    <div className="container section checkout-page">
      <h1>{s.checkoutTitle}</h1>
      {!user && (
        <p className="muted">
          {s.signInPrompt}{" "}
          <Link href={`/${market}/account/login/?next=/${market}/checkout/`}>{s.signIn}</Link>
        </p>
      )}
      <div className="cart-layout">
        <CheckoutForm
          market={market}
          countryName={m.name}
          defaults={{ email: user?.email, name: user?.name }}
          invoice={cart.trade && invoiceDays ? { days: invoiceDays, company: cart.trade.name } : null}
          t={{
            contact: s.contact,
            email: s.email,
            shipTo: s.shipTo,
            fullName: s.fullName,
            line1: s.line1,
            line2: s.line2,
            city: s.city,
            region: s.region,
            postcode: s.postcode,
            country: s.country,
            phone: s.phone,
            payment: s.payment,
            payCard: s.payCard,
            payCardHelp: s.payCardHelp,
            payInvoice: s.payInvoice,
            payInvoiceHelp: s.payInvoiceHelp,
            poRef: s.poRef,
            notes: s.notes,
            placeOrder: s.placeOrder,
            placing: s.placing,
            errors: s.errors,
          }}
        />
        <aside className="panel cart-summary">
          <h2>{s.summary}</h2>
          {cart.trade && <p className="trade-note">{fmt(s.tradeApplied, { company: cart.trade.name })}</p>}
          <ul className="summary-lines">
            {cart.lines.map((l) => (
              <li key={l.itemId}>
                <span>
                  {l.qty} × {l.name}
                  {l.size && <small className="muted"> · {l.size}</small>}
                </span>
                <span>{formatMinor(l.lineMinor, cart.currency, m.hreflang)}</span>
              </li>
            ))}
          </ul>
          <OrderTotals cart={cart} s={s} market={market} />
          <Link href={`/${market}/cart/`} className="text-link">
            {s.viewBag}
          </Link>
        </aside>
      </div>
    </div>
  );
}
