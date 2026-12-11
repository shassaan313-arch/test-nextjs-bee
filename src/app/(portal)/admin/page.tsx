import { count, eq, and, inArray } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { company, order, product, quote, user } from "@/db/schema";
import { PortalFrame } from "@/components/portal-frame";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Admin overview" };

// Reads the session cookie at request time.
export const instant = false;

export default async function AdminHome() {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/" });
  const [[users], [pendingTrade], [manufacturers], [products], [openOrders], [openQuotes]] = await Promise.all([
    db.select({ n: count() }).from(user),
    db.select({ n: count() }).from(company).where(and(eq(company.kind, "trade"), eq(company.status, "pending"))),
    db.select({ n: count() }).from(company).where(eq(company.kind, "manufacturer")),
    db.select({ n: count() }).from(product),
    db.select({ n: count() }).from(order).where(inArray(order.status, ["paid", "on_invoice", "in_production"])),
    db.select({ n: count() }).from(quote).where(inArray(quote.status, ["new", "assigned"])),
  ]);

  const stats = [
    { label: "Trade applications waiting", value: pendingTrade.n, href: "/admin/trade/" },
    { label: "Users", value: users.n, href: "/admin/users/" },
    { label: "Manufacturers", value: manufacturers.n, href: "/admin/manufacturers/" },
    { label: "Products", value: products.n, href: "/admin/catalogue/" },
    { label: "Open orders", value: openOrders.n, href: "/admin/orders/" },
    { label: "Open quotes", value: openQuotes.n, href: "/admin/quotes/" },
  ];

  return (
    <PortalFrame user={me} area="admin" active="/admin/" title="Overview">
      <ul className="stat-grid">
        {stats.map((s) => (
          <li key={s.label} className="stat">
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
            {s.href && (
              <Link href={s.href} className="stat-link">
                Open
              </Link>
            )}
          </li>
        ))}
      </ul>
    </PortalFrame>
  );
}
