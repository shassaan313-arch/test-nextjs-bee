"use server";

import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db, dbReady, schema } from "@/db";
import type { OrderStatus, ProductionStatus } from "@/db/schema";
import { syncDispatchStatus } from "@/lib/orders";
import { assertRole, companyFor } from "@/lib/session";

async function audit(actorId: string, action: string, entity: string, entityId: string, data?: unknown) {
  await db.insert(schema.auditLog).values({ id: randomUUID(), actorId, action, entity, entityId, data: data ?? null });
}

/** Which manufacturer the caller acts for; admins act for everyone (null). */
async function actor() {
  const user = await assertRole(["manufacturer", "admin"]);
  await dbReady();
  if (user.role === "admin") return { user, makerId: null as string | null };
  const maker = await companyFor(user.id, "manufacturer");
  if (!maker || maker.status !== "approved") throw new Error("Not a manufacturer");
  return { user, makerId: maker.id };
}

/** Records a dispatch with carrier and tracking for some of an order's lines. */
export async function createShipment(form: FormData) {
  const { user, makerId } = await actor();
  const input = z
    .object({
      orderId: z.string().uuid(),
      carrier: z.string().trim().min(2).max(60),
      tracking: z.string().trim().max(80).optional(),
      items: z.array(z.string().uuid()).min(1),
    })
    .safeParse({
      orderId: form.get("orderId"),
      carrier: form.get("carrier"),
      tracking: form.get("tracking") || undefined,
      items: form.getAll("itemId"),
    });
  if (!input.success) return;
  const { orderId, carrier, tracking, items } = input.data;

  const [o] = await db.select().from(schema.order).where(eq(schema.order.id, orderId));
  if (!o || !["paid", "on_invoice", "in_production", "part_dispatched"].includes(o.status)) return;
  const lines = await db
    .select()
    .from(schema.orderItem)
    .where(and(eq(schema.orderItem.orderId, orderId), inArray(schema.orderItem.id, items)));
  // Manufacturers can only dispatch their own lines.
  const allowed = lines.filter((l) => makerId == null || l.manufacturerId === makerId).map((l) => l.id);
  if (!allowed.length) return;

  await db.insert(schema.shipment).values({
    id: randomUUID(),
    orderId,
    manufacturerId: makerId,
    carrier,
    trackingNumber: tracking ?? null,
    itemIds: allowed,
    createdBy: user.id,
  });
  await db
    .update(schema.productionJob)
    .set({ status: "dispatched", updatedAt: new Date() })
    .where(inArray(schema.productionJob.orderItemId, allowed));
  await syncDispatchStatus(orderId);
  await audit(user.id, "order.dispatch", "order", orderId, { carrier, tracking, items: allowed });
  refresh();
}

const STAGES = ["received", "cutting", "sewing", "quality_check", "ready", "dispatched"] as const satisfies readonly ProductionStatus[];

export async function updateProductionJob(form: FormData) {
  const { user, makerId } = await actor();
  const input = z
    .object({ jobId: z.string().uuid(), status: z.enum(STAGES), notes: z.string().trim().max(500).optional() })
    .parse({ jobId: form.get("jobId"), status: form.get("status"), notes: form.get("notes") || undefined });
  const [job] = await db.select().from(schema.productionJob).where(eq(schema.productionJob.id, input.jobId));
  if (!job || (makerId != null && job.manufacturerId !== makerId)) throw new Error("Not your job");
  await db
    .update(schema.productionJob)
    .set({ status: input.status, notes: input.notes ?? job.notes, updatedAt: new Date() })
    .where(eq(schema.productionJob.id, job.id));
  await audit(user.id, "production.update", "production_job", job.id, { status: input.status });
  refresh();
}

/** Admin order controls: mark an invoice paid, mark delivered, or cancel. */
export async function adminOrderAction(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const input = z
    .object({ orderId: z.string().uuid(), op: z.enum(["invoice_paid", "delivered", "cancel"]) })
    .parse({ orderId: form.get("orderId"), op: form.get("op") });
  const [o] = await db.select().from(schema.order).where(eq(schema.order.id, input.orderId));
  if (!o) throw new Error("Order not found");

  if (input.op === "invoice_paid") {
    if (o.paymentMethod !== "invoice" || o.paidAt) return;
    await db
      .update(schema.order)
      .set({ paidAt: new Date(), status: o.status === "on_invoice" ? "paid" : o.status, updatedAt: new Date() })
      .where(eq(schema.order.id, o.id));
  } else {
    const status: OrderStatus = input.op === "delivered" ? "delivered" : "cancelled";
    if (status === "cancelled" && ["dispatched", "delivered"].includes(o.status)) return;
    await db.update(schema.order).set({ status, updatedAt: new Date() }).where(eq(schema.order.id, o.id));
  }
  await audit(admin.id, `order.${input.op}`, "order", o.id);
  refresh();
}
