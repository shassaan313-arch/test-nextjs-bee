"use server";

import { randomUUID } from "node:crypto";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, dbReady, schema } from "@/db";
import type { Currency, ProductBadge, ProductStatus } from "@/db/schema";
import { PHOTOS } from "@/content/photos";
import { CATALOGUE_TAG } from "@/lib/catalogue";
import { seedSampleCatalogue } from "@/lib/catalogue-seed";
import { assertRole, companyFor } from "@/lib/session";

export type ProductFormState = { error?: string; fields?: string[]; saved?: boolean } | null;

const CURRENCIES: Currency[] = ["GBP", "USD", "EUR"];
const TYPE_TAGS = ["suit", "jacket", "smock", "veil", "trousers", "gloves", "kit", "hive", "tools"] as const;
const EXTRA_TAGS = ["ventilated", "cotton", "kids"] as const;

async function audit(actorId: string, action: string, entityId: string, data?: unknown) {
  await db.insert(schema.auditLog).values({ id: randomUUID(), actorId, action, entity: "product", entityId, data: data ?? null });
}

/** Parses "12.50" or "12,50" into minor units; null when empty. */
function money(v: FormDataEntryValue | null): number | null | "bad" {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n < 1_000_000 ? Math.round(n * 100) : "bad";
}

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** Who may change a product: its manufacturer, or any admin. */
async function editor(productId?: string) {
  const user = await assertRole(["manufacturer", "admin"]);
  await dbReady();
  const maker = user.role === "manufacturer" ? await companyFor(user.id, "manufacturer") : null;
  if (user.role === "manufacturer" && maker?.status !== "approved") throw new Error("Manufacturer not approved");
  if (productId) {
    const [p] = await db.select().from(schema.product).where(eq(schema.product.id, productId));
    if (!p) throw new Error("Product not found");
    if (user.role !== "admin" && p.manufacturerId !== maker?.id) throw new Error("Not your product");
    return { user, maker, existing: p };
  }
  return { user, maker, existing: null };
}

/**
 * Create or update a product with names, specs, photo, sizes and stock,
 * retail and trade prices per currency and quantity breaks. A manufacturer's
 * submission goes to admin review; an admin's save can publish directly.
 */
export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  const productId = String(form.get("productId") ?? "") || undefined;
  const { user, maker, existing } = await editor(productId);
  const intent = String(form.get("intent") ?? "draft");
  const bad: string[] = [];

  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) bad.push("slug");
  const name = { en: String(form.get("name_en") ?? "").trim(), de: String(form.get("name_de") ?? "").trim(), fr: String(form.get("name_fr") ?? "").trim() };
  if (name.en.length < 3 || name.en.length > 120) bad.push("name_en");
  const description = {
    en: String(form.get("desc_en") ?? "").trim(),
    de: String(form.get("desc_de") ?? "").trim(),
    fr: String(form.get("desc_fr") ?? "").trim(),
  };
  if (description.en.length < 40) bad.push("desc_en");
  const specs = { en: lines(form.get("specs_en")), de: lines(form.get("specs_de")), fr: lines(form.get("specs_fr")) };
  if (specs.en.length === 0) bad.push("specs_en");

  const type = z.enum(TYPE_TAGS).safeParse(form.get("type"));
  if (!type.success) bad.push("type");
  const extras = EXTRA_TAGS.filter((t) => form.get(`tag_${t}`) === "on");
  const photo = String(form.get("photo") ?? "");
  if (!(photo in PHOTOS)) bad.push("photo");
  const layersRaw = String(form.get("layers") ?? "");
  const layers = layersRaw ? Number(layersRaw) : null;
  if (layers != null && ![1, 2, 3].includes(layers)) bad.push("layers");
  const madeToMeasure = form.get("madeToMeasure") === "on";
  const badgeRaw = String(form.get("badge") ?? "");
  const badge = (["new", "madeToMeasure", "beginner"].includes(badgeRaw) ? badgeRaw : null) as ProductBadge | null;

  // "M: 20" per line; a size without a number has no stock.
  const sizes = lines(form.get("sizes")).map((l) => {
    const [size, stock] = l.split(":").map((x) => x.trim());
    return { size: size.slice(0, 20), stock: Math.max(0, Math.min(Number.parseInt(stock ?? "0", 10) || 0, 100000)) };
  });
  if (sizes.length === 0 || sizes.length > 30 || new Set(sizes.map((s) => s.size)).size !== sizes.length) bad.push("sizes");

  const prices = CURRENCIES.map((c) => ({ currency: c, retail: money(form.get(`retail_${c}`)), trade: money(form.get(`trade_${c}`)) }));
  for (const p of prices) {
    if (p.retail == null || p.retail === "bad" || p.retail === 0) bad.push(`retail_${p.currency}`);
    if (p.trade === "bad" || (typeof p.trade === "number" && typeof p.retail === "number" && p.trade > p.retail)) bad.push(`trade_${p.currency}`);
  }
  // "10: 180 / 225 / 210" = from 10 units, unit price in GBP / USD / EUR.
  const tiers: { minQty: number; currency: Currency; unitMinor: number }[] = [];
  for (const l of lines(form.get("tiers"))) {
    const m = l.match(/^(\d+)\s*:\s*([\d.,]+)\s*\/\s*([\d.,]+)\s*\/\s*([\d.,]+)$/);
    if (!m || Number(m[1]) < 2) {
      bad.push("tiers");
      break;
    }
    CURRENCIES.forEach((c, i) => {
      const v = money(m[i + 2]);
      if (typeof v === "number") tiers.push({ minQty: Number(m[1]), currency: c, unitMinor: v });
      else bad.push("tiers");
    });
  }

  if (bad.length) return { error: "Please fix the highlighted fields.", fields: [...new Set(bad)] };

  const [clash] = await db.select({ id: schema.product.id }).from(schema.product).where(eq(schema.product.slug, slug));
  if (clash && clash.id !== productId) return { error: "That URL name is already used by another product.", fields: ["slug"] };

  const status: ProductStatus =
    user.role === "admin"
      ? intent === "publish"
        ? "live"
        : intent === "submit"
          ? "pending_review"
          : (existing?.status ?? "draft")
      : intent === "submit"
        ? "pending_review"
        : existing?.status === "live"
          ? "pending_review"
          : "draft";

  const id = productId ?? randomUUID();
  await db.transaction(async (tx) => {
    const values = {
      slug,
      name,
      description,
      specs,
      tags: [type.data!, ...extras],
      photo,
      layers,
      madeToMeasure,
      badge,
      status,
      reviewNote: status === "pending_review" || status === "live" ? null : existing?.reviewNote ?? null,
      updatedAt: new Date(),
    };
    if (existing) {
      await tx.update(schema.product).set(values).where(eq(schema.product.id, id));
    } else {
      await tx.insert(schema.product).values({ id, manufacturerId: maker?.id ?? null, isSample: false, ...values });
    }

    // Keep variant ids for sizes that stay (bags and orders point at them).
    const current = await tx.select().from(schema.productVariant).where(eq(schema.productVariant.productId, id));
    const keep = sizes.map((s) => s.size);
    const gone = current.filter((v) => !keep.includes(v.size ?? ""));
    if (gone.length) await tx.delete(schema.productVariant).where(inArray(schema.productVariant.id, gone.map((v) => v.id)));
    for (const s of sizes) {
      const found = current.find((v) => v.size === s.size);
      if (found) await tx.update(schema.productVariant).set({ stock: s.stock }).where(eq(schema.productVariant.id, found.id));
      else
        await tx.insert(schema.productVariant).values({
          id: randomUUID(),
          productId: id,
          sku: `BD-${slug.toUpperCase()}-${s.size.replace(/[^A-Za-z0-9]+/g, "") || "OS"}-${randomUUID().slice(0, 4).toUpperCase()}`,
          size: s.size,
          stock: s.stock,
        });
    }

    await tx.delete(schema.productPrice).where(eq(schema.productPrice.productId, id));
    await tx.insert(schema.productPrice).values(
      prices.map((p) => ({
        productId: id,
        currency: p.currency,
        retailMinor: p.retail as number,
        tradeMinor: typeof p.trade === "number" ? p.trade : null,
      })),
    );
    await tx.delete(schema.priceTier).where(eq(schema.priceTier.productId, id));
    if (tiers.length) await tx.insert(schema.priceTier).values(tiers.map((t) => ({ productId: id, ...t })));
  });
  await audit(user.id, existing ? "product.update" : "product.create", id, { status });
  updateTag(CATALOGUE_TAG);

  const base = user.role === "admin" ? "/admin/catalogue/" : "/manufacturer/products/";
  redirect(`${base}?saved=${encodeURIComponent(slug)}`);
}

/** Stock levels only: no review needed, the product stays live. */
export async function updateStock(form: FormData) {
  const productId = String(form.get("productId") ?? "");
  const { user } = await editor(productId);
  for (const [key, value] of form.entries()) {
    if (!key.startsWith("stock_")) continue;
    const stock = Math.max(0, Math.min(Number.parseInt(String(value), 10) || 0, 100000));
    await db
      .update(schema.productVariant)
      .set({ stock })
      .where(and(eq(schema.productVariant.id, key.slice(6)), eq(schema.productVariant.productId, productId)));
  }
  await audit(user.id, "product.stock", productId);
  updateTag(CATALOGUE_TAG);
  refresh();
}

/** Admin review: publish, send back with a note, or archive. */
export async function reviewProduct(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const input = z
    .object({
      productId: z.string().min(1),
      decision: z.enum(["approve", "return", "archive"]),
      note: z.string().trim().max(500).optional(),
    })
    .parse({ productId: form.get("productId"), decision: form.get("decision"), note: form.get("note") || undefined });
  const status: ProductStatus = input.decision === "approve" ? "live" : input.decision === "archive" ? "archived" : "draft";
  await db
    .update(schema.product)
    .set({ status, reviewNote: input.decision === "return" ? (input.note ?? "Changes requested.") : null, updatedAt: new Date() })
    .where(eq(schema.product.id, input.productId));
  await audit(admin.id, `product.${input.decision}`, input.productId, input.note ? { note: input.note } : undefined);
  updateTag(CATALOGUE_TAG);
  refresh();
}

/** Admin: route a product's orders to a manufacturer (or to none). */
export async function assignManufacturer(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const productId = String(form.get("productId") ?? "");
  const manufacturerId = String(form.get("manufacturerId") ?? "") || null;
  if (manufacturerId) {
    const [m] = await db
      .select({ id: schema.company.id })
      .from(schema.company)
      .where(and(eq(schema.company.id, manufacturerId), eq(schema.company.kind, "manufacturer")));
    if (!m) throw new Error("Unknown manufacturer");
  }
  await db.update(schema.product).set({ manufacturerId, updatedAt: new Date() }).where(eq(schema.product.id, productId));
  await audit(admin.id, "product.assign", productId, { manufacturerId });
  updateTag(CATALOGUE_TAG);
  refresh();
}

/** Admin: load or remove the placeholder catalogue (e.g. on a fresh Neon database). */
export async function sampleCatalogue(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  if (form.get("op") === "load") {
    await seedSampleCatalogue();
  } else {
    // Samples already ordered are archived instead of deleted, so orders keep their links.
    const ordered = await db
      .selectDistinct({ id: schema.orderItem.productId })
      .from(schema.orderItem)
      .innerJoin(schema.product, eq(schema.product.id, schema.orderItem.productId))
      .where(eq(schema.product.isSample, true));
    const keep = ordered.map((o) => o.id!).filter(Boolean);
    await db
      .update(schema.product)
      .set({ status: "archived" })
      .where(and(eq(schema.product.isSample, true), keep.length ? inArray(schema.product.id, keep) : eq(schema.product.id, "")));
    await db
      .delete(schema.product)
      .where(and(eq(schema.product.isSample, true), keep.length ? notInArray(schema.product.id, keep) : eq(schema.product.isSample, true)));
  }
  await db.insert(schema.auditLog).values({ id: randomUUID(), actorId: admin.id, action: `catalogue.samples.${form.get("op")}`, entity: "product" });
  updateTag(CATALOGUE_TAG);
  refresh();
}
