import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, dbReady, schema } from "@/db";
import type { Currency } from "@/db/schema";
import type { PhotoName } from "@/content/photos";
import { PHOTOS } from "@/content/photos";
import type { Product, ProductBadge, ProductTag } from "@/content/products";
import type { PageId } from "@/content/types";
import type { Lang } from "@/lib/markets";

export const CATALOGUE_TAG = "catalogue";

export interface Variant {
  id: string;
  sku: string;
  size: string | null;
  stock: number;
}

/** A live product as the shop shows it: the card shape plus detail-page data. */
export interface CatalogueProduct extends Product {
  dbId: string;
  description: Record<Lang, string>;
  madeToMeasure: boolean;
  isSample: boolean;
  manufacturerId: string | null;
  variants: Variant[];
  /** Retail price in minor units per currency. */
  retailMinor: Record<Currency, number>;
}

const WEAR_TAGS: ProductTag[] = ["suit", "jacket", "smock", "veil", "trousers", "gloves", "kids"];
const TONES: Product["tone"][] = ["cream", "sage", "sand", "mist"];

/** Which shop pages list a product, from what it is. */
export function pagesForTags(tags: ProductTag[]): PageId[] {
  const pages = new Set<PageId>();
  if (tags.some((t) => WEAR_TAGS.includes(t))) pages.add("bee-suits");
  if (tags.includes("kit") || tags.includes("hive")) pages.add("starter-kits");
  pages.add("supplies");
  return [...pages];
}

function toneFor(slug: string): Product["tone"] {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

function localised<T>(value: Partial<Record<Lang, T>> | null | undefined, fallback: T): Record<Lang, T> {
  const en = value?.en ?? fallback;
  return { en, de: value?.de ?? en, fr: value?.fr ?? en };
}

const isPhoto = (name: string | null): name is PhotoName => !!name && name in PHOTOS;

async function loadLive(where?: ReturnType<typeof eq>): Promise<CatalogueProduct[]> {
  await dbReady();
  const rows = await db
    .select()
    .from(schema.product)
    .where(where ? and(eq(schema.product.status, "live"), where) : eq(schema.product.status, "live"))
    .orderBy(asc(schema.product.sortOrder), asc(schema.product.createdAt));
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [variants, prices] = await Promise.all([
    db.select().from(schema.productVariant).where(inArray(schema.productVariant.productId, ids)).orderBy(asc(schema.productVariant.id)),
    db.select().from(schema.productPrice).where(inArray(schema.productPrice.productId, ids)),
  ]);

  return rows.flatMap((r) => {
    const price = Object.fromEntries(
      prices.filter((p) => p.productId === r.id).map((p) => [p.currency, p.retailMinor]),
    ) as Partial<Record<Currency, number>>;
    // A product needs a price in every market currency to be sold.
    if (price.GBP == null || price.USD == null || price.EUR == null) return [];
    const retailMinor = price as Record<Currency, number>;
    const tags = r.tags as ProductTag[];
    return [
      {
        id: r.slug,
        dbId: r.id,
        name: localised(r.name, r.slug),
        description: localised(r.description, ""),
        specs: localised(r.specs, [] as string[]),
        tags,
        photo: isPhoto(r.photo) ? r.photo : "white-suit-hives",
        tone: toneFor(r.slug),
        layers: r.layers === 1 || r.layers === 2 || r.layers === 3 ? r.layers : undefined,
        badge: (r.badge ?? undefined) as ProductBadge | undefined,
        price: { GBP: retailMinor.GBP / 100, USD: retailMinor.USD / 100, EUR: retailMinor.EUR / 100 },
        retailMinor,
        pages: pagesForTags(tags),
        madeToMeasure: r.madeToMeasure,
        isSample: r.isSample,
        manufacturerId: r.manufacturerId,
        variants: variants
          .filter((v) => v.productId === r.id)
          .map((v) => ({ id: v.id, sku: v.sku, size: v.size, stock: v.stock })),
      } satisfies CatalogueProduct,
    ];
  });
}

/** Every live product. Cached; manufacturer and admin changes call updateTag(CATALOGUE_TAG). */
export async function getLiveCatalogue(): Promise<CatalogueProduct[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  return loadLive();
}

export async function catalogueFor(page: PageId): Promise<CatalogueProduct[]> {
  return (await getLiveCatalogue()).filter((p) => p.pages.includes(page));
}

export async function getLiveProduct(slug: string): Promise<CatalogueProduct | undefined> {
  return (await getLiveCatalogue()).find((p) => p.id === slug);
}

export interface TradePricing {
  tradeMinor: number | null;
  tiers: { minQty: number; unitMinor: number }[];
}

/** Trade price and quantity breaks. Only call for approved trade buyers. */
export async function getTradePricing(productDbId: string, currency: Currency): Promise<TradePricing> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  await dbReady();
  const [price] = await db
    .select({ trade: schema.productPrice.tradeMinor })
    .from(schema.productPrice)
    .where(and(eq(schema.productPrice.productId, productDbId), eq(schema.productPrice.currency, currency)));
  const tiers = await db
    .select({ minQty: schema.priceTier.minQty, unitMinor: schema.priceTier.unitMinor })
    .from(schema.priceTier)
    .where(and(eq(schema.priceTier.productId, productDbId), eq(schema.priceTier.currency, currency)))
    .orderBy(asc(schema.priceTier.minQty));
  return { tradeMinor: price?.trade ?? null, tiers };
}

/** Unit price for a quantity: retail, or trade with the best tier that applies. */
export function unitPriceMinor(retail: number, qty: number, trade?: TradePricing): number {
  if (!trade) return retail;
  let unit = trade.tradeMinor ?? retail;
  for (const t of trade.tiers) if (qty >= t.minQty) unit = Math.min(unit, t.unitMinor);
  return unit;
}
