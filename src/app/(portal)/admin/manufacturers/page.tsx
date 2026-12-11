import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { company, companyMember, product, user } from "@/db/schema";
import { PortalFrame } from "@/components/portal-frame";
import { requireUser } from "@/lib/session";
import { ManufacturerForm } from "./form";

export const metadata = { title: "Manufacturers" };

// Reads the session cookie at request time.
export const instant = false;

export default async function Manufacturers() {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/manufacturers/" });
  const rows = await db
    .select({ company, contact: { name: user.name, email: user.email } })
    .from(company)
    .leftJoin(companyMember, eq(companyMember.companyId, company.id))
    .leftJoin(user, eq(user.id, companyMember.userId))
    .where(eq(company.kind, "manufacturer"))
    .orderBy(desc(company.createdAt));
  const productCounts = new Map(
    (
      await db
        .select({ id: product.manufacturerId, n: count() })
        .from(product)
        .groupBy(product.manufacturerId)
    ).map((r) => [r.id, r.n]),
  );

  return (
    <PortalFrame user={me} area="admin" active="/admin/manufacturers/" title="Manufacturers">
      <section className="panel">
        <h2>Add a manufacturer</h2>
        <p className="muted">
          The manufacturer first creates a normal account on the shop. Enter that email here to link it: they then get
          the manufacturer portal for their products, orders, quotes and made-to-measure production.
        </p>
        <ManufacturerForm />
      </section>

      {rows.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Manufacturer</th>
                <th scope="col">Login</th>
                <th scope="col">Market</th>
                <th scope="col">Products</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ company: c, contact }) => (
                <tr key={`${c.id}-${contact?.email}`}>
                  <th scope="row">{c.name}</th>
                  <td>
                    {contact?.name}
                    <small>{contact?.email}</small>
                  </td>
                  <td>{c.market}</td>
                  <td>{productCounts.get(c.id) ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalFrame>
  );
}
