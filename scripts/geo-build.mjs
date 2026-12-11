// Builds data/geo/<market>.json from GeoNames exports (CC BY 4.0,
// https://www.geonames.org). Download into one folder, then run:
//   node scripts/geo-build.mjs <folder>
// Needed in <folder>: cities1000.txt (from cities1000.zip), admin1CodesASCII.txt,
// admin2Codes.txt, and postal-<CC>/<CC>.txt for US, GB, DE, FR, IE (from
// https://download.geonames.org/export/zip/).
import { createReadStream, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";

const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/geo-build.mjs <geonames folder>");
const out = path.join(process.cwd(), "data", "geo");
mkdirSync(out, { recursive: true });

const MARKETS = { US: "en-us", GB: "en-gb", DE: "de", FR: "fr", IE: "en-ie" };
// Germany: GeoNames admin1 names are English; the German market wants Bundesländer.
const DE_STATES = {
  "01": "Baden-Württemberg", "02": "Bayern", "16": "Berlin", "11": "Brandenburg", "03": "Bremen", "04": "Hamburg",
  "05": "Hessen", "12": "Mecklenburg-Vorpommern", "06": "Niedersachsen", "07": "Nordrhein-Westfalen",
  "08": "Rheinland-Pfalz", "09": "Saarland", "13": "Sachsen", "14": "Sachsen-Anhalt", "10": "Schleswig-Holstein",
  "15": "Thüringen",
};
// PPLX (city districts such as Paris arrondissements or Hamburg-Nord) would duplicate their city.
const SKIP_CODES = new Set(["PPLH", "PPLQ", "PPLW", "PPLCH", "PPLX"]);
// GeoNames gives a few German cities their English names.
const DE_NAMES = { Munich: "München", Nuremberg: "Nürnberg" };

async function* lines(file) {
  const rl = readline.createInterface({ input: createReadStream(file, "utf8"), crlfDelay: Infinity });
  for await (const line of rl) if (line && !line.startsWith("#")) yield line.split("\t");
}

export function slugify(text, cc) {
  let s = text;
  if (cc === "DE") s = s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss");
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const admin1 = new Map();
for await (const [code, name] of lines(path.join(src, "admin1CodesASCII.txt"))) admin1.set(code, name);
const admin2 = new Map();
for await (const [code, name] of lines(path.join(src, "admin2Codes.txt"))) {
  if (Object.keys(MARKETS).includes(code.slice(0, 2))) admin2.set(code, name);
}

// GeoNames gives some French régions in English and Irish counties in Irish.
const FR_REGIONS = { Brittany: "Bretagne", Corsica: "Corse", "New Aquitaine": "Nouvelle-Aquitaine", Normandy: "Normandie" };
const IE_COUNTIES = {
  "An Cabhán": "County Cavan", "An Longfort": "County Longford", "Uíbh Fhailí": "County Offaly", "Mayo County": "County Mayo",
  "Fingal County": "Fingal", "Limerick City and County Council": "County Limerick",
};
/** Plain names for UK council areas: "City and Borough of Leeds" → "Leeds". */
function ukName(name) {
  return name
    .replace(/^(City and Borough of|City and County of|Metropolitan Borough of|Royal Borough of|Borough of|County of|District of|City of|The) /, "")
    .replace(/ (County Borough|Council)$/, "");
}

/** Region shown in URLs: state (US), county (GB, IE), Bundesland (DE), région (FR). */
function regionOf(cc, a1, a2) {
  if (cc === "DE") return DE_STATES[a1] ?? admin1.get(`DE.${a1}`);
  if (cc === "GB") {
    const n = admin2.get(`GB.${a1}.${a2}`) ?? admin1.get(`GB.${a1}`);
    return n && ukName(n);
  }
  if (cc === "IE") {
    const n = admin2.get(`IE.${a1}.${a2}`) ?? admin1.get(`IE.${a1}`);
    if (!n) return n;
    if (IE_COUNTIES[n]) return IE_COUNTIES[n];
    return /^(County |Dublin City|Dún Laoghaire|South Dublin|Fingal)/.test(n) ? n : `County ${n}`;
  }
  const n = admin1.get(`${cc}.${a1}`);
  return cc === "FR" ? (FR_REGIONS[n] ?? n) : n;
}
/** Secondary area shown on the page: county (US), département (FR), Regierungsbezirk (DE), nation/province (GB/IE). */
function areaOf(cc, a1, a2) {
  if (cc === "GB" || cc === "IE") return admin1.get(`${cc}.${a1}`) ?? "";
  return admin2.get(`${cc}.${a1}.${a2}`) ?? "";
}

const towns = Object.fromEntries(Object.keys(MARKETS).map((cc) => [cc, []]));
for await (const c of lines(path.join(src, "cities", "cities1000.txt"))) {
  const cc = c[8];
  if (!towns[cc] || c[6] !== "P" || SKIP_CODES.has(c[7])) continue;
  const region = regionOf(cc, c[10], c[11]);
  if (!region) continue;
  towns[cc].push({
    id: Number(c[0]),
    name: (cc === "DE" && DE_NAMES[c[1]]) || c[1],
    region,
    area: areaOf(cc, c[10], c[11]),
    lat: Number(c[4]),
    lng: Number(c[5]),
    pop: Number(c[14]) || 0,
    elev: c[15] !== "" ? Number(c[15]) : Number(c[16]) > -9999 ? Number(c[16]) : null,
    postcodes: [],
  });
}

const rad = (d) => (d * Math.PI) / 180;
function km(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

for (const [cc, market] of Object.entries(MARKETS)) {
  const list = towns[cc];
  // Grid of 0.25° cells for nearest-town lookups.
  const grid = new Map();
  const cell = (lat, lng) => `${Math.floor(lat * 4)}:${Math.floor(lng * 4)}`;
  for (const t of list) {
    const k = cell(t.lat, t.lng);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(t);
  }
  const nearest = (p) => {
    let best = null;
    let bestKm = 25;
    const gy = Math.floor(p.lat * 4);
    const gx = Math.floor(p.lng * 4);
    for (let y = gy - 1; y <= gy + 1; y++)
      for (let x = gx - 1; x <= gx + 1; x++)
        for (const t of grid.get(`${y}:${x}`) ?? []) {
          const d = km(p, t);
          if (d < bestKm) [best, bestKm] = [t, d];
        }
    return best;
  };
  let assigned = 0;
  for await (const r of lines(path.join(src, `postal-${cc}`, `${cc}.txt`))) {
    const p = { lat: Number(r[9]), lng: Number(r[10]) };
    // CEDEX codes are for business mail only, not delivery areas.
    if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng) || /CEDEX/i.test(r[1])) continue;
    const t = nearest(p);
    if (t && !t.postcodes.includes(r[1])) {
      t.postcodes.push(r[1]);
      assigned++;
    }
  }

  // Regions sorted by name; towns by population, unique slugs within a region.
  const regionNames = [...new Set(list.map((t) => t.region))].sort((a, b) => a.localeCompare(b));
  const regionSlugs = new Map();
  for (const name of regionNames) {
    let slug = slugify(name, cc);
    while ([...regionSlugs.values()].includes(slug)) slug += "-r";
    regionSlugs.set(name, slug);
  }
  list.sort((a, b) => b.pop - a.pop);
  const used = new Set();
  const rows = [];
  for (const t of list) {
    const base = slugify(t.name, cc) || `place-${t.id}`;
    let slug = base;
    for (let n = 2; used.has(`${t.region}/${slug}`); n++) slug = `${base}-${n}`;
    used.add(`${t.region}/${slug}`);
    rows.push([
      slug,
      t.name,
      regionNames.indexOf(t.region),
      t.area,
      Math.round(t.lat * 10000) / 10000,
      Math.round(t.lng * 10000) / 10000,
      t.pop,
      t.elev,
      t.postcodes.sort().slice(0, 40),
    ]);
  }
  const data = {
    source: "GeoNames (https://www.geonames.org), CC BY 4.0: cities1000, admin codes and postal codes",
    built: new Date().toISOString().slice(0, 10),
    country: cc,
    regions: regionNames.map((n) => [regionSlugs.get(n), n]),
    towns: rows,
  };
  const file = path.join(out, `${market}.json`);
  writeFileSync(file, JSON.stringify(data));
  console.log(`${market}: ${rows.length} towns, ${regionNames.length} regions, ${assigned} postcodes`);
}
