import "server-only";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { PHOTOS } from "@/content/photos";
import type { ProductFormValues } from "@/components/product-form";

export function photoOptions() {
  return Object.entries(PHOTOS).map(([name, alt]) => ({ name, label: `${name}: ${alt.en}` }));
}

const minorToText = (n: number | null | undefined) => (n == null ? "" : (n / 100).toFixed(n % 100 === 0 ? 0 : 2));

export const EMPTY_PRODUCT: ProductFormValues = {
  slug: "",
  name: { en: "", de: "", fr: "" },
  description: { en: "", de: "", fr: "" },
  specs: { en: "", de: "", fr: "" },
  type: "",
  extras: [],
  photo: "white-suit-hives",
  layers: "",
  madeToMeasure: false,
  badge: "",
  sizes: "S: 10\nM: 10\nL: 10\nXL: 10",
  retail: { GBP: "", USD: "", EUR: "" },
  trade: { GBP: "", USD: "", EUR: "" },
  tiers: "",
};

export async function productFormValues(productId: string): Promise<ProductFormValues | null> {
  const [p] = await db.select().from(schema.product).where(eq(schema.product.id, productId));
  if (!p) return null;
  const [variants, prices, tiers] = await Promise.all([
    db.select().from(schema.productVariant).where(eq(schema.productVariant.productId, p.id)).orderBy(asc(schema.productVariant.id)),
    db.select().from(schema.productPrice).where(eq(schema.productPrice.productId, p.id)),
    db.select().from(schema.priceTier).where(eq(schema.priceTier.productId, p.id)).orderBy(asc(schema.priceTier.minQty)),
  ]);
  const price = (c: "GBP" | "USD" | "EUR") => prices.find((x) => x.currency === c);
  const tierQtys = [...new Set(tiers.map((t) => t.minQty))];
  const tierFor = (q: number, c: string) => minorToText(tiers.find((t) => t.minQty === q && t.currency === c)?.unitMinor);
  const extras = ["ventilated", "cotton", "kids"];
  return {
    productId: p.id,
    slug: p.slug,
    name: { en: p.name.en ?? "", de: p.name.de ?? "", fr: p.name.fr ?? "" },
    description: { en: p.description?.en ?? "", de: p.description?.de ?? "", fr: p.description?.fr ?? "" },
    specs: {
      en: (p.specs?.en ?? []).join("\n"),
      de: (p.specs?.de ?? []).join("\n"),
      fr: (p.specs?.fr ?? []).join("\n"),
    },
    type: p.tags.find((t) => !extras.includes(t)) ?? "",
    extras: p.tags.filter((t) => extras.includes(t)),
    photo: p.photo ?? "white-suit-hives",
    layers: p.layers ? String(p.layers) : "",
    madeToMeasure: p.madeToMeasure,
    badge: p.badge ?? "",
    sizes: variants.map((v) => `${v.size ?? "One size"}: ${v.stock}`).join("\n"),
    retail: { GBP: minorToText(price("GBP")?.retailMinor), USD: minorToText(price("USD")?.retailMinor), EUR: minorToText(price("EUR")?.retailMinor) },
    trade: { GBP: minorToText(price("GBP")?.tradeMinor), USD: minorToText(price("USD")?.tradeMinor), EUR: minorToText(price("EUR")?.tradeMinor) },
    tiers: tierQtys.map((q) => `${q}: ${tierFor(q, "GBP")} / ${tierFor(q, "USD")} / ${tierFor(q, "EUR")}`).join("\n"),
  };
}

/** Products with their variants and GBP retail price, for portal tables. */
export async function productRows(where?: { manufacturerId: string }) {
  const rows = await db
    .select()
    .from(schema.product)
    .where(where ? eq(schema.product.manufacturerId, where.manufacturerId) : undefined)
    .orderBy(desc(schema.product.updatedAt));
  const ids = rows.map((r) => r.id);
  const [variants, prices] = ids.length
    ? await Promise.all([
        db.select().from(schema.productVariant).where(inArray(schema.productVariant.productId, ids)).orderBy(asc(schema.productVariant.id)),
        db.select().from(schema.productPrice).where(inArray(schema.productPrice.productId, ids)),
      ])
    : [[], []];
  return rows.map((r) => ({
    ...r,
    variants: variants.filter((v) => v.productId === r.id),
    gbp: prices.find((p) => p.productId === r.id && p.currency === "GBP")?.retailMinor ?? null,
  }));
}
