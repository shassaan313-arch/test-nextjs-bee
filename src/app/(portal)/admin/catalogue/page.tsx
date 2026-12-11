import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { sampleCatalogue } from "@/app/(portal)/catalogue-actions";
import { PortalFrame } from "@/components/portal-frame";
import { PortalProducts } from "@/components/portal-products";
import { productRows } from "@/lib/product-admin";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Catalogue" };
export const instant = false;

export default async function AdminCatalogue({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/catalogue/" });
  const { saved } = await searchParams;
  const rows = await productRows();
  const makers = await db
    .select({ id: schema.company.id, name: schema.company.name })
    .from(schema.company)
    .where(eq(schema.company.kind, "manufacturer"));
  const pending = rows.filter((r) => r.status === "pending_review");
  const samples = rows.filter((r) => r.isSample).length;

  return (
    <PortalFrame user={me} area="admin" active="/admin/catalogue/" title="Catalogue">
      <div className="portal-toolbar">
        <p className="muted">
          {pending.length} awaiting review · {rows.filter((r) => r.status === "live").length} live · {samples} sample
          products
        </p>
        <div className="toolbar-actions">
          <form action={sampleCatalogue}>
            <input type="hidden" name="op" value={samples ? "remove" : "load"} />
            <button type="submit" className="button button-outline button-sm">
              {samples ? "Remove sample products" : "Load sample products"}
            </button>
          </form>
          <Link href="/admin/catalogue/new/" className="button button-dark">
            New product
          </Link>
        </div>
      </div>
      {saved && <p className="form-ok">Saved {saved}.</p>}
      {pending.length > 0 && (
        <section className="portal-section">
          <h2>Awaiting review</h2>
          <PortalProducts rows={pending} editBase="/admin/catalogue/" admin={{ makers }} />
        </section>
      )}
      <section className="portal-section">
        <h2>All products</h2>
        <PortalProducts rows={rows} editBase="/admin/catalogue/" admin={{ makers }} />
      </section>
    </PortalFrame>
  );
}
