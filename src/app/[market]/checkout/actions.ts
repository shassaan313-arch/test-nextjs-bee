"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { SHIPPING, VAT_RATE } from "@/content/shipping";
import { loadCart } from "@/lib/cart";
import { isMarket, MARKETS } from "@/lib/markets";
import { confirmOrder, orderForViewer, rememberGuestOrder, requestOrigin } from "@/lib/orders";
import { getSessionUser } from "@/lib/session";
import { createCheckoutSession, stripeEnabled } from "@/lib/stripe";

export type CheckoutState = {
  error?: "invalid" | "empty" | "stock" | "payment" | "generic";
  fields?: string[];
} | null;

const opt = (max: number) => z.string().trim().max(max).optional();

const schemaCheckout = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  fullName: z.string().trim().min(2).max(120),
  line1: z.string().trim().min(3).max(200),
  line2: opt(200),
  city: z.string().trim().min(2).max(100),
  region: opt(100),
  postcode: z.string().trim().min(2).max(20),
  phone: z.string().trim().min(5).max(40),
  payment: z.enum(["card", "invoice"]),
  poRef: opt(60),
  notes: opt(500),
});

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const market = String(form.get("market") ?? "");
  if (!isMarket(market)) return { error: "generic" };
  const m = MARKETS[market];
  const val = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" && v.trim() !== "" ? v : undefined;
  };
  const parsed = schemaCheckout.safeParse({
    email: val("email"),
    fullName: val("fullName"),
    line1: val("line1"),
    line2: val("line2"),
    city: val("city"),
    region: val("region"),
    postcode: val("postcode"),
    phone: val("phone"),
    payment: val("payment") ?? "card",
    poRef: val("poRef"),
    notes: val("notes"),
  });
  if (!parsed.success) return { error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  const d = parsed.data;

  const user = await getSessionUser();
  const cart = await loadCart(market);
  if (!cart.lines.length) return { error: "empty" };
  if (cart.lines.some((l) => !l.available || (!l.madeToMeasure && l.qty > l.stock))) return { error: "stock" };
  // Invoice terms only for approved trade companies that were given them.
  const invoiceDays = cart.trade?.invoiceTermsDays ?? null;
  if (d.payment === "invoice" && !invoiceDays) return { error: "invalid", fields: ["payment"] };
  if (d.payment === "card" && !stripeEnabled() && process.env.NODE_ENV === "production") return { error: "payment" };

  const orderId = randomUUID();
  const address = {
    name: d.fullName,
    phone: d.phone,
    instructions: d.notes,
    line1: d.line1,
    line2: d.line2,
    city: d.city,
    region: d.region,
    postcode: d.postcode,
    country: SHIPPING[market].country,
  };
  const [created] = await db.transaction(async (tx) => {
    const rows = await tx
      .insert(schema.order)
      .values({
        id: orderId,
        userId: user?.id ?? null,
        companyId: cart.trade?.companyId ?? null,
        channel: cart.trade ? "b2b" : "b2c",
        market,
        currency: cart.currency,
        status: "pending_payment",
        paymentMethod: d.payment,
        invoiceDueAt: d.payment === "invoice" ? new Date(Date.now() + invoiceDays! * 86400000) : null,
        subtotalMinor: cart.subtotalMinor,
        shippingMinor: cart.shippingMinor,
        taxMinor: cart.taxAddedMinor || cart.taxIncludedMinor,
        totalMinor: cart.totalMinor,
        email: d.email,
        shippingAddress: address,
        purchaseOrderRef: d.poRef ?? null,
      })
      .returning();
    await tx.insert(schema.orderItem).values(
      cart.lines.map((l) => ({
        id: randomUUID(),
        orderId,
        productId: l.productId,
        variantId: l.variantId,
        manufacturerId: l.manufacturerId,
        name: l.size ? `${l.name} (${l.size})` : l.name,
        sku: l.sku,
        qty: l.qty,
        unitMinor: l.unitMinor,
        measurements: l.measurements,
      })),
    );
    if (cart.id) await tx.delete(schema.cartItem).where(eq(schema.cartItem.cartId, cart.id));
    return rows;
  });
  if (!user) await rememberGuestOrder(orderId);

  const done = `/${market}/checkout/done/?order=${orderId}`;
  if (d.payment === "invoice") {
    await confirmOrder(orderId, { invoice: true }, user?.id);
    redirect(done);
  }

  if (!stripeEnabled()) {
    // Development only: a page that simulates a successful card payment.
    redirect(`/${market}/checkout/pay/?order=${orderId}`);
  }

  const origin = await requestOrigin();
  let url: string;
  try {
    const rate = VAT_RATE[market];
    const session = await createCheckoutSession({
      orderId,
      email: d.email,
      currency: cart.currency,
      locale: m.lang,
      successUrl: `${origin}${done}&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/${market}/account/orders/${orderId}/`,
      lines: [
        ...cart.lines.map((l) => ({ name: l.size ? `${l.name} (${l.size})` : l.name, unitMinor: l.unitMinor, qty: l.qty })),
        { name: "Delivery", unitMinor: cart.shippingMinor, qty: 1 },
        { name: `VAT ${Math.round(rate * 100)}%`, unitMinor: cart.taxAddedMinor, qty: 1 },
      ],
    });
    await db.update(schema.order).set({ paymentRef: session.id }).where(eq(schema.order.id, orderId));
    url = session.url;
  } catch (err) {
    console.error(`[checkout] order ${created.number}:`, err);
    return { error: "payment" };
  }
  redirect(url);
}

/** "Pay now" for a card order whose payment was abandoned. */
export async function payOrder(form: FormData) {
  const market = String(form.get("market") ?? "");
  const orderId = String(form.get("orderId") ?? "");
  if (!isMarket(market)) throw new Error("Bad market");
  const bundle = await orderForViewer(orderId, await getSessionUser());
  if (!bundle || bundle.order.status !== "pending_payment") redirect(`/${market}/account/`);
  if (!stripeEnabled()) redirect(`/${market}/checkout/pay/?order=${orderId}`);
  const o = bundle.order;
  const origin = await requestOrigin();
  const session = await createCheckoutSession({
    orderId,
    email: o.email,
    currency: o.currency,
    locale: MARKETS[market].lang,
    successUrl: `${origin}/${market}/checkout/done/?order=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${origin}/${market}/account/orders/${orderId}/`,
    lines: [
      ...bundle.items.map((i) => ({ name: i.name, unitMinor: i.unitMinor, qty: i.qty })),
      { name: "Delivery", unitMinor: o.shippingMinor, qty: 1 },
      { name: "VAT", unitMinor: o.channel === "b2b" ? o.taxMinor : 0, qty: 1 },
    ],
  });
  await db.update(schema.order).set({ paymentRef: session.id }).where(eq(schema.order.id, orderId));
  redirect(session.url);
}

/** Development stand-in for Stripe when no key is configured. */
export async function simulatePayment(form: FormData) {
  if (process.env.NODE_ENV === "production" || stripeEnabled()) throw new Error("Not available");
  const market = String(form.get("market") ?? "");
  const orderId = String(form.get("orderId") ?? "");
  if (!isMarket(market)) throw new Error("Bad market");
  if (!(await orderForViewer(orderId, await getSessionUser()))) throw new Error("Not your order");
  await confirmOrder(orderId, { paymentRef: `test_${Date.now()}` });
  redirect(`/${market}/checkout/done/?order=${orderId}`);
}
