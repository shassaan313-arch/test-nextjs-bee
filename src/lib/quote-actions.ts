"use server";

import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, dbReady, schema } from "@/db";
import { SHIPPING, VAT_RATE } from "@/content/shipping";
import { isMarket, MARKETS, type MarketCode } from "@/lib/markets";
import { confirmOrder } from "@/lib/orders";
import { assertRole, companyFor, getSessionUser } from "@/lib/session";

export type QuoteFormState = { error?: "invalid" | "generic"; fields?: string[]; number?: number } | null;

async function audit(actorId: string | null, action: string, entityId: string, data?: unknown) {
  await db.insert(schema.auditLog).values({ id: randomUUID(), actorId, action, entity: "quote", entityId, data: data ?? null });
}

/** Public request-a-quote form (signed in or not). */
export async function requestQuote(_prev: QuoteFormState, form: FormData): Promise<QuoteFormState> {
  const market = String(form.get("market") ?? "");
  if (!isMarket(market)) return { error: "generic" };
  // Honeypot: real people never fill this hidden field.
  if (String(form.get("website") ?? "") !== "") return { number: 0 };
  const parsed = z
    .object({
      contactName: z.string().trim().min(2).max(120),
      contactEmail: z.string().trim().toLowerCase().email().max(254),
      organisation: z.string().trim().max(160).optional(),
      message: z.string().trim().min(10).max(4000),
    })
    .safeParse({
      contactName: form.get("contactName"),
      contactEmail: form.get("contactEmail"),
      organisation: form.get("organisation") || undefined,
      message: form.get("message"),
    });
  if (!parsed.success) return { error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };

  const lines: { productId: string | null; description: string; qty: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const item = String(form.get(`item_${i}`) ?? "").trim();
    const qty = Number.parseInt(String(form.get(`qty_${i}`) ?? ""), 10);
    if (!item) continue;
    if (!Number.isFinite(qty) || qty < 1 || qty > 100000) return { error: "invalid", fields: [`qty_${i}`] };
    lines.push({ productId: null, description: item.slice(0, 200), qty });
  }
  await dbReady();
  // Lines picked from the catalogue arrive as "product:<id>".
  const picked = lines.filter((l) => l.description.startsWith("product:")).map((l) => l.description.slice(8));
  const products = picked.length
    ? await db.select().from(schema.product).where(and(inArray(schema.product.id, picked), eq(schema.product.status, "live")))
    : [];
  for (const l of lines) {
    if (!l.description.startsWith("product:")) continue;
    const p = products.find((x) => x.id === l.description.slice(8));
    l.productId = p?.id ?? null;
    l.description = p ? (p.name[MARKETS[market].lang] ?? p.name.en ?? p.slug) : "Product";
  }

  const user = await getSessionUser();
  const trade = user ? await companyFor(user.id, "trade") : null;
  const id = randomUUID();
  const [q] = await db
    .insert(schema.quote)
    .values({
      id,
      companyId: trade?.status === "approved" ? trade.id : null,
      userId: user?.id ?? null,
      contactName: parsed.data.contactName,
      contactEmail: parsed.data.contactEmail,
      organisation: parsed.data.organisation ?? trade?.name ?? null,
      market,
      currency: MARKETS[market].currency,
      message: parsed.data.message,
    })
    .returning();
  if (lines.length) await db.insert(schema.quoteLine).values(lines.map((l) => ({ id: randomUUID(), quoteId: id, ...l })));
  await audit(user?.id ?? null, "quote.request", id);
  return { number: q.number };
}

/** Admin: hand a quote to a manufacturer to price. */
export async function assignQuote(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const quoteId = String(form.get("quoteId") ?? "");
  const manufacturerId = String(form.get("manufacturerId") ?? "") || null;
  await db
    .update(schema.quote)
    .set({ manufacturerId, status: manufacturerId ? "assigned" : "new", updatedAt: new Date() })
    .where(and(eq(schema.quote.id, quoteId), inArray(schema.quote.status, ["new", "assigned"])));
  await audit(admin.id, "quote.assign", quoteId, { manufacturerId });
  refresh();
}

async function portalQuote(quoteId: string) {
  const user = await assertRole(["manufacturer", "admin"]);
  await dbReady();
  const [q] = await db.select().from(schema.quote).where(eq(schema.quote.id, quoteId));
  if (!q) throw new Error("Quote not found");
  if (user.role === "manufacturer") {
    const maker = await companyFor(user.id, "manufacturer");
    if (!maker || q.manufacturerId !== maker.id) throw new Error("Not your quote");
  }
  return { user, q };
}

/**
 * Manufacturer or admin prices each line (excl. VAT) and can add lines such as
 * delivery or branding, then sends the quote to the buyer.
 */
export async function priceQuote(form: FormData) {
  const quoteId = String(form.get("quoteId") ?? "");
  const { user, q } = await portalQuote(quoteId);
  if (!["new", "assigned", "quoted"].includes(q.status)) return;
  const lines = await db.select().from(schema.quoteLine).where(eq(schema.quoteLine.quoteId, quoteId));
  const toMinor = (v: FormDataEntryValue | null) => {
    const n = Number(String(v ?? "").trim().replace(",", "."));
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
  };
  for (const l of lines) {
    const unit = toMinor(form.get(`price_${l.id}`));
    await db.update(schema.quoteLine).set({ unitMinor: unit }).where(eq(schema.quoteLine.id, l.id));
  }
  const extra = String(form.get("extra_desc") ?? "").trim();
  const extraQty = Number.parseInt(String(form.get("extra_qty") ?? "1"), 10) || 1;
  const extraPrice = toMinor(form.get("extra_price"));
  if (extra && extraPrice != null) {
    await db.insert(schema.quoteLine).values({ id: randomUUID(), quoteId, description: extra.slice(0, 200), qty: extraQty, unitMinor: extraPrice });
  }
  const priced = await db.select().from(schema.quoteLine).where(eq(schema.quoteLine.quoteId, quoteId));
  const ready = priced.length > 0 && priced.every((l) => l.unitMinor != null);
  const days = Math.min(Math.max(Number.parseInt(String(form.get("validDays") ?? "30"), 10) || 30, 1), 120);
  const send = form.get("send") === "1" && ready;
  await db
    .update(schema.quote)
    .set({
      status: send ? "quoted" : q.status,
      validUntil: send ? new Date(Date.now() + days * 86400000) : q.validUntil,
      updatedAt: new Date(),
    })
    .where(eq(schema.quote.id, quoteId));
  const note = String(form.get("message") ?? "").trim();
  if (note) await db.insert(schema.quoteMessage).values({ id: randomUUID(), quoteId, authorId: user.id, body: note.slice(0, 4000) });
  await audit(user.id, send ? "quote.send" : "quote.price", quoteId);
  refresh();
}

/** A message on the quote thread, from the buyer or the maker/admin. */
export async function quoteMessage(form: FormData) {
  const quoteId = String(form.get("quoteId") ?? "");
  const body = String(form.get("body") ?? "").trim().slice(0, 4000);
  if (!body) return;
  const user = await getSessionUser();
  if (!user) throw new Error("Sign in to reply");
  await dbReady();
  const [q] = await db.select().from(schema.quote).where(eq(schema.quote.id, quoteId));
  if (!q) throw new Error("Quote not found");
  const maker = user.role === "manufacturer" ? await companyFor(user.id, "manufacturer") : null;
  const allowed = q.userId === user.id || user.role === "admin" || (maker && q.manufacturerId === maker.id);
  if (!allowed) throw new Error("Not allowed");
  await db.insert(schema.quoteMessage).values({ id: randomUUID(), quoteId, authorId: user.id, body });
  refresh();
}

/** Buyer accepts a priced quote: it becomes an order (invoice for trade accounts with terms, else card). */
export async function respondToQuote(form: FormData) {
  const user = await getSessionUser();
  if (!user) throw new Error("Sign in first");
  await dbReady();
  const quoteId = String(form.get("quoteId") ?? "");
  const decision = String(form.get("decision") ?? "");
  const [q] = await db.select().from(schema.quote).where(and(eq(schema.quote.id, quoteId), eq(schema.quote.userId, user.id)));
  if (!q) throw new Error("Quote not found");
  const market = q.market as MarketCode;
  if (decision === "decline") {
    if (q.status === "quoted") await db.update(schema.quote).set({ status: "declined", updatedAt: new Date() }).where(eq(schema.quote.id, q.id));
    await audit(user.id, "quote.decline", q.id);
    refresh();
    return;
  }
  if (q.status !== "quoted") return;
  if (q.validUntil && q.validUntil < new Date()) {
    await db.update(schema.quote).set({ status: "expired" }).where(eq(schema.quote.id, q.id));
    refresh();
    return;
  }
  const address = z
    .object({
      name: z.string().trim().min(2).max(120),
      line1: z.string().trim().min(3).max(200),
      city: z.string().trim().min(2).max(100),
      postcode: z.string().trim().min(2).max(20),
      phone: z.string().trim().min(5).max(40),
    })
    .safeParse({ name: form.get("name"), line1: form.get("line1"), city: form.get("city"), postcode: form.get("postcode"), phone: form.get("phone") });
  if (!address.success) redirect(`/${market}/account/quotes/${q.id}/?error=address`);

  const lines = await db.select().from(schema.quoteLine).where(eq(schema.quoteLine.quoteId, q.id));
  const trade = await companyFor(user.id, "trade");
  const invoiceDays = trade?.status === "approved" ? trade.invoiceTermsDays : null;
  const subtotal = lines.reduce((n, l) => n + (l.unitMinor ?? 0) * l.qty, 0);
  const tax = Math.round(subtotal * VAT_RATE[market]);
  const orderId = randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(schema.order).values({
      id: orderId,
      userId: user.id,
      companyId: trade?.status === "approved" ? trade.id : null,
      channel: "b2b",
      market,
      currency: q.currency,
      status: "pending_payment",
      paymentMethod: invoiceDays ? "invoice" : "card",
      invoiceDueAt: invoiceDays ? new Date(Date.now() + invoiceDays * 86400000) : null,
      subtotalMinor: subtotal,
      shippingMinor: 0,
      taxMinor: tax,
      totalMinor: subtotal + tax,
      email: q.contactEmail,
      shippingAddress: { ...address.data, country: SHIPPING[market].country },
      purchaseOrderRef: String(form.get("poRef") ?? "").trim().slice(0, 60) || null,
      quoteId: q.id,
    });
    await tx.insert(schema.orderItem).values(
      lines.map((l) => ({
        id: randomUUID(),
        orderId,
        productId: l.productId,
        manufacturerId: q.manufacturerId,
        name: l.description,
        qty: l.qty,
        unitMinor: l.unitMinor ?? 0,
      })),
    );
    await tx.update(schema.quote).set({ status: "accepted", updatedAt: new Date() }).where(eq(schema.quote.id, q.id));
  });
  await audit(user.id, "quote.accept", q.id, { orderId });
  if (invoiceDays) await confirmOrder(orderId, { invoice: true }, user.id);
  redirect(`/${market}/account/orders/${orderId}/`);
}
