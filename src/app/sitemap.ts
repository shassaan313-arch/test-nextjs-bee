import type { MetadataRoute } from "next";
import { PAGES } from "@/content/pages";
import { getLiveCatalogue } from "@/lib/catalogue";
import { geoUrls, SITEMAP_CHUNK, sitemapIds } from "@/lib/geo";
import { isMarket, MARKET_CODES, MARKETS, type MarketCode } from "@/lib/markets";
import { homeAlternates, pageAlternates, pathFor, productAlternates, tradeAlternates } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";

/**
 * Sitemaps per market: /sitemap/en-gb.xml holds the home page, content pages
 * and products; /sitemap/en-gb-geo-0.xml, -1, … hold the location pages in
 * chunks below the 50,000-URL limit.
 */
export async function generateSitemaps() {
  return sitemapIds().map((id) => ({ id }));
}

function languages(alternates: Record<string, string>) {
  return Object.fromEntries(MARKET_CODES.map((m) => [MARKETS[m].hreflang, absoluteUrl(alternates[m])]));
}

function parseId(id: string): { market: MarketCode; chunk: number | null } | null {
  const match = /^(.+?)(?:-geo-(\d+))?$/.exec(id);
  if (!match || !isMarket(match[1])) return null;
  return { market: match[1], chunk: match[2] != null ? Number(match[2]) : null };
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const parsed = parseId(await props.id);
  if (!parsed) return [];
  const { market, chunk } = parsed;

  if (chunk != null) {
    return geoUrls(market)
      .slice(chunk * SITEMAP_CHUNK, (chunk + 1) * SITEMAP_CHUNK)
      .map((path) => ({ url: absoluteUrl(path) }));
  }

  const newest = PAGES.map((p) => p.updated).sort().at(-1);
  // Placeholder products stay out of the sitemap, as they are noindex.
  const products = (await getLiveCatalogue()).filter((p) => !p.isSample);
  return [
    {
      url: absoluteUrl(pathFor(market)),
      lastModified: newest,
      alternates: { languages: languages(homeAlternates()) },
    },
    ...PAGES.map((page) => ({
      url: absoluteUrl(pageAlternates(page)[market]),
      lastModified: page.updated,
      alternates: { languages: languages(pageAlternates(page)) },
    })),
    { url: absoluteUrl(tradeAlternates()[market]), alternates: { languages: languages(tradeAlternates()) } },
    ...products.map((p) => ({
      url: absoluteUrl(productAlternates(p.id)[market]),
      alternates: { languages: languages(productAlternates(p.id)) },
    })),
  ];
}
