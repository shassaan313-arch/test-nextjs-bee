import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { payOrder } from "@/app/[market]/checkout/actions";
import { OrderDetail } from "@/components/order-detail";
import { shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { orderForViewer } from "@/lib/orders";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };
export const instant = false;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const { id } = await params;
  const user = await getSessionUser();
  const bundle = await orderForViewer(id, user);
  if (!bundle) notFound();
  const s = shopText(MARKETS[market].lang);

  return (
    <div className="container section narrow">
      {user && (
        <p className="eyebrow">
          <Link href={`/${market}/account/orders/`}>← {s.ordersTitle}</Link>
        </p>
      )}
      <OrderDetail bundle={bundle} s={s} market={market} />
      {bundle.order.status === "pending_payment" && bundle.order.paymentMethod === "card" && (
        <form action={payOrder}>
          <input type="hidden" name="market" value={market} />
          <input type="hidden" name="orderId" value={bundle.order.id} />
          <button type="submit" className="button button-honey button-lg">
            {s.payNow}
          </button>
        </form>
      )}
    </div>
  );
}
