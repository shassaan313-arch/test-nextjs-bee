import type { PhotoName } from "./photos";
import type { Lang } from "@/lib/markets";
import type { PageId } from "./types";
import { formatMinor } from "@/lib/money";

/**
 * SAMPLE CATALOGUE: placeholder own-brand products so the design can be
 * built and reviewed. Names, specs and prices are not real. Replace with the
 * real range (or a Shopify feed) before launch. Product structured data is
 * deliberately not output for these.
 */

export type ProductTag =
  | "suit"
  | "jacket"
  | "smock"
  | "veil"
  | "trousers"
  | "gloves"
  | "kids"
  | "ventilated"
  | "cotton"
  | "kit"
  | "hive"
  | "tools";

export type ProductBadge = "new" | "madeToMeasure" | "beginner";

export interface Product {
  id: string;
  name: Record<Lang, string>;
  specs: Record<Lang, string[]>;
  tags: ProductTag[];
  photo: PhotoName;
  /** Tile background tone, so the grid is not one flat colour. */
  tone: "cream" | "sage" | "sand" | "mist";
  /** Mesh layers for protective wear (1 = single fabric, 3 = 3-layer ventilated). */
  layers?: 1 | 2 | 3;
  badge?: ProductBadge;
  price: { GBP: number; USD: number; EUR: number };
  /** Pages whose product grid shows this product. */
  pages: PageId[];
}

const WEAR: PageId[] = ["bee-suits", "supplies"];

export const PRODUCTS: Product[] = [
  {
    id: "aerlite-suit",
    name: {
      en: "Aerlite 3-Layer Ventilated Suit",
      de: "Aerlite belüfteter Imkeranzug, 3-lagig",
      fr: "Combinaison ventilée Aerlite 3 couches",
    },
    specs: {
      en: ["3-layer ventilated mesh", "Fencing veil, twin zips", "Sizes XS–4XL"],
      de: ["3-lagiges Netzgewebe", "Fechthaube, Doppelreißverschluss", "Größen XS–4XL"],
      fr: ["Filet ventilé 3 couches", "Voile escrimeur, double zip", "Tailles XS–4XL"],
    },
    tags: ["suit", "ventilated"],
    photo: "suits-rack",
    tone: "sage",
    layers: 3,
    badge: "new",
    price: { GBP: 289, USD: 359, EUR: 339 },
    pages: WEAR,
  },
  {
    id: "guardian-pro-suit",
    name: {
      en: "Guardian Pro Suit",
      de: "Guardian Pro Imkeranzug",
      fr: "Combinaison Guardian Pro",
    },
    specs: {
      en: ["Heavyweight polycotton", "Fencing veil, reinforced seams", "Made to measure"],
      de: ["Schweres Mischgewebe", "Fechthaube, verstärkte Nähte", "Maßanfertigung"],
      fr: ["Polycoton épais", "Voile escrimeur, coutures renforcées", "Sur mesure"],
    },
    tags: ["suit", "cotton"],
    photo: "white-suit-frame",
    tone: "sand",
    layers: 2,
    badge: "madeToMeasure",
    price: { GBP: 459, USD: 569, EUR: 539 },
    pages: WEAR,
  },
  {
    id: "hedgerow-suit",
    name: {
      en: "Hedgerow Cotton Suit",
      de: "Hedgerow Imkeranzug aus Baumwolle",
      fr: "Combinaison coton Hedgerow",
    },
    specs: {
      en: ["Breathable cotton twill", "Fencing veil", "Sizes XS–4XL"],
      de: ["Atmungsaktiver Baumwollköper", "Fechthaube", "Größen XS–4XL"],
      fr: ["Sergé de coton respirant", "Voile escrimeur", "Tailles XS–4XL"],
    },
    tags: ["suit", "cotton"],
    photo: "full-body",
    tone: "cream",
    layers: 1,
    badge: "beginner",
    price: { GBP: 199, USD: 249, EUR: 235 },
    pages: WEAR,
  },
  {
    id: "aerlite-jacket",
    name: {
      en: "Aerlite Ventilated Jacket",
      de: "Aerlite belüftete Imkerjacke",
      fr: "Vareuse ventilée Aerlite",
    },
    specs: {
      en: ["3-layer ventilated mesh", "Fencing veil", "Sizes XS–4XL"],
      de: ["3-lagiges Netzgewebe", "Fechthaube", "Größen XS–4XL"],
      fr: ["Filet ventilé 3 couches", "Voile escrimeur", "Tailles XS–4XL"],
    },
    tags: ["jacket", "ventilated"],
    photo: "yellow-jacket",
    tone: "mist",
    layers: 3,
    price: { GBP: 219, USD: 275, EUR: 259 },
    pages: WEAR,
  },
  {
    id: "hedgerow-smock",
    name: {
      en: "Hedgerow Smock & Hood",
      de: "Hedgerow Kittel mit Haube",
      fr: "Blouse et voile Hedgerow",
    },
    specs: {
      en: ["Pull-on cotton smock", "Throw-back hood", "Sizes S–3XL"],
      de: ["Baumwollkittel zum Überziehen", "Zurückklappbare Haube", "Größen S–3XL"],
      fr: ["Blouse en coton à enfiler", "Voile rabattable", "Tailles S–3XL"],
    },
    tags: ["smock", "cotton"],
    photo: "yellow-smock",
    tone: "cream",
    layers: 1,
    price: { GBP: 169, USD: 209, EUR: 199 },
    pages: WEAR,
  },
  {
    id: "fencing-hood",
    name: {
      en: "Clear-View Fencing Hood",
      de: "Fechthaube mit Klarsicht-Netz",
      fr: "Voile escrimeur à vision claire",
    },
    specs: {
      en: ["Low-glare black mesh", "Zips onto suits and jackets", "One size"],
      de: ["Blendarmes schwarzes Netz", "Passt auf Anzüge und Jacken", "Einheitsgröße"],
      fr: ["Tulle noir anti-reflet", "Se zippe sur combinaisons et vareuses", "Taille unique"],
    },
    tags: ["veil"],
    photo: "veil-close",
    tone: "sand",
    price: { GBP: 79, USD: 99, EUR: 95 },
    pages: WEAR,
  },
  {
    id: "field-trousers",
    name: {
      en: "Field Bee Trousers",
      de: "Imkerhose Field",
      fr: "Pantalon d'apiculteur Field",
    },
    specs: {
      en: ["Polycotton, elastic ankles", "Pairs with jackets and smocks", "Sizes S–3XL"],
      de: ["Mischgewebe, Gummizug am Knöchel", "Passend zu Jacken und Kitteln", "Größen S–3XL"],
      fr: ["Polycoton, chevilles élastiquées", "Avec vareuses et blouses", "Tailles S–3XL"],
    },
    tags: ["trousers", "cotton"],
    photo: "white-suit-gloves",
    tone: "mist",
    price: { GBP: 99, USD: 125, EUR: 119 },
    pages: WEAR,
  },
  {
    id: "goatskin-gloves",
    name: {
      en: "Goatskin Gauntlet Gloves",
      de: "Ziegenleder-Stulpenhandschuhe",
      fr: "Gants à manchettes en chèvre",
    },
    specs: {
      en: ["Soft goatskin leather", "Ventilated long cuffs", "Sizes S–XXL"],
      de: ["Weiches Ziegenleder", "Belüftete lange Stulpen", "Größen S–XXL"],
      fr: ["Cuir de chèvre souple", "Longues manchettes aérées", "Tailles S–XXL"],
    },
    tags: ["gloves"],
    photo: "gloves",
    tone: "cream",
    price: { GBP: 39, USD: 49, EUR: 46 },
    pages: WEAR,
  },
  {
    id: "junior-suit",
    name: {
      en: "Junior Bee Suit",
      de: "Kinder-Imkeranzug Junior",
      fr: "Combinaison enfant Junior",
    },
    specs: {
      en: ["Lightweight cotton", "Fencing veil", "Ages 4–14"],
      de: ["Leichte Baumwolle", "Fechthaube", "4 bis 14 Jahre"],
      fr: ["Coton léger", "Voile escrimeur", "De 4 à 14 ans"],
    },
    tags: ["suit", "kids", "cotton"],
    photo: "group",
    tone: "sage",
    layers: 1,
    price: { GBP: 149, USD: 185, EUR: 175 },
    pages: WEAR,
  },
  {
    id: "starter-kit-complete",
    name: {
      en: "Complete Beginner Kit",
      de: "Komplettes Imker-Starterset",
      fr: "Kit débutant complet",
    },
    specs: {
      en: ["Hive, suit, gloves, smoker, tool", "Choose your hive type", "Bees sold separately"],
      de: ["Beute, Anzug, Handschuhe, Smoker, Stockmeißel", "Beutensystem wählbar", "Ohne Bienen"],
      fr: ["Ruche, combinaison, gants, enfumoir, lève-cadre", "Modèle de ruche au choix", "Abeilles non incluses"],
    },
    tags: ["kit"],
    photo: "open-hive",
    tone: "sand",
    badge: "beginner",
    price: { GBP: 449, USD: 559, EUR: 529 },
    pages: ["starter-kits", "supplies"],
  },
  {
    id: "starter-kit-wear",
    name: {
      en: "Protective Wear Starter Set",
      de: "Schutzkleidungs-Set für Einsteiger",
      fr: "Kit de protection débutant",
    },
    specs: {
      en: ["Cotton suit, gloves, spare veil", "For beekeepers who already have a hive", "Sizes XS–4XL"],
      de: ["Baumwollanzug, Handschuhe, Ersatzschleier", "Für Imker mit vorhandener Beute", "Größen XS–4XL"],
      fr: ["Combinaison coton, gants, voile de rechange", "Pour qui possède déjà une ruche", "Tailles XS–4XL"],
    },
    tags: ["kit"],
    photo: "smoker-veil",
    tone: "cream",
    price: { GBP: 229, USD: 285, EUR: 269 },
    pages: ["starter-kits", "supplies"],
  },
  {
    id: "cedar-hive",
    name: {
      en: "Cedar Hive, Complete",
      de: "Zedernholz-Beute, komplett",
      fr: "Ruche en cèdre complète",
    },
    specs: {
      en: ["Western red cedar", "Brood box, super, frames, roof", "National or Langstroth"],
      de: ["Rotzeder", "Brutraum, Honigraum, Rähmchen, Deckel", "Zander, DNM oder Dadant"],
      fr: ["Cèdre rouge", "Corps, hausse, cadres, toit", "Dadant 10 cadres"],
    },
    tags: ["hive"],
    photo: "hive-single",
    tone: "sage",
    price: { GBP: 249, USD: 309, EUR: 289 },
    pages: ["starter-kits", "supplies"],
  },
  {
    id: "smoker",
    name: {
      en: "Stainless Smoker with Heat Guard",
      de: "Edelstahl-Smoker mit Hitzeschutz",
      fr: "Enfumoir inox avec grille de protection",
    },
    specs: {
      en: ["Stainless steel chamber", "Leather bellows", "Heat guard"],
      de: ["Brennkammer aus Edelstahl", "Lederblasebalg", "Hitzeschutz"],
      fr: ["Chambre en inox", "Soufflet en cuir", "Grille de protection"],
    },
    tags: ["tools"],
    photo: "smoker",
    tone: "mist",
    price: { GBP: 49, USD: 59, EUR: 56 },
    pages: ["supplies"],
  },
];

export function formatPrice(product: Product, currency: "GBP" | "USD" | "EUR", locale: string) {
  return formatMinor(Math.round(product.price[currency] * 100), currency, locale);
}
