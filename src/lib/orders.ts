import "server-only";
import { randomUUID } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";

/** Origin of the current request, for payment return links. */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Guests can see the orders they placed from this browser. */
export const ORDERS_COOKIE = "bd_orders";

export async function rememberGuestOrder(orderId: string) {
  const store = await cookies();
  const ids = (store.get(ORDERS_COOKIE)?.value ?? "").split(".").filter(Boolean);
  store.set(ORDERS_COOKIE, [orderId, ...ids.filter((i) => i !== orderId)].slice(0, 10).join("."), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function guestOrderIds(): Promise<string[]> {
  return ((await cookies()).get(ORDERS_COOKIE)?.value ?? "").split(".").filter(Boolean);
}

/**
 * Moves an order out of "pending_payment" once paid (card) or accepted on
 * invoice: takes stock for standard sizes and opens a production job for each
 * made-to-measure line. Safe to call twice (webhook and return page).
 */
export async function confirmOrder(orderId: string, how: { paymentRef?: string; invoice?: boolean }, actorId?: string) {
  return db.transaction(async (tx) => {
    const [o] = await tx.select().from(schema.order).where(eq(schema.order.id, orderId));
    if (!o || o.status !== "pending_payment") return false;
    const items = await tx.select().from(schema.orderItem).where(eq(schema.orderItem.orderId, orderId));
    const mtm = items.filter((i) => i.measurements);
    const status: OrderStatus = how.invoice ? "on_invoice" : mtm.length ? "in_production" : "paid";
    await tx
      .update(schema.order)
      .set({
        status,
        paidAt: how.invoice ? null : new Date(),
        paymentRef: how.paymentRef ?? o.paymentRef,
        updatedAt: new Date(),
      })
      .where(eq(schema.order.id, orderId));
    for (const i of items) {
      if (!i.measurements && i.variantId) {
        await tx
          .update(schema.productVariant)
          .set({ stock: sql`greatest(${schema.productVariant.stock} - ${i.qty}, 0)` })
          .where(eq(schema.productVariant.id, i.variantId));
      }
    }
    if (mtm.length) {
      await tx.insert(schema.productionJob).values(
        mtm.map((i) => ({
          id: randomUUID(),
          orderItemId: i.id,
          manufacturerId: i.manufacturerId,
          measurements: i.measurements!,
          dueAt: new Date(Date.now() + 15 * 86400000),
        })),
      );
    }
    await tx.insert(schema.auditLog).values({
      id: randomUUID(),
      actorId: actorId ?? null,
      action: how.invoice ? "order.invoice" : "order.paid",
      entity: "order",
      entityId: orderId,
      data: how.paymentRef ? { paymentRef: how.paymentRef } : null,
    });
    return true;
  });
}

/** An order with its lines, dispatches and production, if the visitor may see it. */
export async function orderForViewer(orderId: string, viewer: { id: string; role: string } | null) {
  if (!/^[0-9a-f-]{36}$/.test(orderId)) return null;
  const [o] = await db.select().from(schema.order).where(eq(schema.order.id, orderId));
  if (!o) return null;
  const allowed =
    viewer?.role === "admin" ||
    (viewer && o.userId === viewer.id) ||
    (!o.userId && (await guestOrderIds()).includes(o.id));
  if (!allowed) return null;
  const [items, shipments] = await Promise.all([
    db.select().from(schema.orderItem).where(eq(schema.orderItem.orderId, o.id)),
    db.select().from(schema.shipment).where(eq(schema.shipment.orderId, o.id)),
  ]);
  const jobs = items.length
    ? await db.select().from(schema.productionJob).where(inArray(schema.productionJob.orderItemId, items.map((i) => i.id)))
    : [];
  return { order: o, items, shipments, jobs };
}

export type OrderBundle = NonNullable<Awaited<ReturnType<typeof orderForViewer>>>;

/** Recomputes the overall status from dispatches. */
export async function syncDispatchStatus(orderId: string) {
  const items = await db.select({ id: schema.orderItem.id }).from(schema.orderItem).where(eq(schema.orderItem.orderId, orderId));
  const shipments = await db.select({ itemIds: schema.shipment.itemIds }).from(schema.shipment).where(eq(schema.shipment.orderId, orderId));
  const sent = new Set(shipments.flatMap((s) => s.itemIds));
  const all = items.every((i) => sent.has(i.id));
  const any = items.some((i) => sent.has(i.id));
  if (!any) return;
  await db
    .update(schema.order)
    .set({ status: all ? "dispatched" : "part_dispatched", updatedAt: new Date() })
    .where(and(eq(schema.order.id, orderId), inArray(schema.order.status, ["paid", "on_invoice", "in_production", "part_dispatched"])));
}
