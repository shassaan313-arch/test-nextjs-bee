import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { GEO_INDEX, GEO_KEYWORDS, type GeoKeyword } from "@/content/geo-keywords";
import { getPage } from "@/content/pages";
import { MARKET_CODES, MARKETS, type MarketCode } from "./markets";
import { pathFor } from "./routes";

/**
 * Towns and regions from GeoNames (CC BY 4.0), built by scripts/geo-build.mjs
 * into data/geo/<market>.json and read once per server process.
 */

export interface Region {
  slug: string;
  name: string;
}

export interface Town {
  slug: string;
  name: string;
  region: Region;
  /** County, département, nation or province, when known. */
  area: string;
  lat: number;
  lng: number;
  population: number;
  elevation: number | null;
  postcodes: string[];
}

interface GeoData {
  source: string;
  regions: Region[];
  towns: Town[];
  byRegion: Map<string, Town[]>;
  regionBySlug: Map<string, Region>;
}

type RawTown = [string, string, number, string, number, number, number, number | null, string[]];

const cache = new Map<MarketCode, GeoData>();

export function geoData(market: MarketCode): GeoData {
  let data = cache.get(market);
  if (data) return data;
  const raw = JSON.parse(readFileSync(path.join(process.cwd(), "data", "geo", `${market}.json`), "utf8")) as {
    source: string;
    regions: [string, string][];
    towns: RawTown[];
  };
  const regions = raw.regions.map(([slug, name]) => ({ slug, name }));
  const towns = raw.towns.map(
    ([slug, name, ri, area, lat, lng, population, elevation, postcodes]): Town => ({
      slug,
      name,
      region: regions[ri],
      area,
      lat,
      lng,
      population,
      elevation,
      postcodes,
    }),
  );
  const byRegion = new Map<string, Town[]>();
  for (const t of towns) {
    const list = byRegion.get(t.region.slug) ?? [];
    list.push(t);
    byRegion.set(t.region.slug, list);
  }
  data = { source: raw.source, regions, towns, byRegion, regionBySlug: new Map(regions.map((r) => [r.slug, r])) };
  cache.set(market, data);
  return data;
}

export function findTown(market: MarketCode, regionSlug: string, townSlug: string): Town | undefined {
  return geoData(market).byRegion.get(regionSlug)?.find((t) => t.slug === townSlug);
}

export function findRegion(market: MarketCode, regionSlug: string): Region | undefined {
  return geoData(market).regionBySlug.get(regionSlug);
}

export function townsIn(market: MarketCode, regionSlug: string): Town[] {
  return geoData(market).byRegion.get(regionSlug) ?? [];
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Closest towns in the same market, with distances. */
export function nearbyTowns(market: MarketCode, town: Town, n = 8): { town: Town; km: number }[] {
  return geoData(market)
    .towns.filter((t) => t !== town)
    .map((t) => ({ town: t, km: distanceKm(town, t) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

/** URL segment of a keyword's root page in a market. */
export function keywordRootSegment(k: GeoKeyword, market: MarketCode): string {
  const lang = MARKETS[market].lang;
  return k.hub ? getPage(k.hub).copy[lang].slug.join("/") : k.segment[lang];
}

export function keywordRootPath(k: GeoKeyword, market: MarketCode): string {
  return pathFor(market, [keywordRootSegment(k, market)]);
}

export function regionPath(k: GeoKeyword, market: MarketCode, region: Region): string {
  return pathFor(market, [keywordRootSegment(k, market), region.slug]);
}

export function townPath(k: GeoKeyword, market: MarketCode, town: Town): string {
  return pathFor(market, [keywordRootSegment(k, market), town.region.slug, town.slug]);
}

export type GeoMatch =
  | { kind: "root"; keyword: GeoKeyword }
  | { kind: "region"; keyword: GeoKeyword; region: Region }
  | { kind: "town"; keyword: GeoKeyword; town: Town };

/** Resolves /{keyword}/, /{keyword}/{region}/ and /{keyword}/{region}/{town}/. */
export function resolveGeo(market: MarketCode, slug: string[]): GeoMatch | null {
  if (slug.length < 1 || slug.length > 3) return null;
  const keyword = GEO_KEYWORDS.find((k) => keywordRootSegment(k, market) === slug[0]);
  if (!keyword) return null;
  if (slug.length === 1) return keyword.hub ? null : { kind: "root", keyword };
  const region = findRegion(market, slug[1]);
  if (!region) return null;
  if (slug.length === 2) return { kind: "region", keyword, region };
  const town = findTown(market, slug[1], slug[2]);
  return town ? { kind: "town", keyword, town } : null;
}

export function townIndexable(town: Town): boolean {
  return GEO_INDEX.mode === "all" || town.population >= GEO_INDEX.minPopulation;
}

/** Every location URL for a market, in a stable order (for sitemaps). */
export function geoUrls(market: MarketCode): string[] {
  const data = geoData(market);
  const urls: string[] = [];
  for (const k of GEO_KEYWORDS) {
    if (!k.hub) urls.push(keywordRootPath(k, market));
    for (const r of data.regions) urls.push(regionPath(k, market, r));
    for (const t of data.towns) if (townIndexable(t)) urls.push(townPath(k, market, t));
  }
  return urls;
}

export const SITEMAP_CHUNK = 45000;

export function geoSitemapChunks(market: MarketCode): number {
  return Math.ceil(geoUrls(market).length / SITEMAP_CHUNK);
}

/** Sitemap ids: one per market, plus that market's location chunks. */
export function sitemapIds(): string[] {
  return MARKET_CODES.flatMap((m) => [m, ...Array.from({ length: geoSitemapChunks(m) }, (_, n) => `${m}-geo-${n}`)]);
}
