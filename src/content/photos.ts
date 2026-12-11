import type { Lang } from "@/lib/markets";
import type { PageId } from "./types";

/**
 * Photos in public/images (downloaded by scripts/fetch-photos.ps1 from
 * Unsplash, free for commercial use). They show beekeeping in general, not
 * our own products: replace product shots with our own photography before
 * launch.
 */
export const PHOTOS = {
  hero: {
    en: "Beekeeper in a white suit and veil working at a row of hives",
    de: "Imker in weißem Anzug mit Schleier an einer Reihe von Bienenstöcken",
    fr: "Apiculteur en combinaison blanche et voile au rucher",
  },
  "white-suit-hives": {
    en: "Beekeeper in a protective suit lifting a frame beside stacked hives",
    de: "Imker im Schutzanzug hebt eine Wabe neben gestapelten Beuten",
    fr: "Apiculteur en combinaison soulevant un cadre près des ruches",
  },
  "suits-rack": {
    en: "Ventilated bee suits and jackets hanging on a rail",
    de: "Belüftete Imkeranzüge und Jacken an einer Kleiderstange",
    fr: "Combinaisons et vareuses ventilées sur un portant",
  },
  "yellow-jacket": {
    en: "Beekeeper in a yellow jacket and fencing veil holding up a brood frame",
    de: "Imker in gelber Jacke mit Fechthaube hält eine Brutwabe hoch",
    fr: "Apiculteur en vareuse jaune et voile escrimeur levant un cadre",
  },
  "yellow-smock": {
    en: "Beekeeper in a yellow smock and veil carrying a frame",
    de: "Imker in gelbem Kittel mit Schleier trägt eine Wabe",
    fr: "Apiculteur en blouse jaune et voile portant un cadre",
  },
  "veil-close": {
    en: "Close-up of a clear-view mesh veil during a hive inspection",
    de: "Nahaufnahme eines Klarsicht-Schleiers bei der Durchsicht",
    fr: "Gros plan d'un voile à vision claire pendant une visite",
  },
  gloves: {
    en: "Leather beekeeping gloves resting on an open hive",
    de: "Lederne Imkerhandschuhe auf einer geöffneten Beute",
    fr: "Gants d'apiculteur en cuir posés sur une ruche ouverte",
  },
  "gloves-hive": {
    en: "Gloved hands lifting the lid of a wooden hive",
    de: "Behandschuhte Hände öffnen den Deckel einer Holzbeute",
    fr: "Mains gantées soulevant le toit d'une ruche en bois",
  },
  "smoker-veil": {
    en: "Bee smoker and veil on a tree stump",
    de: "Smoker und Imkerschleier auf einem Baumstumpf",
    fr: "Enfumoir et voile posés sur une souche",
  },
  smoker: {
    en: "Stainless steel bee smoker in use beside a hive",
    de: "Edelstahl-Smoker im Einsatz neben einer Beute",
    fr: "Enfumoir en inox utilisé près d'une ruche",
  },
  "hive-single": {
    en: "Wooden beehive on a stand in a meadow",
    de: "Holzbeute auf einem Ständer in einer Wiese",
    fr: "Ruche en bois sur un support dans une prairie",
  },
  "open-hive": {
    en: "Open hive box with frames and a smoker on the grass",
    de: "Geöffnete Beute mit Rähmchen und Smoker im Gras",
    fr: "Ruche ouverte avec cadres et enfumoir dans l'herbe",
  },
  "apiary-row": {
    en: "Row of wooden hives on stands at the edge of woodland",
    de: "Reihe von Holzbeuten auf Ständern am Waldrand",
    fr: "Rangée de ruches en bois sur supports en lisière de bois",
  },
  "colour-hives": {
    en: "Row of colourful painted hives in a field",
    de: "Reihe bunt gestrichener Beuten auf einer Wiese",
    fr: "Rangée de ruches peintes de couleurs vives dans un champ",
  },
  "white-suit-frame": {
    en: "Beekeeper in a white suit holding a frame up to the light",
    de: "Imker in weißem Anzug hält eine Wabe gegen das Licht",
    fr: "Apiculteur en combinaison blanche levant un cadre à la lumière",
  },
  "white-suit-gloves": {
    en: "Beekeeper in a suit and white gloves inspecting a hive",
    de: "Imker in Anzug und weißen Handschuhen bei der Durchsicht",
    fr: "Apiculteur en combinaison et gants blancs inspectant une ruche",
  },
  group: {
    en: "Group of beekeepers in suits and veils holding frames",
    de: "Gruppe von Imkern in Anzügen und Schleiern mit Waben",
    fr: "Groupe d'apiculteurs en combinaison et voile tenant des cadres",
  },
  "full-body": {
    en: "Beekeeper in a full suit and veil standing among hives",
    de: "Imker in vollem Anzug mit Schleier zwischen den Beuten",
    fr: "Apiculteur en tenue complète au milieu des ruches",
  },
  "field-frame": {
    en: "Beekeeper in a ventilated suit inspecting a frame outdoors",
    de: "Imker im belüfteten Anzug prüft eine Wabe im Freien",
    fr: "Apiculteur en combinaison ventilée inspectant un cadre en plein air",
  },
  honeycomb: {
    en: "Honey bees on golden honeycomb",
    de: "Honigbienen auf goldenen Waben",
    fr: "Abeilles sur un rayon de miel doré",
  },
  "frame-held": {
    en: "Gloved hands holding a frame of capped honey in sunlight",
    de: "Behandschuhte Hände halten eine verdeckelte Honigwabe in der Sonne",
    fr: "Mains gantées tenant un cadre de miel operculé au soleil",
  },
  inspect: {
    en: "Beekeeper in a yellow smock carrying a frame across a sunny field",
    de: "Imker in gelbem Kittel trägt eine Wabe über eine sonnige Wiese",
    fr: "Apiculteur en blouse jaune portant un cadre dans un champ ensoleillé",
  },
} satisfies Record<string, Record<Lang, string>>;

export type PhotoName = keyof typeof PHOTOS;

/** Header photo for each keyword page. */
export const PAGE_PHOTOS: Record<PageId, PhotoName> = {
  supplies: "apiary-row",
  "bee-suits": "white-suit-hives",
  "starter-kits": "open-hive",
  "beehive-types": "colour-hives",
  "keeping-a-beehive": "frame-held",
};
