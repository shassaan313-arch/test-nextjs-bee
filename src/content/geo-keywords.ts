import type { Lang } from "@/lib/markets";
import type { ProductTag } from "./products";
import type { PageId } from "./types";

/**
 * Keywords for location pages: /{market}/{segment}/{region}/{town}/.
 * Each keyword has its own sections and copy so pages for different keywords
 * read differently; local facts come only from GeoNames data (population,
 * region, county, elevation, postcodes, neighbouring towns).
 *
 * Placeholders: {place} {region} {area} {pop} {days} {free} {count} {largest}
 */
export interface GeoCopy {
  /** Short noun phrase used in headings and links, e.g. "Bee suits". */
  label: string;
  h1: string;
  title: string;
  description: string;
  /** One is chosen per town (stable), so neighbouring pages differ. */
  intros: string[];
  regionIntro: string;
  rootIntro: string;
  adviceTitle: string;
  advice: string[];
  faqs: { q: string; a: string }[];
}

export interface GeoKeyword {
  id: string;
  /** Existing content page used as the keyword's root, if any. */
  hub?: PageId;
  segment: Record<Lang, string>;
  /** Products shown: any of these tags. */
  tags: ProductTag[];
  copy: Record<Lang, GeoCopy>;
}

export const GEO_KEYWORDS: GeoKeyword[] = [
  {
    id: "bee-suits",
    hub: "bee-suits",
    segment: { en: "bee-suits", de: "imkeranzug", fr: "combinaison-apiculteur" },
    tags: ["suit"],
    copy: {
      en: {
        label: "Bee suits",
        h1: "Bee suits in {place}",
        title: "Bee Suits in {place}, {region}",
        description: "Ventilated and cotton bee suits delivered to {place}, {region}. Sizes XS–4XL, made-to-measure, free size exchanges.",
        intros: [
          "Beekeepers in {place} can order our full-body suits for tracked delivery in {days} working days. Choose a three-layer ventilated suit for warm inspections, or cotton twill if you want something easy to wash.",
          "Looking for a bee suit in {place}, {region}? Every suit we sell has a fencing veil that zips off, and you can exchange the size free of charge if the fit is wrong.",
          "From {place} to the rest of {region}, our suits ship with tracking in {days} working days. If standard sizes never fit you, the Guardian Pro is cut to your own measurements.",
        ],
        regionIntro: "Bee suits delivered to {count} towns across {region}, including {largest}.",
        rootIntro: "Find bee suits delivered to your area. Choose your region, then your town, to see delivery times and the postcodes we cover.",
        adviceTitle: "Choosing a bee suit",
        advice: [
          "Ventilated three-layer mesh stays cooler in summer; cotton twill is cheaper and tougher against brambles.",
          "Measure your chest and height before ordering: a suit that is too tight pulls the fabric against your skin, where stings get through.",
          "A fencing veil keeps the mesh away from your face. Check the zips close fully at the neck.",
        ],
        faqs: [
          { q: "How long does delivery to {place} take?", a: "Standard tracked delivery to {place} takes {days} working days, and it is free on orders over {free}." },
          { q: "What if the suit does not fit?", a: "Send it back unworn and we exchange the size free of charge. Made-to-measure suits are altered instead." },
        ],
      },
      de: {
        label: "Imkeranzüge",
        h1: "Imkeranzug in {place}",
        title: "Imkeranzug kaufen in {place}, {region}",
        description: "Belüftete und Baumwoll-Imkeranzüge mit Lieferung nach {place}, {region}. Größen XS–4XL, Maßanfertigung, kostenloser Größentausch.",
        intros: [
          "Imkerinnen und Imker in {place} erhalten unsere Ganzkörperanzüge mit Sendungsverfolgung in {days} Werktagen. Für warme Durchsichten empfehlen wir das dreilagige Netzgewebe, für leichte Pflege den Baumwollköper.",
          "Sie suchen einen Imkeranzug in {place} ({region})? Jeder Anzug hat eine abnehmbare Fechthaube, und wenn die Größe nicht passt, tauschen wir kostenlos um.",
          "Von {place} bis in den Rest von {region}: Unsere Anzüge sind in {days} Werktagen bei Ihnen. Passen Standardgrößen nie, fertigen wir den Guardian Pro nach Ihren Maßen.",
        ],
        regionIntro: "Imkeranzüge mit Lieferung in {count} Orten in {region}, darunter {largest}.",
        rootIntro: "Imkeranzüge mit Lieferung in Ihre Region. Wählen Sie Bundesland und Ort für Lieferzeiten und Postleitzahlen.",
        adviceTitle: "So wählen Sie den richtigen Anzug",
        advice: [
          "Dreilagiges Netzgewebe bleibt im Sommer kühler; Baumwollköper ist günstiger und robuster bei Dornen.",
          "Messen Sie vor der Bestellung Brustumfang und Körpergröße: Liegt der Stoff eng an, kommt der Stachel durch.",
          "Die Fechthaube hält das Netz vom Gesicht fern. Achten Sie darauf, dass der Reißverschluss am Hals ganz schließt.",
        ],
        faqs: [
          { q: "Wie lange dauert die Lieferung nach {place}?", a: "Der Standardversand nach {place} dauert {days} Werktage und ist ab {free} kostenlos." },
          { q: "Was, wenn der Anzug nicht passt?", a: "Senden Sie ihn ungetragen zurück, wir tauschen die Größe kostenlos. Maßanfertigungen ändern wir stattdessen." },
        ],
      },
      fr: {
        label: "Combinaisons d'apiculteur",
        h1: "Combinaison d'apiculteur à {place}",
        title: "Combinaison d'apiculteur à {place}, {region}",
        description: "Combinaisons ventilées et en coton livrées à {place} ({region}). Tailles XS à 4XL, sur mesure, échange de taille gratuit.",
        intros: [
          "Les apiculteurs de {place} reçoivent nos combinaisons intégrales en livraison suivie sous {days} jours ouvrés. Le filet ventilé trois couches convient aux visites par temps chaud, le sergé de coton à un entretien facile.",
          "Vous cherchez une combinaison d'apiculteur à {place} ({region}) ? Chaque modèle a un voile escrimeur détachable, et l'échange de taille est gratuit.",
          "De {place} au reste de la région {region}, nos combinaisons arrivent sous {days} jours ouvrés. Si les tailles standard ne vous vont jamais, la Guardian Pro est coupée à vos mesures.",
        ],
        regionIntro: "Combinaisons livrées dans {count} communes de {region}, dont {largest}.",
        rootIntro: "Trouvez une combinaison livrée près de chez vous. Choisissez votre région puis votre commune pour voir délais et codes postaux.",
        adviceTitle: "Bien choisir sa combinaison",
        advice: [
          "Le filet trois couches reste plus frais en été ; le sergé de coton est moins cher et résiste mieux aux ronces.",
          "Mesurez tour de poitrine et taille avant de commander : un tissu tendu contre la peau laisse passer le dard.",
          "Le voile escrimeur éloigne le tulle du visage. Vérifiez que la fermeture se ferme entièrement au cou.",
        ],
        faqs: [
          { q: "Quel délai de livraison pour {place} ?", a: "La livraison suivie vers {place} prend {days} jours ouvrés et elle est offerte dès {free}." },
          { q: "Et si la combinaison ne va pas ?", a: "Renvoyez-la non portée, nous échangeons la taille gratuitement. Les modèles sur mesure sont retouchés." },
        ],
      },
    },
  },
  {
    id: "beekeeping-supplies",
    hub: "supplies",
    segment: { en: "beekeeping-supplies", de: "imkerbedarf", fr: "materiel-apiculture" },
    tags: ["suit", "jacket", "smock", "veil", "gloves", "kit", "hive", "tools", "trousers"],
    copy: {
      en: {
        label: "Beekeeping supplies",
        h1: "Beekeeping supplies in {place}",
        title: "Beekeeping Supplies in {place}, {region}",
        description: "Protective wear, hives, smokers and starter kits delivered to {place}, {region}, with tracked delivery in {days} working days.",
        intros: [
          "Everything a beekeeper in {place} needs in one order: protective wear first, plus hives, smokers and tools, with tracked delivery in {days} working days.",
          "We deliver beekeeping supplies across {region}, including {place}. Orders over {free} travel free, and trade accounts get quantity pricing for clubs and associations.",
          "Stock up before the season starts: suits, gloves, veils, hives and smokers delivered to {place} with tracking.",
        ],
        regionIntro: "Beekeeping supplies delivered to {count} towns in {region}, from {largest}.",
        rootIntro: "Beekeeping supplies delivered nationwide. Pick a region and town to see delivery times and covered postcodes.",
        adviceTitle: "What to buy first",
        advice: [
          "Protection before equipment: a suit or jacket, gloves and a veil come before the hive.",
          "Buy one hive type and stay with it, so frames and boxes swap between colonies.",
          "A smoker with a heat guard and a sturdy hive tool are the two tools used at every inspection.",
        ],
        faqs: [
          { q: "Do you deliver beekeeping supplies to {place}?", a: "Yes. Tracked delivery to {place} takes {days} working days and is free over {free}." },
          { q: "Can a beekeeping club in {place} order at trade prices?", a: "Yes. Apply for a trade account for quantity pricing and invoice terms." },
        ],
      },
      de: {
        label: "Imkerbedarf",
        h1: "Imkerbedarf in {place}",
        title: "Imkerbedarf in {place}, {region}",
        description: "Schutzkleidung, Beuten, Smoker und Startersets mit Lieferung nach {place}, {region}, in {days} Werktagen.",
        intros: [
          "Alles für Imker in {place} in einer Bestellung: zuerst Schutzkleidung, dazu Beuten, Smoker und Werkzeug, geliefert in {days} Werktagen.",
          "Wir liefern Imkerbedarf in ganz {region}, auch nach {place}. Ab {free} ist der Versand kostenlos, Vereine erhalten über ein Händlerkonto Staffelpreise.",
          "Vor Saisonbeginn eindecken: Anzüge, Handschuhe, Schleier, Beuten und Smoker mit Sendungsverfolgung nach {place}.",
        ],
        regionIntro: "Imkerbedarf mit Lieferung in {count} Orten in {region}, darunter {largest}.",
        rootIntro: "Imkerbedarf mit Lieferung in ganz Deutschland. Wählen Sie Bundesland und Ort für Lieferzeiten.",
        adviceTitle: "Was zuerst kaufen?",
        advice: [
          "Schutz vor Ausrüstung: Anzug oder Jacke, Handschuhe und Schleier kommen vor der Beute.",
          "Bleiben Sie bei einem Beutensystem, damit Rähmchen und Zargen zwischen Völkern passen.",
          "Smoker mit Hitzeschutz und ein stabiler Stockmeißel werden bei jeder Durchsicht gebraucht.",
        ],
        faqs: [
          { q: "Liefern Sie Imkerbedarf nach {place}?", a: "Ja. Der Versand nach {place} dauert {days} Werktage und ist ab {free} kostenlos." },
          { q: "Kann ein Imkerverein aus {place} zu Händlerpreisen bestellen?", a: "Ja. Mit einem Händlerkonto erhalten Vereine Staffelpreise und Zahlung auf Rechnung." },
        ],
      },
      fr: {
        label: "Matériel d'apiculture",
        h1: "Matériel d'apiculture à {place}",
        title: "Matériel d'apiculture à {place}, {region}",
        description: "Tenues, ruches, enfumoirs et kits livrés à {place} ({region}) sous {days} jours ouvrés.",
        intros: [
          "Tout le matériel pour les apiculteurs de {place} en une commande : la protection d'abord, puis ruches, enfumoirs et outils, livrés sous {days} jours ouvrés.",
          "Nous livrons du matériel d'apiculture dans toute la région {region}, y compris à {place}. Livraison offerte dès {free} ; les syndicats ont des prix dégressifs.",
          "Équipez-vous avant la saison : combinaisons, gants, voiles, ruches et enfumoirs livrés à {place} avec suivi.",
        ],
        regionIntro: "Matériel livré dans {count} communes de {region}, dont {largest}.",
        rootIntro: "Matériel d'apiculture livré partout en France. Choisissez votre région et votre commune.",
        adviceTitle: "Par quoi commencer ?",
        advice: [
          "La protection avant l'équipement : combinaison ou vareuse, gants et voile passent avant la ruche.",
          "Restez sur un seul modèle de ruche pour que cadres et hausses s'échangent entre colonies.",
          "Un enfumoir avec grille de protection et un lève-cadre solide servent à chaque visite.",
        ],
        faqs: [
          { q: "Livrez-vous du matériel à {place} ?", a: "Oui. La livraison suivie vers {place} prend {days} jours ouvrés, offerte dès {free}." },
          { q: "Un syndicat apicole de {place} peut-il commander aux prix pros ?", a: "Oui. Le compte professionnel donne accès aux prix dégressifs et au paiement sur facture." },
        ],
      },
    },
  },
  {
    id: "beekeeping-starter-kits",
    hub: "starter-kits",
    segment: { en: "beekeeping-starter-kits", de: "imker-starterset", fr: "kit-apiculture-debutant" },
    tags: ["kit", "hive"],
    copy: {
      en: {
        label: "Beekeeping starter kits",
        h1: "Beekeeping starter kits in {place}",
        title: "Beekeeping Starter Kits in {place}, {region}",
        description: "Complete beginner kits with hive, suit, gloves and smoker, delivered to {place}, {region}.",
        intros: [
          "Starting your first colony in {place}? Our complete kit brings the hive, suit, gloves, smoker and hive tool in one delivery, chosen to work together.",
          "New beekeepers across {region}, {place} included, can start with one kit instead of a dozen separate orders. Bees come later, from a local supplier.",
          "A starter kit delivered to {place} in {days} working days, so the hive is assembled and waiting before your bees arrive.",
        ],
        regionIntro: "Starter kits delivered to {count} towns in {region}, including {largest}.",
        rootIntro: "Starter kits for new beekeepers, delivered to your town. Choose your region to begin.",
        adviceTitle: "Before your first colony",
        advice: [
          "Order the kit a few weeks before your bees, so you can assemble and paint the hive.",
          "A local beekeeping association course is the best way to learn hive handling before the season.",
          "Check any local rules on keeping bees near neighbours before you set up the hive.",
        ],
        faqs: [
          { q: "Are bees included in the starter kit?", a: "No. Bees are bought separately from a local supplier near {place}, usually in late spring." },
          { q: "How quickly can a kit reach {place}?", a: "Kits ship with tracked delivery in {days} working days." },
        ],
      },
      de: {
        label: "Imker-Startersets",
        h1: "Imker-Starterset in {place}",
        title: "Imker-Starterset in {place}, {region}",
        description: "Komplette Einsteigersets mit Beute, Anzug, Handschuhen und Smoker, geliefert nach {place}, {region}.",
        intros: [
          "Ihr erstes Volk in {place}? Das Komplettset bringt Beute, Anzug, Handschuhe, Smoker und Stockmeißel in einer Lieferung, aufeinander abgestimmt.",
          "Neuimker in {region}, auch in {place}, starten mit einem Set statt vieler Einzelbestellungen. Die Bienen kommen später von einem Imker aus der Region.",
          "Ihr Starterset ist in {days} Werktagen in {place}, damit die Beute aufgebaut bereitsteht, bevor die Bienen kommen.",
        ],
        regionIntro: "Startersets mit Lieferung in {count} Orten in {region}, darunter {largest}.",
        rootIntro: "Startersets für Neuimker, geliefert an Ihren Ort. Wählen Sie Ihr Bundesland.",
        adviceTitle: "Vor dem ersten Volk",
        advice: [
          "Bestellen Sie das Set einige Wochen vor den Bienen, damit Sie die Beute aufbauen können.",
          "Ein Kurs beim örtlichen Imkerverein ist der beste Einstieg vor der Saison.",
          "Melden Sie Ihre Bienenvölker beim zuständigen Veterinäramt an, wie es in Deutschland vorgeschrieben ist.",
        ],
        faqs: [
          { q: "Sind Bienen im Starterset enthalten?", a: "Nein. Bienen kaufen Sie separat bei einem Imker in der Nähe von {place}." },
          { q: "Wie schnell ist ein Set in {place}?", a: "Startersets werden in {days} Werktagen mit Sendungsverfolgung geliefert." },
        ],
      },
      fr: {
        label: "Kits apiculture débutant",
        h1: "Kit apiculture débutant à {place}",
        title: "Kit apiculture débutant à {place}, {region}",
        description: "Kits complets avec ruche, combinaison, gants et enfumoir livrés à {place} ({region}).",
        intros: [
          "Votre première colonie à {place} ? Le kit complet réunit ruche, combinaison, gants, enfumoir et lève-cadre en une livraison.",
          "Les nouveaux apiculteurs de la région {region}, à {place} comme ailleurs, démarrent avec un seul kit. Les abeilles s'achètent ensuite auprès d'un éleveur local.",
          "Un kit livré à {place} sous {days} jours ouvrés : la ruche est montée avant l'arrivée des abeilles.",
        ],
        regionIntro: "Kits livrés dans {count} communes de {region}, dont {largest}.",
        rootIntro: "Kits pour apiculteurs débutants, livrés dans votre commune. Choisissez votre région.",
        adviceTitle: "Avant votre première colonie",
        advice: [
          "Commandez le kit quelques semaines avant les abeilles pour monter la ruche.",
          "Une formation au rucher-école d'un syndicat local est le meilleur départ.",
          "Déclarez vos ruches chaque année, comme l'exige la réglementation française.",
        ],
        faqs: [
          { q: "Les abeilles sont-elles incluses ?", a: "Non. Les abeilles s'achètent auprès d'un éleveur près de {place}." },
          { q: "Quel délai pour recevoir un kit à {place} ?", a: "Les kits sont livrés sous {days} jours ouvrés avec suivi." },
        ],
      },
    },
  },
  {
    id: "beekeeping-jackets",
    segment: { en: "beekeeping-jackets", de: "imkerjacke", fr: "vareuse-apiculteur" },
    tags: ["jacket", "smock"],
    copy: {
      en: {
        label: "Beekeeping jackets",
        h1: "Beekeeping jackets in {place}",
        title: "Beekeeping Jackets and Smocks in {place}, {region}",
        description: "Ventilated beekeeping jackets and cotton smocks with fencing veils, delivered to {place}, {region}.",
        intros: [
          "A jacket is quicker to put on than a full suit, which is why many beekeepers in {place} keep one by the door for short checks on calm colonies.",
          "Jackets and smocks delivered across {region}, including {place}: three-layer ventilated mesh or pull-on cotton, both with a fencing veil.",
          "Pair a beekeeping jacket with field trousers for two-piece protection. Delivered to {place} in {days} working days.",
        ],
        regionIntro: "Beekeeping jackets delivered to {count} towns in {region}, including {largest}.",
        rootIntro: "Beekeeping jackets and smocks delivered to your town. Pick a region.",
        adviceTitle: "Jacket or full suit?",
        advice: [
          "A jacket suits quick inspections and gentle colonies; choose a full suit for defensive bees or long sessions.",
          "Tuck trousers into boots and wear gloves with long cuffs, because bees find gaps at the ankles and wrists.",
          "A smock pulls on over clothes, which makes it handy at a shared club apiary.",
        ],
        faqs: [
          { q: "Do the jackets come with a veil?", a: "Yes. Every jacket and smock has a veil attached, and the fencing veil zips off for washing." },
          { q: "How long is delivery to {place}?", a: "{days} working days with tracking; free over {free}." },
        ],
      },
      de: {
        label: "Imkerjacken",
        h1: "Imkerjacke in {place}",
        title: "Imkerjacke und Kittel in {place}, {region}",
        description: "Belüftete Imkerjacken und Baumwollkittel mit Fechthaube, geliefert nach {place}, {region}.",
        intros: [
          "Eine Jacke ist schneller angezogen als ein Anzug. Viele Imker in {place} haben deshalb eine für kurze Kontrollen griffbereit.",
          "Jacken und Kittel mit Lieferung in ganz {region}, auch nach {place}: dreilagiges Netz oder Baumwolle zum Überziehen, beide mit Fechthaube.",
          "Mit einer Imkerhose wird die Jacke zum zweiteiligen Schutz. Lieferung nach {place} in {days} Werktagen.",
        ],
        regionIntro: "Imkerjacken mit Lieferung in {count} Orten in {region}, darunter {largest}.",
        rootIntro: "Imkerjacken und Kittel mit Lieferung an Ihren Ort. Wählen Sie Ihr Bundesland.",
        adviceTitle: "Jacke oder Anzug?",
        advice: [
          "Die Jacke passt zu kurzen Durchsichten und sanften Völkern; bei stechlustigen Bienen lieber den Anzug.",
          "Hose in die Stiefel, Handschuhe mit langen Stulpen: Bienen finden Lücken an Knöcheln und Handgelenken.",
          "Ein Kittel lässt sich über die Kleidung ziehen und ist am Vereinsstand praktisch.",
        ],
        faqs: [
          { q: "Ist ein Schleier dabei?", a: "Ja. Jede Jacke und jeder Kittel hat eine Haube; die Fechthaube ist zum Waschen abnehmbar." },
          { q: "Wie lange dauert der Versand nach {place}?", a: "{days} Werktage mit Sendungsverfolgung, ab {free} kostenlos." },
        ],
      },
      fr: {
        label: "Vareuses d'apiculteur",
        h1: "Vareuse d'apiculteur à {place}",
        title: "Vareuse et blouse d'apiculteur à {place}, {region}",
        description: "Vareuses ventilées et blouses en coton avec voile escrimeur, livrées à {place} ({region}).",
        intros: [
          "Une vareuse s'enfile plus vite qu'une combinaison : beaucoup d'apiculteurs de {place} en gardent une pour les contrôles rapides.",
          "Vareuses et blouses livrées dans toute la région {region}, y compris à {place} : filet ventilé trois couches ou coton, toujours avec voile escrimeur.",
          "Associée à un pantalon d'apiculteur, la vareuse forme une protection en deux pièces. Livrée à {place} sous {days} jours ouvrés.",
        ],
        regionIntro: "Vareuses livrées dans {count} communes de {region}, dont {largest}.",
        rootIntro: "Vareuses et blouses livrées près de chez vous. Choisissez votre région.",
        adviceTitle: "Vareuse ou combinaison ?",
        advice: [
          "La vareuse convient aux visites courtes et aux colonies douces ; préférez la combinaison pour des abeilles défensives.",
          "Pantalon dans les bottes et gants à longues manchettes : les abeilles trouvent les ouvertures aux chevilles et aux poignets.",
          "La blouse s'enfile par-dessus les vêtements, pratique au rucher-école.",
        ],
        faqs: [
          { q: "Le voile est-il fourni ?", a: "Oui. Chaque vareuse et blouse a son voile ; le voile escrimeur se détache pour le lavage." },
          { q: "Quel délai pour {place} ?", a: "{days} jours ouvrés avec suivi, livraison offerte dès {free}." },
        ],
      },
    },
  },
  {
    id: "beehives",
    segment: { en: "beehives", de: "bienenbeute", fr: "ruche" },
    tags: ["hive", "kit"],
    copy: {
      en: {
        label: "Beehives",
        h1: "Beehives for sale in {place}",
        title: "Beehives for Sale in {place}, {region}",
        description: "Complete cedar beehives with brood box, super, frames and roof, delivered to {place}, {region}.",
        intros: [
          "Our complete cedar hive arrives in {place} with brood box, super, frames and roof, ready to assemble before your colony does.",
          "Buying a beehive in {region}? We deliver complete hives to {place} and nearby towns in {days} working days.",
          "Western red cedar weathers well without paint, which keeps maintenance low for hives kept around {place}.",
        ],
        regionIntro: "Beehives delivered to {count} towns in {region}, including {largest}.",
        rootIntro: "Complete beehives delivered to your town. Choose your region.",
        adviceTitle: "Choosing a hive",
        advice: [
          "Pick the hive type your local association uses, so you can swap frames and borrow equipment.",
          "Order a second hive body or nucleus box early: a swarm or split needs somewhere to go.",
          "Place hives with the entrance away from paths and neighbours' gardens.",
        ],
        faqs: [
          { q: "Which hive types can I order for {place}?", a: "The cedar hive comes in National or Langstroth; choose the one your local beekeepers use." },
          { q: "Is delivery to {place} free?", a: "Delivery is free on orders over {free}; otherwise a flat rate applies." },
        ],
      },
      de: {
        label: "Bienenbeuten",
        h1: "Bienenbeute kaufen in {place}",
        title: "Bienenbeute kaufen in {place}, {region}",
        description: "Komplette Beuten aus Zedernholz mit Brutraum, Honigraum, Rähmchen und Deckel, geliefert nach {place}.",
        intros: [
          "Die komplette Zedernholz-Beute kommt mit Brutraum, Honigraum, Rähmchen und Deckel nach {place}, bereit zum Aufbau vor dem Volk.",
          "Sie möchten in {region} eine Beute kaufen? Wir liefern komplette Beuten nach {place} und Umgebung in {days} Werktagen.",
          "Rotzeder ist ohne Anstrich witterungsbeständig: wenig Pflege für Beuten rund um {place}.",
        ],
        regionIntro: "Bienenbeuten mit Lieferung in {count} Orten in {region}, darunter {largest}.",
        rootIntro: "Komplette Bienenbeuten mit Lieferung an Ihren Ort. Wählen Sie Ihr Bundesland.",
        adviceTitle: "Die richtige Beute wählen",
        advice: [
          "Wählen Sie das Beutensystem Ihres Imkervereins, damit Rähmchen und Ausrüstung passen.",
          "Bestellen Sie früh eine zweite Zarge oder einen Ableger-Kasten: Schwarm oder Ableger brauchen Platz.",
          "Stellen Sie die Beute mit dem Flugloch weg von Wegen und Nachbargärten auf.",
        ],
        faqs: [
          { q: "Welche Systeme gibt es für {place}?", a: "Die Zedernholz-Beute gibt es in gängigen Maßen; wählen Sie das System, das Imker in Ihrer Gegend nutzen." },
          { q: "Ist der Versand nach {place} kostenlos?", a: "Ab {free} ist der Versand kostenlos, sonst gilt eine Pauschale." },
        ],
      },
      fr: {
        label: "Ruches",
        h1: "Ruche à vendre à {place}",
        title: "Ruche à vendre à {place}, {region}",
        description: "Ruches complètes en cèdre avec corps, hausse, cadres et toit, livrées à {place} ({region}).",
        intros: [
          "Notre ruche complète en cèdre arrive à {place} avec corps, hausse, cadres et toit, prête à monter avant votre colonie.",
          "Vous achetez une ruche en {region} ? Nous livrons des ruches complètes à {place} et alentour sous {days} jours ouvrés.",
          "Le cèdre rouge résiste aux intempéries sans peinture : peu d'entretien pour les ruches autour de {place}.",
        ],
        regionIntro: "Ruches livrées dans {count} communes de {region}, dont {largest}.",
        rootIntro: "Ruches complètes livrées dans votre commune. Choisissez votre région.",
        adviceTitle: "Choisir sa ruche",
        advice: [
          "Choisissez le modèle utilisé par votre syndicat local pour échanger cadres et matériel.",
          "Prévoyez tôt un second corps ou une ruchette : un essaim ou une division a besoin de place.",
          "Orientez l'entrée loin des chemins et des jardins voisins.",
        ],
        faqs: [
          { q: "Quels modèles pour {place} ?", a: "La ruche en cèdre existe en Dadant 10 cadres ; prenez le modèle courant dans votre secteur." },
          { q: "La livraison à {place} est-elle offerte ?", a: "Offerte dès {free}, sinon un forfait s'applique." },
        ],
      },
    },
  },
  {
    id: "beekeeping-gloves",
    segment: { en: "beekeeping-gloves", de: "imkerhandschuhe", fr: "gants-apiculture" },
    tags: ["gloves", "veil"],
    copy: {
      en: {
        label: "Beekeeping gloves and veils",
        h1: "Beekeeping gloves and veils in {place}",
        title: "Beekeeping Gloves and Veils in {place}, {region}",
        description: "Goatskin gauntlet gloves and replacement fencing veils, delivered to {place}, {region}.",
        intros: [
          "Hands and face take most stings. Our goatskin gloves and clear-view veils ship to {place} in {days} working days.",
          "Replacing a worn veil or gloves in {place}? Our fencing veils zip onto our suits and jackets, and the gloves have long ventilated cuffs.",
          "Gloves and veils for beekeepers across {region}, including {place}, delivered with tracking.",
        ],
        regionIntro: "Gloves and veils delivered to {count} towns in {region}, including {largest}.",
        rootIntro: "Beekeeping gloves and veils delivered to your town. Pick a region.",
        adviceTitle: "Fit and care",
        advice: [
          "Gloves should be snug at the fingertips so you can handle frames without crushing bees.",
          "Wash gloves and veils after each season; stings leave alarm scent that makes bees more defensive.",
          "Keep a spare veil: a torn mesh is the most common way stings reach the face.",
        ],
        faqs: [
          { q: "Will the veil fit my old suit?", a: "Our fencing veils fit our own suits and jackets. Check the zip length before ordering for another brand." },
          { q: "How long is delivery to {place}?", a: "{days} working days; free over {free}." },
        ],
      },
      de: {
        label: "Imkerhandschuhe und Schleier",
        h1: "Imkerhandschuhe und Schleier in {place}",
        title: "Imkerhandschuhe und Schleier in {place}, {region}",
        description: "Stulpenhandschuhe aus Ziegenleder und Ersatz-Fechthauben, geliefert nach {place}, {region}.",
        intros: [
          "Hände und Gesicht bekommen die meisten Stiche ab. Unsere Ziegenleder-Handschuhe und Klarsicht-Hauben sind in {days} Werktagen in {place}.",
          "Abgenutzter Schleier oder Handschuhe? Unsere Fechthauben passen auf unsere Anzüge und Jacken, die Handschuhe haben lange belüftete Stulpen.",
          "Handschuhe und Schleier für Imker in ganz {region}, auch in {place}, mit Sendungsverfolgung.",
        ],
        regionIntro: "Handschuhe und Schleier mit Lieferung in {count} Orten in {region}, darunter {largest}.",
        rootIntro: "Imkerhandschuhe und Schleier mit Lieferung an Ihren Ort. Wählen Sie Ihr Bundesland.",
        adviceTitle: "Passform und Pflege",
        advice: [
          "Handschuhe sollten an den Fingerspitzen eng sitzen, damit Sie Rähmchen greifen, ohne Bienen zu quetschen.",
          "Waschen Sie Handschuhe und Schleier nach jeder Saison: Stiche hinterlassen Alarmduft.",
          "Halten Sie einen Ersatzschleier bereit: Ein gerissenes Netz ist der häufigste Weg für Stiche ins Gesicht.",
        ],
        faqs: [
          { q: "Passt die Haube auf meinen alten Anzug?", a: "Unsere Fechthauben passen auf unsere Anzüge und Jacken. Bei anderen Marken bitte die Reißverschlusslänge prüfen." },
          { q: "Wie lange dauert der Versand nach {place}?", a: "{days} Werktage, ab {free} kostenlos." },
        ],
      },
      fr: {
        label: "Gants et voiles d'apiculture",
        h1: "Gants et voiles d'apiculture à {place}",
        title: "Gants et voiles d'apiculture à {place}, {region}",
        description: "Gants à manchettes en chèvre et voiles escrimeurs de rechange, livrés à {place} ({region}).",
        intros: [
          "Les mains et le visage reçoivent la plupart des piqûres. Nos gants en chèvre et voiles anti-reflet arrivent à {place} sous {days} jours ouvrés.",
          "Voile usé ou gants percés ? Nos voiles escrimeurs se zippent sur nos combinaisons et vareuses, et les gants ont de longues manchettes aérées.",
          "Gants et voiles pour les apiculteurs de la région {region}, à {place} comme ailleurs, livrés avec suivi.",
        ],
        regionIntro: "Gants et voiles livrés dans {count} communes de {region}, dont {largest}.",
        rootIntro: "Gants et voiles d'apiculture livrés près de chez vous. Choisissez votre région.",
        adviceTitle: "Taille et entretien",
        advice: [
          "Les gants doivent être ajustés au bout des doigts pour manipuler les cadres sans écraser d'abeilles.",
          "Lavez gants et voiles après chaque saison : les piqûres laissent une odeur d'alarme.",
          "Gardez un voile de rechange : un tulle déchiré est la première cause de piqûres au visage.",
        ],
        faqs: [
          { q: "Le voile va-t-il sur mon ancienne combinaison ?", a: "Nos voiles escrimeurs vont sur nos combinaisons et vareuses. Pour une autre marque, vérifiez la longueur du zip." },
          { q: "Quel délai pour {place} ?", a: "{days} jours ouvrés, livraison offerte dès {free}." },
        ],
      },
    },
  },
];

export function geoKeywordBySegment(lang: Lang, segment: string): GeoKeyword | undefined {
  return GEO_KEYWORDS.find((k) => k.segment[lang] === segment);
}

export function geoKeyword(id: string): GeoKeyword {
  const k = GEO_KEYWORDS.find((x) => x.id === id);
  if (!k) throw new Error(`Unknown geo keyword ${id}`);
  return k;
}

/**
 * Index switch for location pages. "all" indexes every town (the owner's
 * choice on 2026-12-08). Set mode to "min-population" to keep only towns at
 * or above minPopulation in search and in the sitemaps, if Search Console
 * shows thin-content problems.
 */
export const GEO_INDEX: { mode: "all" | "min-population"; minPopulation: number } = {
  mode: "all",
  minPopulation: 10000,
};
