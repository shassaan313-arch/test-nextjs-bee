import { GEO_KEYWORDS } from "@/content/geo-keywords";
import { getPage } from "@/content/pages";
import { TRADE_COPY } from "@/content/trade";
import { keywordRootPath } from "@/lib/geo";
import { MARKET_CODES, MARKETS } from "@/lib/markets";
import { pageCopy, pagePath, pathFor, tradePath } from "@/lib/routes";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

/**
 * /llms.txt: a short, curated guide to the site for AI assistants.
 * Hand-picked pages only; the sitemaps list everything.
 */
export function GET() {
  const gb = "en-gb" as const;
  const link = (title: string, path: string, note: string) => `- [${title}](${absoluteUrl(path)}): ${note}`;
  const page = (id: Parameters<typeof getPage>[0], note: string) => {
    const p = getPage(id);
    return link(pageCopy(p, gb).h1, pagePath(p, gb), note);
  };

  const text = `# ${SITE_NAME}

> ${SITE_NAME} is an online shop for beekeeping protective wear and equipment (bee suits, jackets, gloves, veils, hives and starter kits), selling to hobby beekeepers and, through trade accounts, to clubs, shops and commercial beekeepers in the UK, the US, Ireland, Germany and France.

Each country has its own folder with local prices, currency, delivery times and language: ${MARKET_CODES.map((m) => `${MARKETS[m].name} (${absoluteUrl(pathFor(m))})`).join(", ")}. Product pages state price, sizes, stock and delivery time. Suits can be made to measure from the buyer's own measurements.

Trade customers see trade prices excluding VAT, quantity pricing, quotes for mixed or custom orders, and payment on invoice once their account is approved.

## Buying guides

${page("bee-suits", "how to choose a bee suit: ventilated mesh versus cotton, sizing, veils, made-to-measure")}
${page("starter-kits", "what a beginner needs in the first season, and what a starter kit includes")}
${page("supplies", "overview of protective wear, hives and tools, by category")}
${page("beehive-types", "comparison of hive types (National, Langstroth, Warré, top bar and others)")}
${page("keeping-a-beehive", "step-by-step guide to starting with bees")}

## Trade and B2B

${link(TRADE_COPY.en.h1, tradePath(gb), "trade prices, quantity tiers, invoice terms and how to apply")}
- [Request a quote](${absoluteUrl(`/${gb}/trade/quote/`)}): price request for mixed, bulk or made-to-measure orders

## Other languages

${link("Imkeranzug (Deutsch)", pagePath(getPage("bee-suits"), "de"), "bee suit guide and shop for Germany, prices in euros")}
${link("Combinaison d'apiculteur (Français)", pagePath(getPage("bee-suits"), "fr"), "bee suit guide and shop for France, prices in euros")}
${link("Bee suits (United States)", pagePath(getPage("bee-suits"), "en-us"), "US prices in dollars and US delivery")}

## Optional

${GEO_KEYWORDS.filter((k) => !k.hub)
  .map((k) => link(k.copy.en.label, keywordRootPath(k, gb), "delivery by region and town, with postcodes covered"))
  .join("\n")}
- Place data on location pages comes from GeoNames (geonames.org), CC BY 4.0.
`;

  return new Response(text, {
    headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
