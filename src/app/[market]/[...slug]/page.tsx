import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/content-page";
import { GeoRegionPage, GeoRootPage, GeoTownPage, regionHeading, rootHeading } from "@/components/geo-page";
import { ProductPage } from "@/components/product-page";
import { GEO_KEYWORDS } from "@/content/geo-keywords";
import { getLiveCatalogue, getLiveProduct } from "@/lib/catalogue";
import { geoData, keywordRootPath, keywordRootSegment, regionPath, resolveGeo, townIndexable, townPath, townsIn } from "@/lib/geo";
import { fmt } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import {
  allSlugs,
  pageAlternates,
  pageCopy,
  pagePath,
  PRODUCT_SEGMENT,
  productAlternates,
  productPath,
  productSlugOf,
  resolvePage,
} from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ market: string; slug: string[] }> };

/**
 * Prerender every content page, live product, keyword root and region page
 * for each market. Town pages (20k+) render on first request and are cached.
 */
export async function generateStaticParams({ params }: { params: { market: string } }) {
  if (!isMarket(params.market)) return [];
  const market = params.market;
  const segment = PRODUCT_SEGMENT[MARKETS[market].lang];
  // In development this runs in a separate worker, and the embedded local
  // database allows one process: products render on demand there instead.
  const canQuery = !!process.env.DATABASE_URL || process.env.NEXT_PHASE === "phase-production-build";
  const products = canQuery ? await getLiveCatalogue() : [];
  const geo = GEO_KEYWORDS.flatMap((k) => {
    const root = keywordRootSegment(k, market);
    return [...(k.hub ? [] : [[root]]), ...geoData(market).regions.map((r) => [root, r.slug])];
  });
  return [
    ...allSlugs(market).map((slug) => ({ slug })),
    ...products.map((p) => ({ slug: [segment, p.id] })),
    ...geo.map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { market, slug } = await params;
  if (!isMarket(market)) return {};
  const m = MARKETS[market];

  const page = resolvePage(market, slug);
  if (page) {
    const copy = pageCopy(page, market);
    return buildMetadata({
      market,
      path: pagePath(page, market),
      title: copy.title,
      description: copy.description,
      alternates: pageAlternates(page),
      type: page.kind === "guide" ? "article" : "website",
    });
  }

  const productSlug = productSlugOf(market, slug);
  if (productSlug) {
    const product = await getLiveProduct(productSlug);
    if (!product) return {};
    const name = product.name[m.lang];
    return buildMetadata({
      market,
      path: productPath(market, product.id),
      title: name,
      description: product.description[m.lang].slice(0, 158) || product.specs[m.lang].join(" · "),
      alternates: productAlternates(product.id),
      // Placeholder products stay out of search results.
      index: !product.isSample,
    });
  }

  const geo = resolveGeo(market, slug);
  if (!geo) return {};
  const copy = geo.keyword.copy[m.lang];
  // Location pages exist in one market only, so they carry no hreflang alternates.
  if (geo.kind === "root") {
    return buildMetadata({
      market,
      path: keywordRootPath(geo.keyword, market),
      title: rootHeading(geo.keyword, market),
      description: copy.rootIntro,
    });
  }
  if (geo.kind === "region") {
    const towns = townsIn(market, geo.region.slug);
    return buildMetadata({
      market,
      path: regionPath(geo.keyword, market, geo.region),
      title: `${regionHeading(geo.keyword, market, geo.region.name)}, ${m.name}`,
      description: fmt(copy.regionIntro, {
        region: geo.region.name,
        count: towns.length,
        largest: towns.slice(0, 3).map((t) => t.name).join(", "),
      }),
    });
  }
  const place = geo.town.name;
  return buildMetadata({
    market,
    path: townPath(geo.keyword, market, geo.town),
    title: fmt(copy.title, { place, region: geo.town.region.name }),
    description: fmt(copy.description, { place, region: geo.town.region.name }),
    index: townIndexable(geo.town),
  });
}

/**
 * This route decides from the URL whether a page exists, and must answer an
 * unknown path with a real HTTP 404 (a 200 "soft 404" hurts SEO). Reading
 * `params` inside Suspense would send 200 before notFound() runs, so the route
 * opts out of instant-navigation validation instead.
 */
export const instant = false;

export default async function CatchAllPage({ params }: Props) {
  const { market, slug } = await params;
  if (!isMarket(market)) notFound();

  const page = resolvePage(market, slug);
  if (page) return <ContentPage page={page} market={market} />;

  const productSlug = productSlugOf(market, slug);
  if (productSlug) {
    const product = await getLiveProduct(productSlug);
    if (!product) notFound();
    return <ProductPage product={product} market={market} />;
  }

  const geo = resolveGeo(market, slug);
  if (!geo) notFound();
  if (geo.kind === "root") return <GeoRootPage market={market} keywordId={geo.keyword.id} />;
  if (geo.kind === "region") return <GeoRegionPage market={market} keywordId={geo.keyword.id} regionSlug={geo.region.slug} />;
  return (
    <GeoTownPage market={market} keywordId={geo.keyword.id} regionSlug={geo.town.region.slug} townSlug={geo.town.slug} />
  );
}
