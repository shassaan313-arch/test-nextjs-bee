import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { CartRefresh } from "@/components/cart-badge";
import { OrderDetail } from "@/components/order-detail";
import { fmt, shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { confirmOrder, orderForViewer } from "@/lib/orders";
import { getSessionUser } from "@/lib/session";
import { getCheckoutSession, stripeEnabled } from "@/lib/stripe";

export const metadata: Metadata = { title: "Thank you", robots: { index: false, follow: false } };
export const instant = false;

export default async function OrderDonePage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; session_id?: string }>;
}) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const { order, session_id } = await searchParams;
  const user = await getSessionUser();
  let bundle = order ? await orderForViewer(order, user) : null;
  if (!bundle) notFound();

  // The webhook normally confirms payment; check here too in case it is slower than the redirect.
  if (bundle.order.status === "pending_payment" && session_id && stripeEnabled() && session_id === bundle.order.paymentRef) {
    const session = await getCheckoutSession(session_id).catch(() => null);
    if (session?.payment_status === "paid" && session.metadata.orderId === bundle.order.id) {
      await confirmOrder(bundle.order.id, { paymentRef: session.id });
      bundle = await orderForViewer(bundle.order.id, user);
      if (!bundle) notFound();
    }
  }
  const s = shopText(MARKETS[market].lang);

  return (
    <div className="container section narrow">
      <CartRefresh />
      <p className="eyebrow">{s.status[bundle.order.status]}</p>
      <h1>{s.thanksTitle}</h1>
      <p className="lead">{fmt(s.thanksBody, { n: bundle.order.number })}</p>
      <OrderDetail bundle={bundle} s={s} market={market} />
      {user && (
        <Link href={`/${market}/account/orders/`} className="button button-dark">
          {s.viewOrders}
        </Link>
      )}
    </div>
  );
}
