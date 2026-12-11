import type { Lang } from "@/lib/markets";
import { PRODUCTS } from "./products";

/**
 * Extra detail for the SAMPLE catalogue (sizes, descriptions, trade pricing)
 * used to seed the database. Sample products are flagged is_sample: they get
 * no Product structured data and can be removed from the admin portal.
 */

const ADULT = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];
const ADULT_S3 = ["S", "M", "L", "XL", "2XL", "3XL"];

export const SAMPLE_SIZES: Record<string, string[]> = {
  "aerlite-suit": ADULT,
  "guardian-pro-suit": ADULT,
  "hedgerow-suit": ADULT,
  "aerlite-jacket": ADULT,
  "hedgerow-smock": ADULT_S3,
  "fencing-hood": ["One size"],
  "field-trousers": ADULT_S3,
  "goatskin-gloves": ["S", "M", "L", "XL", "2XL"],
  "junior-suit": ["4–6", "7–9", "10–12", "13–14"],
  "starter-kit-complete": ["National", "Langstroth"],
  "starter-kit-wear": ADULT,
  "cedar-hive": ["National", "Langstroth"],
  smoker: ["One size"],
};

export const SAMPLE_DESCRIPTIONS: Record<string, Record<Lang, string>> = {
  "aerlite-suit": {
    en: "Three layers of open mesh keep the fabric away from your skin, so air moves through while stings stop short. Built for long summer inspections, with a fencing veil that zips off for washing.",
    de: "Drei Lagen offenes Netzgewebe halten den Stoff auf Abstand zur Haut: Luft zirkuliert, Stiche kommen nicht durch. Gemacht für lange Sommerdurchsichten, die Fechthaube lässt sich zum Waschen abzippen.",
    fr: "Trois couches de filet ouvert tiennent le tissu à distance de la peau : l'air circule, les dards s'arrêtent avant. Conçue pour les longues visites d'été, avec un voile escrimeur détachable pour le lavage.",
  },
  "guardian-pro-suit": {
    en: "A heavyweight polycotton suit with reinforced seams at the knees and cuffs, made to your measurements. For beekeepers who inspect often and want one suit that lasts for seasons.",
    de: "Ein schwerer Mischgewebe-Anzug mit verstärkten Nähten an Knien und Bündchen, nach Ihren Maßen gefertigt. Für Imker, die oft durchsehen und einen Anzug für viele Jahre wollen.",
    fr: "Une combinaison en polycoton épais, coutures renforcées aux genoux et aux poignets, réalisée à vos mesures. Pour les apiculteurs qui visitent souvent et veulent une tenue qui dure des saisons.",
  },
  "hedgerow-suit": {
    en: "A breathable cotton-twill suit that is easy to wash and tough enough for brambles and hive edges. The sensible first suit for most new beekeepers.",
    de: "Ein atmungsaktiver Baumwollköper-Anzug, leicht zu waschen und robust genug für Brombeeren und Beutenkanten. Der vernünftige erste Anzug für die meisten Neuimker.",
    fr: "Une combinaison en sergé de coton respirant, facile à laver et assez solide pour les ronces et les bords de ruche. Le premier choix raisonnable pour la plupart des débutants.",
  },
  "aerlite-jacket": {
    en: "The Aerlite's three-layer mesh in a jacket, for quick checks and calm colonies. Pair it with field trousers when you want full cover.",
    de: "Das dreilagige Netz des Aerlite als Jacke, für schnelle Kontrollen und sanfte Völker. Mit der Imkerhose kombiniert für vollen Schutz.",
    fr: "Le filet trois couches de l'Aerlite en vareuse, pour les contrôles rapides et les colonies calmes. À associer au pantalon pour une protection complète.",
  },
  "hedgerow-smock": {
    en: "A pull-on cotton smock with a hood that throws back when you are away from the hive. Light, quick to put on and easy to share at an association apiary.",
    de: "Ein Baumwollkittel zum Überziehen mit zurückklappbarer Haube. Leicht, schnell angezogen und praktisch für den Vereinsbienenstand.",
    fr: "Une blouse en coton à enfiler, avec un voile rabattable loin de la ruche. Légère, vite enfilée et pratique au rucher d'un syndicat.",
  },
  "fencing-hood": {
    en: "A replacement fencing veil with low-glare black mesh for a clear view of frames. Zips onto our suits and jackets.",
    de: "Eine Ersatz-Fechthaube mit blendarmem schwarzem Netz für klare Sicht auf die Waben. Passt per Reißverschluss auf unsere Anzüge und Jacken.",
    fr: "Un voile escrimeur de rechange en tulle noir anti-reflet pour bien voir les cadres. Se zippe sur nos combinaisons et vareuses.",
  },
  "field-trousers": {
    en: "Polycotton trousers with elastic ankles that tuck into boots. Wear them with a jacket or smock for two-piece protection.",
    de: "Hose aus Mischgewebe mit Gummizug am Knöchel, passend für Stiefel. Mit Jacke oder Kittel als zweiteiliger Schutz.",
    fr: "Pantalon en polycoton avec chevilles élastiquées à rentrer dans les bottes. Avec une vareuse ou une blouse pour une protection en deux pièces.",
  },
  "goatskin-gloves": {
    en: "Soft goatskin gloves that keep enough feel to handle frames, with long ventilated cuffs that overlap your sleeves.",
    de: "Weiche Ziegenleder-Handschuhe mit genug Gefühl für die Waben und langen, belüfteten Stulpen über dem Ärmel.",
    fr: "Gants souples en cuir de chèvre qui gardent assez de sensibilité pour manipuler les cadres, avec de longues manchettes aérées.",
  },
  "junior-suit": {
    en: "A lightweight cotton suit with a fencing veil, cut for young beekeepers learning at a club or family apiary.",
    de: "Ein leichter Baumwollanzug mit Fechthaube für junge Imker im Verein oder am Familienbienenstand.",
    fr: "Une combinaison légère en coton avec voile escrimeur, pour les jeunes apiculteurs au rucher-école ou en famille.",
  },
  "starter-kit-complete": {
    en: "Everything for a first colony in one order: hive, suit, gloves, smoker and hive tool, chosen to fit together. Bees are bought separately from a local supplier.",
    de: "Alles für das erste Volk in einer Bestellung: Beute, Anzug, Handschuhe, Smoker und Stockmeißel, aufeinander abgestimmt. Bienen kaufen Sie separat bei einem regionalen Imker.",
    fr: "Tout pour une première colonie en une commande : ruche, combinaison, gants, enfumoir et lève-cadre, choisis pour aller ensemble. Les abeilles s'achètent séparément auprès d'un éleveur local.",
  },
  "starter-kit-wear": {
    en: "A cotton suit, gloves and a spare veil for beekeepers who already have a hive or are joining a club apiary.",
    de: "Baumwollanzug, Handschuhe und Ersatzschleier für Imker, die schon eine Beute haben oder am Vereinsstand starten.",
    fr: "Une combinaison coton, des gants et un voile de rechange pour qui a déjà une ruche ou débute au rucher d'un syndicat.",
  },
  "cedar-hive": {
    en: "A complete western red cedar hive: brood box, super, frames and roof. Cedar weathers well without paint.",
    de: "Eine komplette Beute aus Rotzeder: Brutraum, Honigraum, Rähmchen und Deckel. Zedernholz ist ohne Anstrich witterungsbeständig.",
    fr: "Une ruche complète en cèdre rouge : corps, hausse, cadres et toit. Le cèdre résiste bien aux intempéries sans peinture.",
  },
  smoker: {
    en: "A stainless steel smoker with leather bellows and a heat guard that stops gloves and suits from scorching.",
    de: "Ein Edelstahl-Smoker mit Lederblasebalg und Hitzeschutz, damit Handschuhe und Anzug nicht ansengen.",
    fr: "Un enfumoir inox avec soufflet en cuir et grille de protection pour ne pas brûler gants et combinaison.",
  },
};

/** Trade price as a share of retail, and quantity breaks. SAMPLE figures. */
export const SAMPLE_TRADE = { trade: 0.72, tiers: [{ minQty: 10, share: 0.66 }, { minQty: 50, share: 0.6 }] };

export { PRODUCTS as SAMPLE_PRODUCTS };
