import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItem, product, productionJob, quote } from "@/db/schema";
import { PortalFrame } from "@/components/portal-frame";
import { companyFor, requireUser } from "@/lib/session";

export const metadata = { title: "Manufacturer overview" };

// Reads the session cookie at request time.
export const instant = false;

export default async function ManufacturerHome() {
  const me = await requireUser(["manufacturer", "admin"], { login: "/en-gb/account/login/?next=/manufacturer/" });
  const maker = await companyFor(me.id, "manufacturer");

  if (!maker) {
    return (
      <PortalFrame user={me} area="manufacturer" active="/manufacturer/" title="Manufacturer portal">
        <p className="empty-note">
          This account is not linked to a manufacturer yet. An admin links it under Admin → Manufacturers.
        </p>
      </PortalFrame>
    );
  }

  const [[products], [pendingReview], [orderLines], [quotes], [jobs]] = await Promise.all([
    db.select({ n: count() }).from(product).where(eq(product.manufacturerId, maker.id)),
    db
      .select({ n: count() })
      .from(product)
      .where(and(eq(product.manufacturerId, maker.id), eq(product.status, "pending_review"))),
    db.select({ n: count() }).from(orderItem).where(eq(orderItem.manufacturerId, maker.id)),
    db
      .select({ n: count() })
      .from(quote)
      .where(and(eq(quote.manufacturerId, maker.id), inArray(quote.status, ["assigned"]))),
    db
      .select({ n: count() })
      .from(productionJob)
      .where(
        and(
          eq(productionJob.manufacturerId, maker.id),
          inArray(productionJob.status, ["received", "cutting", "sewing", "quality_check"]),
        ),
      ),
  ]);

  const stats = [
    { label: "Products", value: products.n },
    { label: "Awaiting admin review", value: pendingReview.n },
    { label: "Order lines", value: orderLines.n },
    { label: "Quotes to answer", value: quotes.n },
    { label: "Made-to-measure in production", value: jobs.n },
  ];

  return (
    <PortalFrame user={me} area="manufacturer" active="/manufacturer/" title={maker.name}>
      <ul className="stat-grid">
        {stats.map((s) => (
          <li key={s.label} className="stat">
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </li>
        ))}
      </ul>
    </PortalFrame>
  );
}
