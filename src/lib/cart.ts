import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { db, dbReady, schema } from "@/db";
import type { Currency } from "@/db/schema";
import type { PhotoName } from "@/content/photos";
import { PHOTOS } from "@/content/photos";
import { PRICES_INCLUDE_TAX, shippingFor, VAT_RATE } from "@/content/shipping";
import { getTradePricing, unitPriceMinor, type TradePricing } from "./catalogue";
import { MARKETS, type Lang, type MarketCode } from "./markets";
import { approvedTrade, getSessionUser } from "./session";

export const CART_COOKIE = "bd_cart";

export interface CartLine {
  itemId: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string | null;
  sku: string;
  photo: PhotoName;
  qty: number;
  stock: number;
  madeToMeasure: boolean;
  manufacturerId: string | null;
  measurements: Record<string, number> | null;
  retailMinor: number;
  unitMinor: number;
  lineMinor: number;
  /** False when the product is no longer live or has no price in this currency. */
  available: boolean;
}

export interface CartView {
  id: string | null;
  lines: CartLine[];
  count: number;
  subtotalMinor: number;
  shippingMinor: number;
  /** VAT added on top (trade orders, prices excl. VAT). */
  taxAddedMinor: number;
  /** VAT already inside retail prices, for display and the order record. */
  taxIncludedMinor: number;
  totalMinor: number;
  currency: Currency;
  pricesIncludeTax: boolean;
  trade: { companyId: string; name: string; invoiceTermsDays: number | null } | null;
}

export async function cartIdFromCookie(): Promise<string | null> {
  return (await cookies()).get(CART_COOKIE)?.value ?? null;
}

/** Number of items in the visitor's cart (for the header badge). */
export async function cartCount(): Promise<number> {
  const id = await cartIdFromCookie();
  if (!id) return 0;
  await dbReady();
  const rows = await db.select({ qty: schema.cartItem.qty }).from(schema.cartItem).where(eq(schema.cartItem.cartId, id));
  return rows.reduce((n, r) => n + r.qty, 0);
}

/** The cart priced for a market: trade prices and quantity breaks for approved trade buyers. */
export async function loadCart(market: MarketCode): Promise<CartView> {
  const m = MARKETS[market];
  const lang: Lang = m.lang;
  const currency = m.currency;
  const id = await cartIdFromCookie();
  const user = await getSessionUser();
  const trade = await approvedTrade(user);
  const empty: CartView = {
    id,
    lines: [],
    count: 0,
    subtotalMinor: 0,
    shippingMinor: 0,
    taxAddedMinor: 0,
    taxIncludedMinor: 0,
    totalMinor: 0,
    currency,
    pricesIncludeTax: PRICES_INCLUDE_TAX[market],
    trade: trade ? { companyId: trade.id, name: trade.name, invoiceTermsDays: trade.invoiceTermsDays } : null,
  };
  if (!id) return empty;

  const rows = await db
    .select({ item: schema.cartItem, variant: schema.productVariant, product: schema.product })
    .from(schema.cartItem)
    .innerJoin(schema.productVariant, eq(schema.productVariant.id, schema.cartItem.variantId))
    .innerJoin(schema.product, eq(schema.product.id, schema.productVariant.productId))
    .where(eq(schema.cartItem.cartId, id))
    .orderBy(schema.cartItem.createdAt);
  if (!rows.length) return empty;

  const productIds = [...new Set(rows.map((r) => r.product.id))];
  const prices = await db
    .select()
    .from(schema.productPrice)
    .where(and(inArray(schema.productPrice.productId, productIds), eq(schema.productPrice.currency, currency)));
  const tradePricing = new Map<string, TradePricing>();
  if (trade) {
    for (const pid of productIds) tradePricing.set(pid, await getTradePricing(pid, currency));
  }
  // Quantity breaks count every size of the same product together.
  const qtyByProduct = new Map<string, number>();
  for (const r of rows) qtyByProduct.set(r.product.id, (qtyByProduct.get(r.product.id) ?? 0) + r.item.qty);

  const lines: CartLine[] = rows.map(({ item, variant, product }) => {
    const retail = prices.find((p) => p.productId === product.id)?.retailMinor;
    const available = product.status === "live" && retail != null;
    const unit = available
      ? unitPriceMinor(retail, qtyByProduct.get(product.id) ?? item.qty, tradePricing.get(product.id))
      : 0;
    return {
      itemId: item.id,
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name[lang] ?? product.name.en ?? product.slug,
      size: variant.size,
      sku: variant.sku,
      photo: product.photo && product.photo in PHOTOS ? (product.photo as PhotoName) : "white-suit-hives",
      qty: item.qty,
      stock: variant.stock,
      madeToMeasure: product.madeToMeasure,
      manufacturerId: product.manufacturerId,
      measurements: item.measurements ?? null,
      retailMinor: retail ?? 0,
      unitMinor: unit,
      lineMinor: unit * item.qty,
      available,
    };
  });

  const subtotal = lines.reduce((n, l) => n + l.lineMinor, 0);
  const shipping = shippingFor(market, subtotal);
  const rate = VAT_RATE[market];
  // Retail prices include VAT (shown as "includes"); trade prices exclude it, so it is added.
  const taxAdded = trade ? Math.round((subtotal + shipping) * rate) : 0;
  const taxIncluded = trade ? 0 : Math.round(((subtotal + shipping) * rate) / (1 + rate));
  return {
    ...empty,
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotalMinor: subtotal,
    shippingMinor: shipping,
    taxAddedMinor: taxAdded,
    taxIncludedMinor: taxIncluded,
    totalMinor: subtotal + shipping + taxAdded,
  };
}
