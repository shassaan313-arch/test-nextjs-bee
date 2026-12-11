import Link from "next/link";
import { assignManufacturer, reviewProduct, updateStock } from "@/app/(portal)/catalogue-actions";
import type { productRows } from "@/lib/product-admin";
import { formatMinor } from "@/lib/money";

type Row = Awaited<ReturnType<typeof productRows>>[number];

const STATUS_LABEL = { draft: "Draft", pending_review: "Awaiting review", live: "Live", archived: "Archived" } as const;

/** Product table for the manufacturer portal and the admin catalogue. */
export function PortalProducts({
  rows,
  editBase,
  admin,
}: {
  rows: Row[];
  editBase: string;
  admin?: { makers: { id: string; name: string }[] };
}) {
  if (rows.length === 0) return <p className="empty-note">No products yet.</p>;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Status</th>
            <th scope="col">Price (GBP)</th>
            <th scope="col">Stock by size</th>
            {admin && <th scope="col">Review</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id}>
              <th scope="row">
                <Link href={`${editBase}${p.id}/`}>{p.name.en ?? p.slug}</Link>
                <small>
                  /{p.slug}/{p.isSample && " · sample"}
                  {p.madeToMeasure && " · made to measure"}
                </small>
                {p.status === "live" && (
                  <small>
                    <Link href={`/en-gb/products/${p.slug}/`}>View in shop</Link>
                  </small>
                )}
                {admin && (
                  <form action={assignManufacturer} className="inline-form">
                    <input type="hidden" name="productId" value={p.id} />
                    <label className="visually-hidden" htmlFor={`mk-${p.id}`}>
                      Manufacturer
                    </label>
                    <select id={`mk-${p.id}`} name="manufacturerId" defaultValue={p.manufacturerId ?? ""}>
                      <option value="">No manufacturer (fulfilled by admin)</option>
                      {admin.makers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="button button-outline button-sm">
                      Assign
                    </button>
                  </form>
                )}
              </th>
              <td>
                <span className={`status status-${p.status === "live" ? "approved" : p.status === "pending_review" ? "pending" : "suspended"}`}>
                  {STATUS_LABEL[p.status]}
                </span>
                {p.reviewNote && <small>Admin note: {p.reviewNote}</small>}
              </td>
              <td className="num">{p.gbp != null ? formatMinor(p.gbp, "GBP", "en-GB") : "–"}</td>
              <td>
                <form action={updateStock} className="stock-form">
                  <input type="hidden" name="productId" value={p.id} />
                  {p.variants.map((v) => (
                    <label key={v.id}>
                      <span>{v.size}</span>
                      <input type="number" name={`stock_${v.id}`} defaultValue={v.stock} min={0} max={100000} />
                    </label>
                  ))}
                  <button type="submit" className="button button-outline button-sm">
                    Save stock
                  </button>
                </form>
              </td>
              {admin && (
                <td>
                  <form action={reviewProduct} className="review-form">
                    <input type="hidden" name="productId" value={p.id} />
                    {p.status !== "live" && (
                      <button type="submit" name="decision" value="approve" className="button button-dark button-sm">
                        Approve and publish
                      </button>
                    )}
                    {p.status !== "draft" && (
                      <>
                        <label className="visually-hidden" htmlFor={`note-${p.id}`}>
                          Note to manufacturer
                        </label>
                        <input id={`note-${p.id}`} name="note" placeholder="What needs changing?" maxLength={500} />
                        <button type="submit" name="decision" value="return" className="button button-outline button-sm">
                          Send back
                        </button>
                      </>
                    )}
                    {p.status !== "archived" && (
                      <button type="submit" name="decision" value="archive" className="link-button">
                        Archive
                      </button>
                    )}
                  </form>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
