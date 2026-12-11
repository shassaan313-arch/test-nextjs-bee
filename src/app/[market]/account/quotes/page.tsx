import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { formatDay } from "@/components/order-detail";
import { db, schema } from "@/db";
import { fmt, shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your quotes", robots: { index: false, follow: false } };
export const instant = false;

export default async function QuotesPage() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const user = await requireUser(undefined, { login: `/${market}/account/login/?next=/${market}/account/quotes/` });
  const quotes = await db.select().from(schema.quote).where(eq(schema.quote.userId, user.id)).orderBy(desc(schema.quote.createdAt));

  return (
    <div className="container section account-page">
      <p className="eyebrow">
        <Link href={`/${market}/account/`}>←</Link>
      </p>
      <div className="account-head">
        <h1>{s.quotesTitle}</h1>
        <Link href={`/${market}/trade/quote/`} className="button button-dark">
          {s.quoteTitle}
        </Link>
      </div>
      {quotes.length === 0 ? (
        <p className="muted">{s.noQuotes}</p>
      ) : (
        <ul className="order-list">
          {quotes.map((q) => (
            <li key={q.id}>
              <Link href={`/${market}/account/quotes/${q.id}/`} className="order-row">
                <strong>{fmt(s.quote, { n: q.number })}</strong>
                <span className="muted">{formatDay(q.createdAt, m.hreflang)}</span>
                <span className={`status-pill status-${q.status}`}>{s.quoteStatus[q.status]}</span>
                <span className="num">{q.organisation}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
