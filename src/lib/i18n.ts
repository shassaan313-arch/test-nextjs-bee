import type { ProductBadge, ProductTag } from "@/content/products";
import type { Lang } from "./markets";

export interface UiStrings {
  home: string;
  skip: string;
  nav: {
    shop: string;
    guides: string;
    supplies: string;
    beeSuits: string;
    starterKits: string;
    hiveTypes: string;
    keeping: string;
    menu: string;
    closeMenu: string;
    cta: string;
    shopAll: string;
  };
  country: string;
  lastUpdated: string;
  faqHeading: string;
  sources: string;
  shopByLocation: string;
  related: string;
  viewAll: string;

  homeTitle: string;
  homeDescription: string;
  hero: {
    eyebrow: string;
    title: string;
    text: string;
    primary: string;
    secondary: string;
    chips: string[];
  };
  categoriesTitle: string;
  categoriesText: string;
  featuredTitle: string;
  featuredText: string;
  compare: { eyebrow: string; title: string; text: string; cta: string };
  stepsTitle: string;
  steps: { title: string; text: string }[];
  guidesTitle: string;
  guidesText: string;
  readGuide: string;
  newsletter: {
    title: string;
    text: string;
    label: string;
    button: string;
    done: string;
  };

  products: (n: number) => string;
  filterAll: string;
  filterLabel: string;
  sortLabel: string;
  sort: { featured: string; low: string; high: string };
  noResults: string;
  tags: Record<ProductTag, string>;
  badges: Record<ProductBadge, string>;
  protection: string;
  layersOf: (n: number) => string;
  buyingGuide: string;
  onThisPage: string;
  quickAnswer: string;
  minRead: (n: number) => string;
  guideEyebrow: string;
  shopForGuide: string;

  locationTitle: (place: string, kind: "region" | "city") => string;
  locationDescription: (place: string) => string;
  locationIntro: (place: string) => string;
  locationShopHeading: (place: string) => string;
  locationDeliveryHeading: (place: string) => string;
  locationDeliveryBody: (place: string) => string;
  locationLocalHeading: (place: string) => string;
  citiesIn: (place: string) => string;

  suggestText: (country: string) => string;
  suggestGo: string;
  dismiss: string;
  footerAbout: string;
  footerShop: string;
  footerLearn: string;
  footerCountries: string;
  footerRights: string;
  notFoundTitle: string;
  notFoundBody: string;
}

const en: UiStrings = {
  home: "Home",
  skip: "Skip to content",
  nav: {
    shop: "Shop",
    guides: "Guides",
    supplies: "Beekeeping Supplies",
    beeSuits: "Bee Suits",
    starterKits: "Starter Kits",
    hiveTypes: "Beehive Types",
    keeping: "How to Keep Bees",
    menu: "Menu",
    closeMenu: "Close menu",
    cta: "Shop bee suits",
    shopAll: "Shop all protective wear",
  },
  country: "Country",
  lastUpdated: "Last updated",
  faqHeading: "Frequently asked questions",
  sources: "Sources",
  shopByLocation: "Shop by location",
  related: "Keep exploring",
  viewAll: "View all",

  homeTitle: "Premium Bee Suits & Beekeeping Protective Wear",
  homeDescription:
    "Premium bee suits, jackets, veils and gloves delivered {country}: 3-layer ventilated and cotton suits with clear-view fencing veils, free size exchanges and made-to-measure options.",
  hero: {
    eyebrow: "Premium beekeeping protective wear",
    title: "Bee suits made for years at the hive.",
    text: "Ventilated and cotton suits, jackets and veils, cut for a comfortable fit and finished with reinforced seams. Delivered {country}, with free size exchanges.",
    primary: "Shop bee suits",
    secondary: "Starter kits",
    chips: ["3-layer ventilated mesh", "Clear-view fencing veil", "XS–4XL & made to measure"],
  },
  categoriesTitle: "Shop protective wear",
  categoriesText: "Everything between you and the colony, from full suits to gloves.",
  featuredTitle: "The collection",
  featuredText: "Our core range of suits, jackets and accessories.",
  compare: {
    eyebrow: "Buying guide",
    title: "Ventilated or cotton?",
    text: "Ventilated suits use layers of open mesh that let air through and hold stings away from the skin. Cotton suits are warmer and tougher in cool weather. Here is how they compare.",
    cta: "Read the bee suit guide",
  },
  stepsTitle: "From first order to first inspection",
  steps: [
    { title: "Choose your protection", text: "A full suit for beginners and lively colonies, a jacket or smock for quick checks." },
    { title: "Get the right fit", text: "Use the size guide, exchange your size free, or order made to measure." },
    { title: "Inspect with confidence", text: "A clear-view veil, sealed cuffs and ankles, and room to bend and lift." },
  ],
  guidesTitle: "Guides for every beekeeper",
  guidesText: "Practical, plain-language advice, updated through the season.",
  readGuide: "Read the guide",
  newsletter: {
    title: "Season notes, new kit, no spam.",
    text: "A short email when the season turns: what to check at the hive, and what is new in the range.",
    label: "Email address",
    button: "Sign up",
    done: "Thank you. Sign-up opens when the store launches.",
  },

  products: (n) => `${n} ${n === 1 ? "product" : "products"}`,
  filterAll: "All",
  filterLabel: "Filter products",
  sortLabel: "Sort by",
  sort: { featured: "Featured", low: "Price: low to high", high: "Price: high to low" },
  noResults: "No products match this filter.",
  tags: {
    suit: "Suits",
    jacket: "Jackets",
    smock: "Smocks",
    veil: "Hoods & veils",
    trousers: "Trousers",
    gloves: "Gloves",
    kids: "Children's",
    ventilated: "Ventilated",
    cotton: "Cotton",
    kit: "Kits",
    hive: "Hives",
    tools: "Tools",
  },
  badges: { new: "New", madeToMeasure: "Made to measure", beginner: "Beginner's choice" },
  protection: "Protection",
  layersOf: (n) => `${n} of 3 layers`,
  buyingGuide: "Buying guide",
  onThisPage: "On this page",
  quickAnswer: "Quick answer",
  minRead: (n) => `${n} min read`,
  guideEyebrow: "Guide",
  shopForGuide: "Shop for this guide",

  locationTitle: (place) => `Beekeeping Supplies in ${place}`,
  locationDescription: (place) =>
    `Bee suits, beekeeping supplies and starter kits delivered to ${place}, with local beekeeping information.`,
  locationIntro: (place) =>
    `Beekeeping Direct delivers premium bee suits, starter kits, hives and tools to beekeepers in ${place}. Below are our main ranges and local information for beekeepers in the area.`,
  locationShopHeading: (place) => `Popular with beekeepers in ${place}`,
  locationDeliveryHeading: (place) => `Delivery to ${place}`,
  locationDeliveryBody: (place) =>
    `Delivery options and costs for ${place} are shown at checkout once you enter your address.`,
  locationLocalHeading: (place) => `Beekeeping in ${place}`,
  citiesIn: (place) => `Towns and cities in ${place}`,

  suggestText: (country) => `Shopping from ${country}?`,
  suggestGo: "Go to that store",
  dismiss: "Dismiss",
  footerAbout:
    "Premium protective wear and equipment for beekeepers in the UK, US, Ireland, Germany and France.",
  footerShop: "Shop",
  footerLearn: "Learn",
  footerCountries: "Countries",
  footerRights: "All rights reserved.",
  notFoundTitle: "Page not found",
  notFoundBody: "We could not find that page. Try one of these instead:",
};

const de: UiStrings = {
  home: "Startseite",
  skip: "Zum Inhalt springen",
  nav: {
    shop: "Shop",
    guides: "Ratgeber",
    supplies: "Imkerbedarf",
    beeSuits: "Imkeranzüge",
    starterKits: "Startersets",
    hiveTypes: "Beutensysteme",
    keeping: "Bienen halten",
    menu: "Menü",
    closeMenu: "Menü schließen",
    cta: "Imkeranzüge ansehen",
    shopAll: "Alle Schutzkleidung",
  },
  country: "Land",
  lastUpdated: "Zuletzt aktualisiert",
  faqHeading: "Häufige Fragen",
  sources: "Quellen",
  shopByLocation: "Nach Region einkaufen",
  related: "Weiterlesen",
  viewAll: "Alle ansehen",

  homeTitle: "Hochwertige Imkeranzüge & Imker-Schutzkleidung",
  homeDescription:
    "Hochwertige Imkeranzüge, Jacken, Schleier und Handschuhe mit Lieferung {country}: 3-lagig belüftete und Baumwoll-Anzüge mit Klarsicht-Fechthaube, kostenlosem Größenumtausch und Maßanfertigung.",
  hero: {
    eyebrow: "Hochwertige Schutzkleidung für Imker",
    title: "Imkeranzüge, gemacht für viele Jahre am Bienenstand.",
    text: "Belüftete und Baumwoll-Anzüge, Jacken und Schleier mit bequemer Passform und verstärkten Nähten. Lieferung {country}, mit kostenlosem Größenumtausch.",
    primary: "Imkeranzüge ansehen",
    secondary: "Startersets",
    chips: ["3-lagiges Netzgewebe", "Klarsicht-Fechthaube", "XS–4XL & nach Maß"],
  },
  categoriesTitle: "Schutzkleidung entdecken",
  categoriesText: "Alles zwischen Ihnen und dem Volk, vom Anzug bis zum Handschuh.",
  featuredTitle: "Die Kollektion",
  featuredText: "Unser Kernsortiment an Anzügen, Jacken und Zubehör.",
  compare: {
    eyebrow: "Ratgeber",
    title: "Belüftet oder Baumwolle?",
    text: "Belüftete Anzüge bestehen aus mehreren Lagen Netzgewebe, die Luft durchlassen und den Stachel von der Haut fernhalten. Baumwollanzüge sind wärmer und robuster bei kühlem Wetter. So unterscheiden sie sich.",
    cta: "Zum Imkeranzug-Ratgeber",
  },
  stepsTitle: "Von der Bestellung zur ersten Durchsicht",
  steps: [
    { title: "Schutz wählen", text: "Ein Ganzkörperanzug für Einsteiger und lebhafte Völker, Jacke oder Kittel für kurze Kontrollen." },
    { title: "Die richtige Größe", text: "Größentabelle nutzen, kostenlos umtauschen oder nach Maß bestellen." },
    { title: "Sicher durchsehen", text: "Klarsicht-Schleier, dichte Bündchen und genug Bewegungsfreiheit." },
  ],
  guidesTitle: "Ratgeber für jeden Imker",
  guidesText: "Praxisnah und verständlich, über die Saison aktualisiert.",
  readGuide: "Zum Ratgeber",
  newsletter: {
    title: "Saisontipps und Neuheiten, kein Spam.",
    text: "Eine kurze E-Mail zum Saisonwechsel: was am Bienenstand ansteht und was neu im Sortiment ist.",
    label: "E-Mail-Adresse",
    button: "Anmelden",
    done: "Vielen Dank. Die Anmeldung startet mit der Eröffnung des Shops.",
  },

  products: (n) => `${n} ${n === 1 ? "Produkt" : "Produkte"}`,
  filterAll: "Alle",
  filterLabel: "Produkte filtern",
  sortLabel: "Sortieren",
  sort: { featured: "Empfohlen", low: "Preis aufsteigend", high: "Preis absteigend" },
  noResults: "Keine Produkte für diesen Filter.",
  tags: {
    suit: "Anzüge",
    jacket: "Jacken",
    smock: "Kittel",
    veil: "Hauben & Schleier",
    trousers: "Hosen",
    gloves: "Handschuhe",
    kids: "Kinder",
    ventilated: "Belüftet",
    cotton: "Baumwolle",
    kit: "Sets",
    hive: "Beuten",
    tools: "Werkzeug",
  },
  badges: { new: "Neu", madeToMeasure: "Nach Maß", beginner: "Für Einsteiger" },
  protection: "Schutz",
  layersOf: (n) => `${n} von 3 Lagen`,
  buyingGuide: "Kaufberatung",
  onThisPage: "Auf dieser Seite",
  quickAnswer: "Kurz gesagt",
  minRead: (n) => `${n} Min. Lesezeit`,
  guideEyebrow: "Ratgeber",
  shopForGuide: "Passend zum Ratgeber",

  locationTitle: (place) => `Imkerbedarf in ${place}`,
  locationDescription: (place) =>
    `Imkeranzüge, Imkerbedarf und Startersets mit Lieferung nach ${place}, dazu Informationen für Imker vor Ort.`,
  locationIntro: (place) =>
    `Beekeeping Direct liefert hochwertige Imkeranzüge, Startersets, Beuten und Werkzeug an Imker in ${place}. Hier finden Sie unser Sortiment und Informationen für Imker in der Region.`,
  locationShopHeading: (place) => `Beliebt bei Imkern in ${place}`,
  locationDeliveryHeading: (place) => `Lieferung nach ${place}`,
  locationDeliveryBody: (place) =>
    `Lieferoptionen und Versandkosten nach ${place} sehen Sie an der Kasse, sobald Sie Ihre Adresse eingeben.`,
  locationLocalHeading: (place) => `Imkern in ${place}`,
  citiesIn: (place) => `Städte in ${place}`,

  suggestText: (country) => `Sie kaufen aus ${country} ein?`,
  suggestGo: "Zum passenden Shop",
  dismiss: "Schließen",
  footerAbout:
    "Hochwertige Schutzkleidung und Ausrüstung für Imker in Deutschland, Frankreich, Irland, Großbritannien und den USA.",
  footerShop: "Shop",
  footerLearn: "Wissen",
  footerCountries: "Länder",
  footerRights: "Alle Rechte vorbehalten.",
  notFoundTitle: "Seite nicht gefunden",
  notFoundBody: "Diese Seite gibt es leider nicht. Vielleicht hilft eine dieser Seiten weiter:",
};

const fr: UiStrings = {
  home: "Accueil",
  skip: "Aller au contenu",
  nav: {
    shop: "Boutique",
    guides: "Guides",
    supplies: "Matériel d'apiculture",
    beeSuits: "Combinaisons",
    starterKits: "Kits débutant",
    hiveTypes: "Types de ruches",
    keeping: "Débuter en apiculture",
    menu: "Menu",
    closeMenu: "Fermer le menu",
    cta: "Voir les combinaisons",
    shopAll: "Toute la protection",
  },
  country: "Pays",
  lastUpdated: "Mis à jour le",
  faqHeading: "Questions fréquentes",
  sources: "Sources",
  shopByLocation: "Acheter par région",
  related: "À découvrir aussi",
  viewAll: "Tout voir",

  homeTitle: "Combinaisons d'apiculteur haut de gamme & tenues de protection",
  homeDescription:
    "Combinaisons d'apiculteur, vareuses, voiles et gants haut de gamme livrés {country} : modèles ventilés 3 couches et coton, voile escrimeur à vision claire, échange de taille gratuit et sur-mesure.",
  hero: {
    eyebrow: "Tenues de protection haut de gamme",
    title: "Des combinaisons faites pour durer au rucher.",
    text: "Combinaisons ventilées et en coton, vareuses et voiles, coupées pour un confort optimal et finies avec des coutures renforcées. Livraison {country}, échange de taille gratuit.",
    primary: "Voir les combinaisons",
    secondary: "Kits débutant",
    chips: ["Filet ventilé 3 couches", "Voile escrimeur vision claire", "XS–4XL & sur mesure"],
  },
  categoriesTitle: "La protection de l'apiculteur",
  categoriesText: "Tout ce qui vous sépare de la colonie, de la combinaison aux gants.",
  featuredTitle: "La collection",
  featuredText: "Notre gamme essentielle de combinaisons, vareuses et accessoires.",
  compare: {
    eyebrow: "Guide d'achat",
    title: "Ventilée ou en coton ?",
    text: "Les combinaisons ventilées superposent des couches de filet qui laissent passer l'air et tiennent le dard à distance de la peau. Le coton est plus chaud et plus résistant par temps frais. Voici comment elles se comparent.",
    cta: "Lire le guide des combinaisons",
  },
  stepsTitle: "De la commande à la première visite",
  steps: [
    { title: "Choisir sa protection", text: "Une combinaison intégrale pour débuter, une vareuse ou une blouse pour les contrôles rapides." },
    { title: "Trouver la bonne taille", text: "Suivez le guide des tailles, échangez gratuitement ou commandez sur mesure." },
    { title: "Visiter en confiance", text: "Voile à vision claire, poignets et chevilles fermés, liberté de mouvement." },
  ],
  guidesTitle: "Des guides pour chaque apiculteur",
  guidesText: "Des conseils pratiques et clairs, mis à jour au fil de la saison.",
  readGuide: "Lire le guide",
  newsletter: {
    title: "Conseils de saison et nouveautés, sans spam.",
    text: "Un court e-mail à chaque saison : ce qu'il faut vérifier au rucher et les nouveautés de la gamme.",
    label: "Adresse e-mail",
    button: "S'inscrire",
    done: "Merci. L'inscription ouvrira au lancement de la boutique.",
  },

  products: (n) => `${n} ${n === 1 ? "produit" : "produits"}`,
  filterAll: "Tout",
  filterLabel: "Filtrer les produits",
  sortLabel: "Trier par",
  sort: { featured: "Sélection", low: "Prix croissant", high: "Prix décroissant" },
  noResults: "Aucun produit ne correspond à ce filtre.",
  tags: {
    suit: "Combinaisons",
    jacket: "Vareuses",
    smock: "Blouses",
    veil: "Voiles",
    trousers: "Pantalons",
    gloves: "Gants",
    kids: "Enfant",
    ventilated: "Ventilé",
    cotton: "Coton",
    kit: "Kits",
    hive: "Ruches",
    tools: "Outils",
  },
  badges: { new: "Nouveau", madeToMeasure: "Sur mesure", beginner: "Idéal débutant" },
  protection: "Protection",
  layersOf: (n) => `${n} couche${n > 1 ? "s" : ""} sur 3`,
  buyingGuide: "Guide d'achat",
  onThisPage: "Sur cette page",
  quickAnswer: "En bref",
  minRead: (n) => `${n} min de lecture`,
  guideEyebrow: "Guide",
  shopForGuide: "Le matériel de ce guide",

  locationTitle: (place, kind) =>
    kind === "city" ? `Matériel d'apiculture à ${place}` : `Matériel d'apiculture en ${place}`,
  locationDescription: (place) =>
    `Combinaisons, matériel d'apiculture et kits débutant livrés : ${place}. Informations locales pour les apiculteurs.`,
  locationIntro: (place) =>
    `Beekeeping Direct livre combinaisons haut de gamme, kits débutant, ruches et outils aux apiculteurs de la zone ${place}. Retrouvez ci-dessous nos gammes et des informations locales.`,
  locationShopHeading: (place) => `Populaire auprès des apiculteurs : ${place}`,
  locationDeliveryHeading: (place) => `Livraison : ${place}`,
  locationDeliveryBody: (place) =>
    `Les options et frais de livraison pour ${place} s'affichent au moment de la commande, une fois votre adresse saisie.`,
  locationLocalHeading: (place) => `L'apiculture : ${place}`,
  citiesIn: (place) => `Villes : ${place}`,

  suggestText: (country) => `Vous achetez depuis : ${country} ?`,
  suggestGo: "Aller à cette boutique",
  dismiss: "Fermer",
  footerAbout:
    "Tenues de protection et équipement haut de gamme pour les apiculteurs en France, en Allemagne, en Irlande, au Royaume-Uni et aux États-Unis.",
  footerShop: "Boutique",
  footerLearn: "Apprendre",
  footerCountries: "Pays",
  footerRights: "Tous droits réservés.",
  notFoundTitle: "Page introuvable",
  notFoundBody: "Cette page n'existe pas. Essayez plutôt l'une de ces pages :",
};

const STRINGS: Record<Lang, UiStrings> = { en, de, fr };

export function ui(lang: Lang): UiStrings {
  return STRINGS[lang];
}

export function fillCountry(text: string, inCountry: string): string {
  return text.replaceAll("{country}", inCountry);
}
