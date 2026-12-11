import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Currency } from "@/db/schema";
import { SAMPLE_DESCRIPTIONS, SAMPLE_PRODUCTS, SAMPLE_SIZES, SAMPLE_TRADE } from "@/content/sample-catalogue";

const CURRENCIES: Currency[] = ["GBP", "USD", "EUR"];

/** Stable ids, so every build worker and the running site agree. */
export const sampleProductId = (slug: string) => `p_${slug}`;
const variantId = (slug: string, i: number) => `v_${slug}_${i}`;

/**
 * Loads the SAMPLE catalogue (placeholder products and prices). Products are
 * live, flagged is_sample, and owned by no manufacturer. Returns how many
 * products were added; existing slugs are left alone.
 */
export async function seedSampleCatalogue(): Promise<number> {
  let added = 0;
  for (const [i, p] of SAMPLE_PRODUCTS.entries()) {
    const id = sampleProductId(p.id);
    const exists = await db.select({ id: schema.product.id }).from(schema.product).where(eq(schema.product.slug, p.id));
    if (exists.length) continue;
    const sizes = SAMPLE_SIZES[p.id] ?? ["One size"];
    await db.transaction(async (tx) => {
      await tx.insert(schema.product).values({
        id,
        slug: p.id,
        status: "live",
        name: p.name,
        description: SAMPLE_DESCRIPTIONS[p.id],
        specs: p.specs,
        tags: p.tags,
        photo: p.photo,
        layers: p.layers ?? null,
        madeToMeasure: p.badge === "madeToMeasure",
        badge: p.badge ?? null,
        isSample: true,
        sortOrder: (i + 1) * 10,
      });
      await tx.insert(schema.productVariant).values(
        sizes.map((size, n) => ({
          id: variantId(p.id, n),
          productId: id,
          sku: `BD-${p.id.toUpperCase()}-${size.replace(/[^A-Za-z0-9]+/g, "")}`,
          size,
          stock: 25,
        })),
      );
      await tx.insert(schema.productPrice).values(
        CURRENCIES.map((currency) => {
          const retail = p.price[currency] * 100;
          return { productId: id, currency, retailMinor: retail, tradeMinor: Math.round(retail * SAMPLE_TRADE.trade) };
        }),
      );
      await tx.insert(schema.priceTier).values(
        CURRENCIES.flatMap((currency) =>
          SAMPLE_TRADE.tiers.map((t) => ({
            productId: id,
            currency,
            minQty: t.minQty,
            unitMinor: Math.round(p.price[currency] * 100 * t.share),
          })),
        ),
      );
    });
    added++;
  }
  return added;
}
