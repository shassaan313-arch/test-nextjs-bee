import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { OrderDetail } from "@/components/order-detail";
import { shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { orderForViewer } from "@/lib/orders";
import { getSessionUser } from "@/lib/session";
import { stripeEnabled } from "@/lib/stripe";
import { simulatePayment } from "../actions";

export const metadata: Metadata = { title: "Test payment", robots: { index: false, follow: false } };
export const instant = false;

/** Development only: stands in for Stripe Checkout until STRIPE_SECRET_KEY is set. */
export default async function TestPaymentPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  if (process.env.NODE_ENV === "production" || stripeEnabled()) notFound();
  const { order } = await searchParams;
  const bundle = order ? await orderForViewer(order, await getSessionUser()) : null;
  if (!bundle) notFound();
  const s = shopText(MARKETS[market].lang);

  return (
    <div className="container section narrow">
      <p className="eyebrow">Development mode</p>
      <h1>Test card payment</h1>
      <p className="muted">
        Stripe is not connected yet (no STRIPE_SECRET_KEY). This page only exists in development and marks the order
        as paid, as Stripe&apos;s confirmation would.
      </p>
      <OrderDetail bundle={bundle} s={s} market={market} />
      {bundle.order.status === "pending_payment" && (
        <form action={simulatePayment}>
          <input type="hidden" name="market" value={market} />
          <input type="hidden" name="orderId" value={bundle.order.id} />
          <button type="submit" className="button button-honey button-lg">
            Simulate successful payment
          </button>
        </form>
      )}
    </div>
  );
}
