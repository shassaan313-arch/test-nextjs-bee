import type { Lang } from "./markets";

const en = {
  facts: "{place} at a glance",
  region: "Region",
  area: "Area",
  population: "Population",
  elevation: "Elevation",
  coordinates: "Coordinates",
  deliveryTitle: "Delivery to {place}",
  deliveryBody: "Tracked delivery in {days} working days. Standard delivery {flat}; free on orders over {free}.",
  postcodes: "Postcodes we deliver to around {place}",
  postcodesUs: "ZIP codes we deliver to around {place}",
  postcodesNone: "We deliver to every address in {place}; enter your postcode at checkout.",
  shop: "{label} for {place}",
  nearby: "{label} near {place}",
  otherKeywords: "More for beekeepers in {place}",
  townsIn: "Towns in {region}",
  regions: "Choose your region",
  allTowns: "All {count} towns in {region}",
  faq: "Questions from {place}",
  km: "{n} km",
  source: "Place data: GeoNames (geonames.org), CC BY 4.0.",
  trade: "Buying for a club or association in {place}? Trade accounts get quantity pricing and invoice terms.",
  tradeCta: "Apply for a trade account",
  quoteCta: "Request a quote",
};

export type GeoText = typeof en;

const de: GeoText = {
  facts: "{place} auf einen Blick",
  region: "Bundesland",
  area: "Bezirk",
  population: "Einwohner",
  elevation: "Höhe",
  coordinates: "Koordinaten",
  deliveryTitle: "Lieferung nach {place}",
  deliveryBody: "Versand mit Sendungsverfolgung in {days} Werktagen. Standardversand {flat}, kostenlos ab {free}.",
  postcodes: "Postleitzahlen rund um {place}, die wir beliefern",
  postcodesUs: "Postleitzahlen rund um {place}, die wir beliefern",
  postcodesNone: "Wir liefern an jede Adresse in {place}; geben Sie Ihre PLZ an der Kasse ein.",
  shop: "{label} für {place}",
  nearby: "{label} in der Nähe von {place}",
  otherKeywords: "Mehr für Imker in {place}",
  townsIn: "Orte in {region}",
  regions: "Wählen Sie Ihr Bundesland",
  allTowns: "Alle {count} Orte in {region}",
  faq: "Fragen aus {place}",
  km: "{n} km",
  source: "Ortsdaten: GeoNames (geonames.org), CC BY 4.0.",
  trade: "Sie kaufen für einen Imkerverein in {place}? Händlerkonten erhalten Staffelpreise und Zahlung auf Rechnung.",
  tradeCta: "Händlerkonto beantragen",
  quoteCta: "Angebot anfragen",
};

const fr: GeoText = {
  facts: "{place} en bref",
  region: "Région",
  area: "Département",
  population: "Population",
  elevation: "Altitude",
  coordinates: "Coordonnées",
  deliveryTitle: "Livraison à {place}",
  deliveryBody: "Livraison suivie sous {days} jours ouvrés. Livraison standard {flat}, offerte dès {free}.",
  postcodes: "Codes postaux desservis autour de {place}",
  postcodesUs: "Codes postaux desservis autour de {place}",
  postcodesNone: "Nous livrons toutes les adresses de {place} ; saisissez votre code postal à la commande.",
  shop: "{label} pour {place}",
  nearby: "{label} près de {place}",
  otherKeywords: "Plus pour les apiculteurs de {place}",
  townsIn: "Communes de {region}",
  regions: "Choisissez votre région",
  allTowns: "Les {count} communes de {region}",
  faq: "Questions de {place}",
  km: "{n} km",
  source: "Données géographiques : GeoNames (geonames.org), CC BY 4.0.",
  trade: "Vous achetez pour un syndicat apicole de {place} ? Le compte professionnel donne des prix dégressifs et le paiement sur facture.",
  tradeCta: "Ouvrir un compte professionnel",
  quoteCta: "Demander un devis",
};

const TEXT: Record<Lang, GeoText> = { en, de, fr };
export const geoText = (lang: Lang) => TEXT[lang];

/** US/UK/IE market labels for the "area" row. */
export const AREA_LABEL: Record<string, string> = {
  "en-us": "County",
  "en-gb": "Nation",
  "en-ie": "Province",
};
