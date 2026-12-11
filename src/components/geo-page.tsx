import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { GEO_KEYWORDS, geoKeyword, type GeoCopy, type GeoKeyword } from "@/content/geo-keywords";
import { getPage } from "@/content/pages";
import type { PhotoName } from "@/content/photos";
import { SHIPPING } from "@/content/shipping";
import { CATALOGUE_TAG, getLiveCatalogue } from "@/lib/catalogue";
import {
  findRegion,
  findTown,
  geoData,
  keywordRootPath,
  nearbyTowns,
  regionPath,
  townPath,
  townsIn,
  type Town,
} from "@/lib/geo";
import { ui } from "@/lib/i18n";
import { AREA_LABEL, geoText } from "@/lib/i18n-geo";
import { fmt, shopText } from "@/lib/i18n-shop";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { formatMinor } from "@/lib/money";
import { pageCopy, pathFor } from "@/lib/routes";
import { faqLd } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import type { Crumb } from "./breadcrumbs";
import { IconPin, IconTruck } from "./icons";
import { JsonLd } from "./json-ld";
import { PageHero } from "./page-hero";
import { ProductCard } from "./product-card";
import { FaqList, SectionHead } from "./sections";

const PHOTO: Record<string, PhotoName> = {
  "bee-suits": "white-suit-hives",
  "beekeeping-supplies": "apiary-row",
  "beekeeping-starter-kits": "smoker-veil",
  "beekeeping-jackets": "yellow-jacket",
  beehives: "hive-single",
  "beekeeping-gloves": "gloves",
};

type Section = "products" | "advice" | "delivery" | "facts" | "nearby" | "faq" | "other" | "trade";

/** Each keyword lays its town page out differently. */
const LAYOUT: Record<string, Section[]> = {
  "bee-suits": ["products", "advice", "delivery", "facts", "faq", "nearby", "other"],
  "beekeeping-supplies": ["facts", "products", "delivery", "trade", "advice", "nearby", "other", "faq"],
  "beekeeping-starter-kits": ["advice", "products", "faq", "delivery", "facts", "nearby", "other"],
  "beekeeping-jackets": ["products", "faq", "advice", "delivery", "nearby", "facts", "other"],
  beehives: ["products", "facts", "advice", "delivery", "trade", "faq", "nearby", "other"],
  "beekeeping-gloves": ["products", "delivery", "advice", "faq", "other", "nearby", "facts"],
};

function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

const IN: Record<string, string> = { en: "in", de: "in", fr: "en" };

/** "Beehives in Texas", "Bienenbeuten in Bayern", "Ruches en Bretagne". */
export function regionHeading(k: GeoKeyword, market: MarketCode, regionName: string): string {
  const lang = MARKETS[market].lang;
  return `${k.copy[lang].label} ${IN[lang]} ${regionName}`;
}

/** "Beehives across the UK", "Ruches partout en France". */
export function rootHeading(k: GeoKeyword, market: MarketCode): string {
  const m = MARKETS[market];
  return `${k.copy[m.lang].label} ${m.inCountry}`;
}

function fill(text: string, v: Record<string, string | number>) {
  return fmt(text, v);
}

async function productsFor(k: GeoKeyword) {
  return (await getLiveCatalogue()).filter((p) => p.tags.some((t) => k.tags.includes(t))).slice(0, 4);
}

function crumbsFor(k: GeoKeyword, market: MarketCode, copy: GeoCopy, extra: Crumb[]): Crumb[] {
  const t = ui(MARKETS[market].lang);
  const root = k.hub ? pageCopy(getPage(k.hub), market).h1 : copy.label;
  return [{ name: t.home, path: pathFor(market) }, { name: root, path: keywordRootPath(k, market) }, ...extra];
}

function ProductRow({ products, market }: { products: Awaited<ReturnType<typeof productsFor>>; market: MarketCode }) {
  if (!products.length) return null;
  return (
    <ul className="product-grid">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} market={market} />
        </li>
      ))}
    </ul>
  );
}

/** Town page: /{market}/{keyword}/{region}/{town}/ */
export async function GeoTownPage({
  market,
  keywordId,
  regionSlug,
  townSlug,
}: {
  market: MarketCode;
  keywordId: string;
  regionSlug: string;
  townSlug: string;
}) {
  "use cache";
  cacheLife("days");
  cacheTag(CATALOGUE_TAG, "geo");
  const k = geoKeyword(keywordId);
  const town = findTown(market, regionSlug, townSlug)!;
  const m = MARKETS[market];
  const lang = m.lang;
  const copy = k.copy[lang];
  const g = geoText(lang);
  const s = shopText(lang);
  const ship = SHIPPING[market];
  const num = new Intl.NumberFormat(m.hreflang);
  const vars = {
    place: town.name,
    region: town.region.name,
    area: town.area,
    pop: num.format(town.population),
    days: ship.days,
    free: formatMinor(ship.freeOverMinor, m.currency, m.hreflang),
    flat: formatMinor(ship.flatMinor, m.currency, m.hreflang),
  };
  const h = hash(`${k.id}/${town.region.slug}/${town.slug}`);
  const intro = fill(copy.intros[h % copy.intros.length], vars);
  const products = await productsFor(k);
  const near = nearbyTowns(market, town, 8);
  const path = townPath(k, market, town);
  const crumbs = crumbsFor(k, market, copy, [
    { name: town.region.name, path: regionPath(k, market, town.region) },
    { name: town.name, path },
  ]);

  const faqs = copy.faqs.map((f) => ({ q: fill(f.q, vars), a: fill(f.a, vars) }));

  const sections: Record<Section, React.ReactNode> = {
    products: (
      <section className="container section-tight" key="products">
        <SectionHead title={fill(g.shop, { label: copy.label, place: town.name })} link={{ href: keywordRootPath(k, market), label: ui(lang).viewAll }} />
        <ProductRow products={products} market={market} />
      </section>
    ),
    advice: (
      <section className="container section-tight" key="advice">
        <div className="geo-advice">
          <h2>{copy.adviceTitle}</h2>
          <ol>
            {copy.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
      </section>
    ),
    delivery: (
      <section className="container section-tight" key="delivery">
        <div className="geo-delivery">
          <div>
            <IconTruck size={26} />
            <h2>{fill(g.deliveryTitle, vars)}</h2>
            <p>{fill(g.deliveryBody, vars)}</p>
          </div>
          <div>
            <h3>{fill(market === "en-us" ? g.postcodesUs : g.postcodes, vars)}</h3>
            {town.postcodes.length ? (
              <ul className="postcode-list">
                {town.postcodes.map((pc) => (
                  <li key={pc}>{pc}</li>
                ))}
              </ul>
            ) : (
              <p className="muted">{fill(g.postcodesNone, vars)}</p>
            )}
          </div>
        </div>
      </section>
    ),
    facts: (
      <section className="container section-tight" key="facts">
        <h2 className="geo-h2">{fill(g.facts, vars)}</h2>
        <dl className="geo-facts">
          <div>
            <dt>{g.region}</dt>
            <dd>
              <Link href={regionPath(k, market, town.region)}>{town.region.name}</Link>
            </dd>
          </div>
          {town.area && (
            <div>
              <dt>{AREA_LABEL[market] ?? g.area}</dt>
              <dd>{town.area}</dd>
            </div>
          )}
          {town.population > 0 && (
            <div>
              <dt>{g.population}</dt>
              <dd>{vars.pop}</dd>
            </div>
          )}
          {town.elevation != null && (
            <div>
              <dt>{g.elevation}</dt>
              <dd>{num.format(town.elevation)} m</dd>
            </div>
          )}
          <div>
            <dt>{g.coordinates}</dt>
            <dd>
              {town.lat.toFixed(3)}, {town.lng.toFixed(3)}
            </dd>
          </div>
        </dl>
      </section>
    ),
    nearby: (
      <section className="container section-tight" key="nearby">
        <h2 className="geo-h2">{fill(g.nearby, { label: copy.label, place: town.name })}</h2>
        <ul className="location-chips">
          {near.map(({ town: t, km }) => (
            <li key={`${t.region.slug}/${t.slug}`}>
              <Link href={townPath(k, market, t)}>
                <IconPin size={16} /> {t.name} <small>{fill(g.km, { n: Math.round(km) })}</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    faq: (
      <section className="container section-tight" key="faq">
        <h2 className="geo-h2">{fill(g.faq, vars)}</h2>
        <FaqList faqs={faqs} />
      </section>
    ),
    other: (
      <section className="container section-tight" key="other">
        <h2 className="geo-h2">{fill(g.otherKeywords, vars)}</h2>
        <ul className="location-chips">
          {GEO_KEYWORDS.filter((o) => o.id !== k.id).map((o) => (
            <li key={o.id}>
              <Link href={townPath(o, market, town)}>{fill(o.copy[lang].h1, vars)}</Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    trade: (
      <section className="container section-tight" key="trade">
        <div className="geo-trade">
          <p>{fill(g.trade, vars)}</p>
          <div className="geo-trade-links">
            <Link href={`/${market}/trade/apply/`} className="button button-honey">
              {g.tradeCta}
            </Link>
            <Link href={`/${market}/trade/quote/`} className="button button-outline">
              {g.quoteCta}
            </Link>
          </div>
        </div>
      </section>
    ),
  };

  return (
    <>
      <PageHero
        crumbs={crumbs}
        eyebrow={
          <>
            <IconPin size={16} /> {town.region.name}
            {town.area && ` · ${town.area}`}
          </>
        }
        title={fill(copy.h1, vars)}
        photo={PHOTO[k.id]}
        lang={lang}
      >
        <p className="lead">{intro}</p>
        <p className="geo-hero-meta">
          <IconTruck size={18} /> {fill(s.inStock, { days: ship.days })}
        </p>
      </PageHero>
      {(LAYOUT[k.id] ?? LAYOUT["bee-suits"]).map((id) => sections[id])}
      <p className="container geo-source">{g.source}</p>
      <JsonLd data={faqLd(faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: fill(copy.h1, vars),
          url: absoluteUrl(path),
          inLanguage: m.hreflang,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
          about: {
            "@type": "Place",
            name: town.name,
            geo: { "@type": "GeoCoordinates", latitude: town.lat, longitude: town.lng },
            address: { "@type": "PostalAddress", addressLocality: town.name, addressRegion: town.region.name, addressCountry: ship.country },
          },
        }}
      />
    </>
  );
}

/** Region page: /{market}/{keyword}/{region}/ */
export async function GeoRegionPage({ market, keywordId, regionSlug }: { market: MarketCode; keywordId: string; regionSlug: string }) {
  "use cache";
  cacheLife("days");
  cacheTag(CATALOGUE_TAG, "geo");
  const k = geoKeyword(keywordId);
  const region = findRegion(market, regionSlug)!;
  const m = MARKETS[market];
  const lang = m.lang;
  const copy = k.copy[lang];
  const g = geoText(lang);
  const towns = townsIn(market, regionSlug);
  const largest = towns.slice(0, 3).map((t) => t.name).join(", ");
  const products = await productsFor(k);
  const crumbs = crumbsFor(k, market, copy, [{ name: region.name, path: regionPath(k, market, region) }]);

  return (
    <>
      <PageHero crumbs={crumbs} eyebrow={<><IconPin size={16} /> {m.name}</>} title={regionHeading(k, market, region.name)} photo={PHOTO[k.id]} lang={lang}>
        <p className="lead">{fill(copy.regionIntro, { region: region.name, count: towns.length, largest })}</p>
      </PageHero>
      <section className="container section-tight">
        <ProductRow products={products} market={market} />
      </section>
      <section className="container section-tight">
        <div className="geo-advice">
          <h2>{copy.adviceTitle}</h2>
          <ol>
            {copy.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
      </section>
      <section className="container section-tight">
        <h2 className="geo-h2">{fill(g.allTowns, { count: towns.length, region: region.name })}</h2>
        <ul className="town-list">
          {towns.map((t) => (
            <li key={t.slug}>
              <Link href={townPath(k, market, t)}>{t.name}</Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="container geo-source">{g.source}</p>
    </>
  );
}

/** Region list used on keyword roots and on hub pages. */
export function RegionList({ k, market }: { k: GeoKeyword; market: MarketCode }) {
  const g = geoText(MARKETS[market].lang);
  return (
    <section className="container section-tight">
      <SectionHead title={g.regions} />
      <ul className="location-chips">
        {geoData(market).regions.map((r) => (
          <li key={r.slug}>
            <Link href={regionPath(k, market, r)}>
              <IconPin size={16} /> {r.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Keyword root without a content page: /{market}/{keyword}/ */
export async function GeoRootPage({ market, keywordId }: { market: MarketCode; keywordId: string }) {
  "use cache";
  cacheLife("days");
  cacheTag(CATALOGUE_TAG, "geo");
  const k = geoKeyword(keywordId);
  const m = MARKETS[market];
  const copy = k.copy[m.lang];
  const products = await productsFor(k);
  const crumbs = crumbsFor(k, market, copy, []);
  const top: Town[] = geoData(market).towns.slice(0, 24);
  const g = geoText(m.lang);
  const vars = {
    place: m.name,
    days: SHIPPING[market].days,
    free: formatMinor(SHIPPING[market].freeOverMinor, m.currency, m.hreflang),
  };

  return (
    <>
      <PageHero crumbs={crumbs} title={rootHeading(k, market)} photo={PHOTO[k.id]} lang={m.lang}>
        <p className="lead">{copy.rootIntro}</p>
      </PageHero>
      <section className="container section-tight">
        <ProductRow products={products} market={market} />
      </section>
      <section className="container section-tight">
        <div className="geo-advice">
          <h2>{copy.adviceTitle}</h2>
          <ol>
            {copy.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
      </section>
      <RegionList k={k} market={market} />
      <section className="container section-tight">
        <ul className="town-list">
          {top.map((t) => (
            <li key={`${t.region.slug}/${t.slug}`}>
              <Link href={townPath(k, market, t)}>{t.name}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="container section-tight">
        <FaqList faqs={copy.faqs.map((f) => ({ q: fill(f.q, vars), a: fill(f.a, vars) }))} />
      </section>
      <p className="container geo-source">{g.source}</p>
    </>
  );
}

