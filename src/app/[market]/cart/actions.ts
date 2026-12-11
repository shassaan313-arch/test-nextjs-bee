"use server";

import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { db, dbReady, schema } from "@/db";
import { MEASUREMENTS } from "@/content/shipping";
import { CART_COOKIE, cartCount } from "@/lib/cart";
import { isMarket } from "@/lib/markets";
import { getSessionUser } from "@/lib/session";

export type AddState = {
  ok?: boolean;
  error?: "size" | "measurements" | "stock" | "generic";
  fields?: string[];
  count?: number;
} | null;

const MAX_QTY = 500;

function int(v: FormDataEntryValue | null, fallback = 0): number {
  const n = Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? n : fallback;
}

async function ensureCart(market: string): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;
  if (existing) {
    const [row] = await db.select({ id: schema.cart.id }).from(schema.cart).where(eq(schema.cart.id, existing));
    if (row) return row.id;
  }
  const id = randomUUID();
  const user = await getSessionUser();
  await db.insert(schema.cart).values({ id, userId: user?.id ?? null, market });
  store.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  return id;
}

/** Validated measurements in cm, or the names of the fields that are missing or implausible. */
function readMeasurements(form: FormData): { values?: Record<string, number>; bad: string[] } {
  const values: Record<string, number> = {};
  const bad: string[] = [];
  for (const key of MEASUREMENTS) {
    const n = Number(String(form.get(`m_${key}`) ?? "").replace(",", "."));
    if (!Number.isFinite(n) || n < 20 || n > 250) bad.push(`m_${key}`);
    else values[key] = Math.round(n * 10) / 10;
  }
  return bad.length ? { bad } : { values, bad };
}

export async function addToCart(_prev: AddState, form: FormData): Promise<AddState> {
  const market = String(form.get("market") ?? "");
  if (!isMarket(market)) return { error: "generic" };
  const variantId = String(form.get("variantId") ?? "");
  const qty = Math.min(Math.max(int(form.get("qty"), 1), 1), MAX_QTY);
  if (!variantId) return { error: "size", fields: ["variantId"] };

  await dbReady();
  const [row] = await db
    .select({ variant: schema.productVariant, product: schema.product })
    .from(schema.productVariant)
    .innerJoin(schema.product, eq(schema.product.id, schema.productVariant.productId))
    .where(eq(schema.productVariant.id, variantId));
  if (!row || row.product.status !== "live") return { error: "generic" };

  let measurements: Record<string, number> | null = null;
  if (row.product.madeToMeasure) {
    const m = readMeasurements(form);
    if (!m.values) return { error: "measurements", fields: m.bad };
    measurements = m.values;
  } else if (row.variant.stock < qty) {
    return { error: "stock" };
  }

  const cartId = await ensureCart(market);
  // Standard sizes merge into one line; each made-to-measure garment stays separate.
  const [same] = measurements
    ? []
    : await db
        .select()
        .from(schema.cartItem)
        .where(and(eq(schema.cartItem.cartId, cartId), eq(schema.cartItem.variantId, variantId), isNull(schema.cartItem.measurements)));
  if (same) {
    const total = Math.min(same.qty + qty, MAX_QTY);
    if (row.variant.stock < total) return { error: "stock" };
    await db.update(schema.cartItem).set({ qty: total }).where(eq(schema.cartItem.id, same.id));
  } else {
    await db.insert(schema.cartItem).values({ id: randomUUID(), cartId, variantId, qty, measurements });
  }
  await db.update(schema.cart).set({ updatedAt: new Date() }).where(eq(schema.cart.id, cartId));
  return { ok: true, count: await cartCount() };
}

async function ownLine(itemId: string) {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return null;
  await dbReady();
  const [item] = await db
    .select()
    .from(schema.cartItem)
    .where(and(eq(schema.cartItem.id, itemId), eq(schema.cartItem.cartId, cartId)));
  return item ?? null;
}

export async function updateCartLine(form: FormData) {
  const item = await ownLine(String(form.get("itemId") ?? ""));
  if (!item) return;
  const qty = Math.min(int(form.get("qty"), item.qty), MAX_QTY);
  if (qty <= 0) await db.delete(schema.cartItem).where(eq(schema.cartItem.id, item.id));
  else await db.update(schema.cartItem).set({ qty }).where(eq(schema.cartItem.id, item.id));
  refresh();
}

export async function removeCartLine(form: FormData) {
  const item = await ownLine(String(form.get("itemId") ?? ""));
  if (item) await db.delete(schema.cartItem).where(eq(schema.cartItem.id, item.id));
  refresh();
}
