import { getPage, PAGES } from "@/content/pages";
import type { PageCopy, PageDef, PageId } from "@/content/types";
import { MARKET_CODES, MARKETS, type Lang, type MarketCode } from "./markets";

export function pathFor(market: MarketCode, slug: string[] = []): string {
  return slug.length ? `/${market}/${slug.join("/")}/` : `/${market}/`;
}

function fill(text: string, market: MarketCode): string {
  return text.replaceAll("{country}", MARKETS[market].inCountry);
}

/** Copy for a page in one market: language copy + market overrides, placeholders filled. */
export function pageCopy(page: PageDef, market: MarketCode): PageCopy {
  const base = page.copy[MARKETS[market].lang];
  const merged = { ...base, ...page.overrides?.[market] };
  return {
    ...merged,
    title: fill(merged.title, market),
    description: fill(merged.description, market),
    h1: fill(merged.h1, market),
    answer: fill(merged.answer, market),
    sections: merged.sections.map((s) => ({
      ...s,
      paragraphs: s.paragraphs?.map((p) => fill(p, market)),
    })),
    faqs: merged.faqs.map((f) => ({ q: f.q, a: fill(f.a, market) })),
  };
}

export function pagePath(page: PageDef, market: MarketCode): string {
  return pathFor(market, page.copy[MARKETS[market].lang].slug);
}

/** Link to a page, optionally preselecting a product filter via the URL hash. */
export function categoryHref(market: MarketCode, page: PageId, filter?: string): string {
  return `${pagePath(getPage(page), market)}${filter ? `#${filter}` : ""}`;
}

/** URL-safe id for a heading, used for in-page links. */
export function anchorId(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The same page in every market, for hreflang. */
export function pageAlternates(page: PageDef): Record<MarketCode, string> {
  return Object.fromEntries(
    MARKET_CODES.map((m) => [m, pagePath(page, m)]),
  ) as Record<MarketCode, string>;
}

export function homeAlternates(): Record<MarketCode, string> {
  return Object.fromEntries(
    MARKET_CODES.map((m) => [m, pathFor(m)]),
  ) as Record<MarketCode, string>;
}

/** Folder for product pages: /en-gb/products/aerlite-suit/ */
export const PRODUCT_SEGMENT: Record<Lang, string> = { en: "products", de: "produkte", fr: "produits" };

export function productPath(market: MarketCode, slug: string): string {
  return pathFor(market, [PRODUCT_SEGMENT[MARKETS[market].lang], slug]);
}

export function productAlternates(slug: string): Record<MarketCode, string> {
  return Object.fromEntries(MARKET_CODES.map((m) => [m, productPath(m, slug)])) as Record<MarketCode, string>;
}

/** The product slug when a path is a product page, else null. */
export function productSlugOf(market: MarketCode, slug: string[]): string | null {
  return slug.length === 2 && slug[0] === PRODUCT_SEGMENT[MARKETS[market].lang] ? slug[1] : null;
}

const same = (a: string[], b: string[]) =>
  a.length === b.length && a.every((s, i) => s === b[i]);

/** The content page at a path, if any. */
export function resolvePage(market: MarketCode, slug: string[]): PageDef | null {
  const lang = MARKETS[market].lang;
  return PAGES.find((p) => same(p.copy[lang].slug, slug)) ?? null;
}

/** Every path under a market folder except the home page. */
/** Every content page path under a market folder except the home page. */
export function allSlugs(market: MarketCode): string[][] {
  const lang = MARKETS[market].lang;
  return PAGES.map((p) => p.copy[lang].slug);
}

/**
 * Map from a path (without trailing slash) to the same page in each market,
 * used by the country switcher. Locations exist in one market only, so they
 * are left out and the switcher falls back to the market home page.
 */
export function switcherIndex(): Record<string, Record<MarketCode, string>> {
  const index: Record<string, Record<MarketCode, string>> = {};
  const groups = [homeAlternates(), tradeAlternates(), ...PAGES.map(pageAlternates)];
  for (const alternates of groups) {
    for (const path of Object.values(alternates)) {
      index[path.replace(/\/$/, "")] = alternates;
    }
  }
  return index;
}

/** Trade landing page, the same folder in every market: /de/trade/ */
export function tradePath(market: MarketCode): string {
  return pathFor(market, ["trade"]);
}

export function tradeAlternates(): Record<MarketCode, string> {
  return Object.fromEntries(MARKET_CODES.map((m) => [m, tradePath(m)])) as Record<MarketCode, string>;
}
