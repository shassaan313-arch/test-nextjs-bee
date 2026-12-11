import type { PhotoName } from "./photos";
import type { UspIcon } from "@/components/icons";
import type { Lang } from "@/lib/markets";
import type { ProductTag } from "./products";
import type { PageId } from "./types";

/**
 * Store promises shown in the announcement bar and trust strip.
 * TO CONFIRM BEFORE LAUNCH: every line here is a promise to customers.
 * Change them to match the real delivery, returns and product policies.
 * `{country}` is replaced per market.
 */
export const ANNOUNCEMENTS: Record<Lang, string[]> = {
  en: [
    "Tracked delivery {country}",
    "Free size exchanges on all suits",
    "Made-to-measure suits available",
    "Clear-view fencing veils as standard",
  ],
  de: [
    "Versand mit Sendungsverfolgung {country}",
    "Kostenloser Größenumtausch bei allen Anzügen",
    "Imkeranzüge auch nach Maß",
    "Klarsicht-Fechthauben serienmäßig",
  ],
  fr: [
    "Livraison suivie {country}",
    "Échange de taille gratuit sur toutes les combinaisons",
    "Combinaisons sur mesure disponibles",
    "Voiles escrimeur à vision claire de série",
  ],
};

export interface Usp {
  icon: UspIcon;
  title: string;
  text: string;
}

export const USPS: Record<Lang, Usp[]> = {
  en: [
    { icon: "shield", title: "Built to last", text: "Reinforced seams, heavy-duty zips and fabrics chosen for years of inspections." },
    { icon: "ruler", title: "Fit-first sizing", text: "A size guide on every suit, free exchanges, and made-to-measure when you need it." },
    { icon: "truck", title: "Tracked delivery", text: "Dispatched with tracking and delivered {country}." },
    { icon: "book", title: "Expert guidance", text: "Buying guides that explain fabrics, veils and fit in plain language." },
  ],
  de: [
    { icon: "shield", title: "Gemacht für Jahre", text: "Verstärkte Nähte, robuste Reißverschlüsse und Stoffe für unzählige Durchsichten." },
    { icon: "ruler", title: "Passform zuerst", text: "Größentabelle zu jedem Anzug, kostenloser Umtausch und Maßanfertigung." },
    { icon: "truck", title: "Versand mit Tracking", text: "Versand mit Sendungsverfolgung, Lieferung {country}." },
    { icon: "book", title: "Fachkundige Beratung", text: "Ratgeber, die Stoffe, Schleier und Passform verständlich erklären." },
  ],
  fr: [
    { icon: "shield", title: "Conçues pour durer", text: "Coutures renforcées, fermetures robustes et tissus choisis pour des années de visites." },
    { icon: "ruler", title: "La bonne taille", text: "Un guide des tailles pour chaque combinaison, échange gratuit et sur-mesure." },
    { icon: "truck", title: "Livraison suivie", text: "Expédition avec suivi, livraison {country}." },
    { icon: "book", title: "Des conseils d'expert", text: "Des guides clairs sur les tissus, les voiles et la taille." },
  ],
};

export interface Category {
  id: string;
  photo: PhotoName;
  tone: "cream" | "sage" | "sand" | "mist";
  page: PageId;
  /** Pre-selects this filter on the page's product grid (via the URL hash). */
  filter?: ProductTag;
  label: Record<Lang, string>;
  sub: Record<Lang, string>;
}

export const CATEGORIES: Category[] = [
  {
    id: "suits",
    photo: "white-suit-hives",
    tone: "sage",
    page: "bee-suits",
    filter: "suit",
    label: { en: "Bee suits", de: "Imkeranzüge", fr: "Combinaisons" },
    sub: {
      en: "Full protection, cotton or 3-layer ventilated",
      de: "Voller Schutz, Baumwolle oder 3-lagig belüftet",
      fr: "Protection intégrale, coton ou ventilée 3 couches",
    },
  },
  {
    id: "jackets",
    photo: "inspect",
    tone: "mist",
    page: "bee-suits",
    filter: "jacket",
    label: { en: "Jackets & smocks", de: "Jacken & Kittel", fr: "Vareuses & blouses" },
    sub: {
      en: "Lighter cover for calm colonies",
      de: "Leichter Schutz für sanfte Völker",
      fr: "Une protection légère pour colonies calmes",
    },
  },
  {
    id: "veils",
    photo: "veil-close",
    tone: "sand",
    page: "bee-suits",
    filter: "veil",
    label: { en: "Hoods & veils", de: "Hauben & Schleier", fr: "Voiles & chapeaux" },
    sub: {
      en: "Fencing and round veils, clear-view mesh",
      de: "Fechthauben und Rundschleier mit Klarsicht-Netz",
      fr: "Voiles escrimeur et ronds, tulle clair",
    },
  },
  {
    id: "gloves",
    photo: "gloves-hive",
    tone: "cream",
    page: "bee-suits",
    filter: "gloves",
    label: { en: "Gloves", de: "Handschuhe", fr: "Gants" },
    sub: {
      en: "Goatskin with ventilated cuffs",
      de: "Ziegenleder mit belüfteten Stulpen",
      fr: "Cuir de chèvre, manchettes aérées",
    },
  },
  {
    id: "kits",
    photo: "smoker-veil",
    tone: "sand",
    page: "starter-kits",
    label: { en: "Starter kits", de: "Startersets", fr: "Kits débutant" },
    sub: {
      en: "Everything for your first hive",
      de: "Alles für das erste Volk",
      fr: "Tout pour votre première ruche",
    },
  },
  {
    id: "hives",
    photo: "apiary-row",
    tone: "sage",
    page: "supplies",
    label: { en: "Hives & tools", de: "Beuten & Werkzeug", fr: "Ruches & outils" },
    sub: {
      en: "Cedar hives, smokers and hive tools",
      de: "Zedernholz-Beuten, Smoker und Stockmeißel",
      fr: "Ruches en cèdre, enfumoirs et lève-cadres",
    },
  },
];
