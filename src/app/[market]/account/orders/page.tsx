import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { formatDay } from "@/components/order-detail";
import { db, schema } from "@/db";
import { fmt, shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { formatMinor } from "@/lib/money";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your orders", robots: { index: false, follow: false } };
export const instant = false;

export default async function OrdersPage() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const user = await requireUser(undefined, { login: `/${market}/account/login/?next=/${market}/account/orders/` });
  const orders = await db
    .select()
    .from(schema.order)
    .where(eq(schema.order.userId, user.id))
    .orderBy(desc(schema.order.createdAt));

  return (
    <div className="container section account-page">
      <p className="eyebrow">
        <Link href={`/${market}/account/`}>← {s.ordersTitle}</Link>
      </p>
      <h1>{s.ordersTitle}</h1>
      {orders.length === 0 ? (
        <p className="muted">{s.noOrders}</p>
      ) : (
        <ul className="order-list">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/${market}/account/orders/${o.id}/`} className="order-row">
                <strong>{fmt(s.order, { n: o.number })}</strong>
                <span className="muted">{formatDay(o.createdAt, m.hreflang)}</span>
                <span className={`status-pill status-${o.status}`}>{s.status[o.status]}</span>
                <span className="num">{formatMinor(o.totalMinor, o.currency, m.hreflang)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
