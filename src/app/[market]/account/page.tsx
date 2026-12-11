import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { accountText } from "@/lib/i18n-account";
import { fmt, shopText } from "@/lib/i18n-shop";
import { formatMinor } from "@/lib/money";
import { isMarket, MARKETS } from "@/lib/markets";
import { companyFor, requireUser } from "@/lib/session";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

// Reads the session cookie at request time.
export const instant = false;

export default async function AccountPage() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const t = accountText(MARKETS[market].lang);
  const user = await requireUser(undefined, { login: `/${market}/account/login/?next=/${market}/account/` });
  const trade = await companyFor(user.id, "trade");
  const s = shopText(MARKETS[market].lang);
  const orders = await db
    .select()
    .from(schema.order)
    .where(eq(schema.order.userId, user.id))
    .orderBy(desc(schema.order.createdAt))
    .limit(3);
  const portal = user.role === "admin" ? "/admin/" : user.role === "manufacturer" ? "/manufacturer/" : null;

  return (
    <div className="container section account-page">
      <div className="account-head">
        <div>
          <p className="eyebrow">{t.accountTitle}</p>
          <h1>{t.hello(user.name)}</h1>
          <p className="account-intro">
            {t.roleLabel}: <strong>{t.roles[user.role]}</strong> · {user.email}
          </p>
        </div>
        <div className="account-actions">
          {portal && (
            <Link href={portal} className="button button-dark">
              {t.openPortal}
            </Link>
          )}
          <form action={signOut}>
            <input type="hidden" name="market" value={market} />
            <button type="submit" className="button button-outline">
              {t.signOut}
            </button>
          </form>
        </div>
      </div>

      <div className="account-grid">
        <section className="panel">
          <h2>{t.orders}</h2>
          {orders.length === 0 ? (
            <p className="muted">{t.noOrders}</p>
          ) : (
            <ul className="order-list compact">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/${market}/account/orders/${o.id}/`} className="order-row">
                    <strong>{fmt(s.order, { n: o.number })}</strong>
                    <span className={`status-pill status-${o.status}`}>{s.status[o.status]}</span>
                    <span className="num">{formatMinor(o.totalMinor, o.currency, MARKETS[market].hreflang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="panel-links">
            <Link href={`/${market}/account/orders/`}>{s.ordersTitle}</Link>
            <Link href={`/${market}/account/quotes/`}>{s.quotesTitle}</Link>
          </p>
        </section>
        <section className="panel">
          <h2>{t.tradeTitle}</h2>
          {trade && <p className="panel-sub">{trade.name}</p>}
          <p className="muted">{t.tradeStatus[trade?.status ?? "none"]}</p>
          {!trade && (
            <Link href={`/${market}/trade/apply/`} className="button button-dark">
              {t.applyTrade}
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
