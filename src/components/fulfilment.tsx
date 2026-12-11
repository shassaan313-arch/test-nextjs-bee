import { and, desc, eq, inArray } from "drizzle-orm";
import { adminOrderAction, createShipment, updateProductionJob } from "@/app/(portal)/order-actions";
import { db, schema } from "@/db";
import { formatMinor } from "@/lib/money";

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
const STAGES = ["received", "cutting", "sewing", "quality_check", "ready", "dispatched"] as const;
const STATUS_TONE: Record<string, string> = {
  pending_payment: "pending",
  paid: "approved",
  on_invoice: "pending",
  in_production: "pending",
  part_dispatched: "pending",
  dispatched: "approved",
  delivered: "approved",
  cancelled: "rejected",
};

/**
 * Orders to fulfil. For a manufacturer only their own lines are shown; admins
 * see every line. Unpaid card orders are left out (nothing to make yet).
 */
export async function FulfilmentList({ makerId, admin }: { makerId: string | null; admin?: boolean }) {
  const lineRows = await db
    .select({ item: schema.orderItem, order: schema.order })
    .from(schema.orderItem)
    .innerJoin(schema.order, eq(schema.order.id, schema.orderItem.orderId))
    .where(makerId ? eq(schema.orderItem.manufacturerId, makerId) : undefined)
    .orderBy(desc(schema.order.createdAt));
  const visible = admin ? lineRows : lineRows.filter((r) => r.order.status !== "pending_payment" && r.order.status !== "cancelled");
  if (!visible.length) return <p className="empty-note">No orders yet.</p>;

  const orderIds = [...new Set(visible.map((r) => r.order.id))];
  const [shipments, jobs] = await Promise.all([
    db.select().from(schema.shipment).where(inArray(schema.shipment.orderId, orderIds)),
    db
      .select()
      .from(schema.productionJob)
      .where(inArray(schema.productionJob.orderItemId, visible.map((r) => r.item.id))),
  ]);

  return (
    <div className="fulfil-list">
      {orderIds.map((oid) => {
        const rows = visible.filter((r) => r.order.id === oid);
        const o = rows[0].order;
        const sent = new Set(shipments.filter((s) => s.orderId === oid).flatMap((s) => s.itemIds));
        const open = rows.filter((r) => !sent.has(r.item.id));
        const canShip = ["paid", "on_invoice", "in_production", "part_dispatched"].includes(o.status);
        const a = o.shippingAddress;
        return (
          <article key={oid} className="fulfil-card">
            <header className="fulfil-head">
              <div>
                <h2>
                  Order {o.number} <span className={`status status-${STATUS_TONE[o.status]}`}>{o.status.replace(/_/g, " ")}</span>
                </h2>
                <p className="muted">
                  {date.format(o.createdAt)} · {o.market} · {o.channel === "b2b" ? "Trade" : "Retail"} ·{" "}
                  {o.paymentMethod === "invoice" ? `Invoice${o.paidAt ? " (paid)" : o.invoiceDueAt ? `, due ${date.format(o.invoiceDueAt)}` : ""}` : "Card"}
                  {o.purchaseOrderRef && ` · PO ${o.purchaseOrderRef}`}
                </p>
              </div>
              {admin && <strong className="num">{formatMinor(o.totalMinor, o.currency, "en-GB")}</strong>}
            </header>

            <div className="fulfil-body">
              <address>
                <strong>{a.name}</strong>
                <br />
                {a.line1}
                {a.line2 && (
                  <>
                    <br />
                    {a.line2}
                  </>
                )}
                <br />
                {a.postcode} {a.city}
                {a.region && `, ${a.region}`}
                <br />
                {a.country}
                {a.phone && (
                  <>
                    <br />
                    {a.phone}
                  </>
                )}
                <br />
                {o.email}
                {a.instructions && <small className="block muted">Note: {a.instructions}</small>}
              </address>

              <ul className="fulfil-lines">
                {rows.map(({ item }) => {
                  const job = jobs.find((j) => j.orderItemId === item.id);
                  return (
                    <li key={item.id}>
                      <div>
                        <strong>
                          {item.qty} × {item.name}
                        </strong>
                        <small className="muted block">
                          {item.sku} {sent.has(item.id) ? "· dispatched" : ""}
                        </small>
                        {item.measurements && (
                          <small className="block">
                            Measurements (cm):{" "}
                            {Object.entries(item.measurements)
                              .map(([k, v]) => `${k} ${v}`)
                              .join(", ")}
                          </small>
                        )}
                      </div>
                      {job && (
                        <form action={updateProductionJob} className="inline-form">
                          <input type="hidden" name="jobId" value={job.id} />
                          <label className="visually-hidden" htmlFor={`job-${job.id}`}>
                            Production stage
                          </label>
                          <select id={`job-${job.id}`} name="status" defaultValue={job.status}>
                            {STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s.replace("_", " ")}
                              </option>
                            ))}
                          </select>
                          <button type="submit" className="button button-outline button-sm">
                            Update
                          </button>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {canShip && open.length > 0 && (
              <form action={createShipment} className="dispatch-form">
                <input type="hidden" name="orderId" value={oid} />
                <fieldset>
                  <legend>Dispatch</legend>
                  {open.map(({ item }) => (
                    <label key={item.id} className="check">
                      <input type="checkbox" name="itemId" value={item.id} defaultChecked /> {item.qty} × {item.name}
                    </label>
                  ))}
                </fieldset>
                <label>
                  <span>Carrier</span>
                  <input name="carrier" required placeholder="Royal Mail, DPD, UPS…" />
                </label>
                <label>
                  <span>Tracking number</span>
                  <input name="tracking" />
                </label>
                <button type="submit" className="button button-dark button-sm">
                  Mark dispatched
                </button>
              </form>
            )}

            {shipments.filter((s) => s.orderId === oid).length > 0 && (
              <p className="muted small">
                Dispatched:{" "}
                {shipments
                  .filter((s) => s.orderId === oid)
                  .map((s) => `${date.format(s.shippedAt)} ${s.carrier ?? ""} ${s.trackingNumber ?? ""}`.trim())
                  .join(" · ")}
              </p>
            )}

            {admin && (
              <form action={adminOrderAction} className="inline-form">
                <input type="hidden" name="orderId" value={oid} />
                {o.paymentMethod === "invoice" && !o.paidAt && (
                  <button type="submit" name="op" value="invoice_paid" className="button button-outline button-sm">
                    Mark invoice paid
                  </button>
                )}
                {o.status === "dispatched" && (
                  <button type="submit" name="op" value="delivered" className="button button-outline button-sm">
                    Mark delivered
                  </button>
                )}
                {!["dispatched", "delivered", "cancelled"].includes(o.status) && (
                  <button type="submit" name="op" value="cancel" className="link-button">
                    Cancel order
                  </button>
                )}
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}

/** Made-to-measure jobs for a manufacturer, newest first. */
export async function productionCounts(makerId: string) {
  const rows = await db
    .select({ status: schema.productionJob.status })
    .from(schema.productionJob)
    .where(and(eq(schema.productionJob.manufacturerId, makerId)));
  return Object.fromEntries(STAGES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<(typeof STAGES)[number], number>;
}
