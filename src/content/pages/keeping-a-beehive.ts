import type { PageDef } from "../types";

export const keepingABeehive: PageDef = {
  id: "keeping-a-beehive",
  kind: "guide",
  updated: "2026-12-07",
  copy: {
    en: {
      slug: ["guides", "how-to-keep-a-beehive"],
      title: "How to Keep a Beehive: A Beginner's Guide",
      description:
        "How to keep a beehive: the steps to start, a season-by-season beekeeping calendar, keeping bees healthy, and answers to common beginner questions.",
      h1: "How to Keep a Beehive",
      answer:
        "Keeping a beehive means giving a colony a safe home, inspecting it regularly in spring and summer, controlling pests such as varroa mites, and making sure the bees have enough food for winter. Most beginners start with one or two hives after a course with a local beekeeping association.",
      sections: [
        {
          heading: "Steps to start keeping bees",
          ordered: true,
          list: [
            "Learn first: take a beginners' course and find an experienced mentor.",
            "Check local rules: some countries and states require you to register your hives.",
            "Choose a site: sheltered and level, with morning sun and water nearby, facing away from busy paths.",
            "Get your equipment: protective clothing, a hive, a smoker and a hive tool.",
            "Get your bees: a nucleus colony on frames that fit your hive.",
            "Inspect and keep records: check the colony every 7 to 10 days in spring and summer.",
          ],
        },
        {
          heading: "A beekeeping year",
          table: {
            head: ["Season", "Main tasks"],
            rows: [
              ["Spring", "First inspections, check the queen is laying, add space as the colony grows"],
              ["Summer", "Swarm control, add honey boxes, harvest capped honey"],
              ["Late summer", "Harvest, treat for varroa, feed if stores are low"],
              ["Winter", "Leave the bees closed up, check hive weight, protect from wind and pests"],
            ],
          },
        },
        {
          heading: "Keeping bees healthy",
          paragraphs: [
            "Varroa mites are the biggest threat to honey bee colonies. Monitor mite levels through the year and treat when needed with approved products.",
            "Learn the signs of brood diseases such as American and European foulbrood. In many countries they must be reported to the bee inspector.",
          ],
          links: [
            { label: "Honey Bee Health Coalition: varroa and colony health guides", href: "https://honeybeehealthcoalition.org/" },
            { label: "National Bee Unit (BeeBase): UK bee health and apiary registration", href: "https://www.nationalbeeunit.com/" },
          ],
        },
      ],
      faqs: [
        {
          q: "How much time does a beehive take?",
          a: "In spring and summer, plan on about 30 to 60 minutes per hive for each inspection, every 7 to 10 days. In winter there is little to do beyond checking the hive from outside.",
        },
        {
          q: "Can I keep a beehive at home?",
          a: "Yes, many beekeepers keep hives at home. Place the hive so the flight path does not cross paths or seating, add a fence or hedge to lift bees above head height, and check any local rules on keeping bees.",
        },
        {
          q: "How long until I get honey?",
          a: "A new colony often needs its first year to build up, so many beekeepers take little or no honey in year one. From the second year, a healthy colony can produce surplus honey to harvest in summer.",
        },
      ],
      keywords: ["keeping a beehive", "beehive keeping", "how to start beekeeping", "beekeeping for beginners"],
    },
    de: {
      slug: ["ratgeber", "bienen-halten"],
      title: "Bienen halten: Anleitung für Einsteiger",
      description:
        "Bienen halten als Einsteiger: die ersten Schritte, das Bienenjahr im Überblick, Bienengesundheit und Antworten auf die häufigsten Anfängerfragen.",
      h1: "Bienen halten: So starten Sie mit der Imkerei",
      answer:
        "Bienen halten heißt, einem Volk ein sicheres Zuhause zu geben, es im Frühjahr und Sommer regelmäßig durchzusehen, die Varroamilbe zu bekämpfen und für ausreichend Wintervorräte zu sorgen. Die meisten Einsteiger beginnen nach einem Kurs beim Imkerverein mit ein oder zwei Völkern.",
      sections: [
        {
          heading: "Die ersten Schritte",
          ordered: true,
          list: [
            "Zuerst lernen: einen Einsteigerkurs besuchen und einen Imkerpaten finden.",
            "Bienenhaltung anmelden: in Deutschland beim zuständigen Veterinäramt.",
            "Standort wählen: windgeschützt und eben, mit Morgensonne und Wasser in der Nähe, Flugloch weg von Wegen.",
            "Ausrüstung besorgen: Schutzkleidung, Beute, Smoker und Stockmeißel.",
            "Bienen besorgen: einen Ableger auf Rähmchen, die zu Ihrer Beute passen.",
            "Durchsehen und notieren: im Frühjahr und Sommer alle 7 bis 10 Tage.",
          ],
        },
        {
          heading: "Das Bienenjahr",
          table: {
            head: ["Zeit", "Wichtigste Arbeiten"],
            rows: [
              ["Frühjahr", "Erste Durchsicht, Weiselrichtigkeit prüfen, Platz geben"],
              ["Sommer", "Schwarmkontrolle, Honigräume aufsetzen, verdeckelten Honig ernten"],
              ["Spätsommer", "Ernte, Varroabehandlung, Auffüttern"],
              ["Winter", "Volk in Ruhe lassen, Gewicht prüfen, vor Wind und Schädlingen schützen"],
            ],
          },
        },
        {
          heading: "Gesunde Bienen",
          paragraphs: [
            "Die Varroamilbe ist die größte Gefahr für Honigbienenvölker. Kontrollieren Sie den Befall regelmäßig und behandeln Sie mit zugelassenen Mitteln.",
            "Lernen Sie die Anzeichen von Brutkrankheiten wie der Amerikanischen Faulbrut kennen. Sie ist in Deutschland anzeigepflichtig.",
          ],
        },
      ],
      faqs: [
        {
          q: "Wie viel Zeit braucht ein Bienenvolk?",
          a: "Im Frühjahr und Sommer rechnen Sie mit etwa 30 bis 60 Minuten pro Volk und Durchsicht, alle 7 bis 10 Tage. Im Winter gibt es kaum etwas zu tun.",
        },
        {
          q: "Darf ich Bienen im Garten halten?",
          a: "In der Regel ja. Stellen Sie die Beute so auf, dass die Flugbahn nicht über Wege oder Sitzplätze führt, melden Sie die Völker beim Veterinäramt an und klären Sie in Mietgärten oder Kleingärten die Regeln vorab.",
        },
        {
          q: "Wann kann ich den ersten Honig ernten?",
          a: "Ein neues Volk braucht oft das erste Jahr zum Aufbau, daher ernten viele Imker im ersten Jahr wenig oder keinen Honig. Ab dem zweiten Jahr liefert ein gesundes Volk meist Überschuss.",
        },
      ],
      keywords: ["bienen halten", "imkern anfangen", "imkern für anfänger"],
    },
    fr: {
      slug: ["guides", "debuter-en-apiculture"],
      title: "Débuter en apiculture : installer et entretenir une ruche",
      description:
        "Débuter en apiculture : les étapes pour installer une ruche, le calendrier de l'apiculteur, la santé des abeilles et les réponses aux questions des débutants.",
      h1: "Débuter en apiculture : installer et entretenir une ruche",
      answer:
        "Tenir une ruche, c'est offrir un abri sûr à une colonie, la visiter régulièrement au printemps et en été, lutter contre le varroa et veiller à ce que les abeilles aient assez de réserves pour l'hiver. La plupart des débutants commencent avec une ou deux ruches après une formation en rucher-école.",
      sections: [
        {
          heading: "Les étapes pour débuter",
          ordered: true,
          list: [
            "Se former : suivre une formation en rucher-école et trouver un parrain.",
            "Déclarer ses ruches : chaque année, dès la première colonie.",
            "Choisir l'emplacement : abrité et plat, ensoleillé le matin, près d'un point d'eau, en respectant les distances fixées par arrêté préfectoral.",
            "S'équiper : tenue de protection, ruche, enfumoir et lève-cadre.",
            "Acquérir les abeilles : un essaim sur cadres compatibles avec votre ruche.",
            "Visiter et noter : tous les 7 à 10 jours au printemps et en été.",
          ],
        },
        {
          heading: "L'année de l'apiculteur",
          table: {
            head: ["Saison", "Principales tâches"],
            rows: [
              ["Printemps", "Premières visites, vérifier la ponte de la reine, agrandir la ruche"],
              ["Été", "Prévenir l'essaimage, poser les hausses, récolter le miel operculé"],
              ["Fin d'été", "Récolte, traitement contre le varroa, nourrissement si besoin"],
              ["Hiver", "Laisser la colonie au calme, soupeser la ruche, la protéger du vent"],
            ],
          },
        },
        {
          heading: "Des abeilles en bonne santé",
          paragraphs: [
            "Le varroa est la principale menace pour les colonies d'abeilles. Surveillez l'infestation tout au long de l'année et traitez avec des produits autorisés.",
            "Apprenez à reconnaître les maladies du couvain comme la loque américaine, qui doit être déclarée aux services vétérinaires.",
          ],
        },
      ],
      faqs: [
        {
          q: "Combien de temps demande une ruche ?",
          a: "Au printemps et en été, comptez 30 à 60 minutes par ruche et par visite, tous les 7 à 10 jours. En hiver, il y a très peu à faire.",
        },
        {
          q: "Peut-on installer une ruche dans son jardin ?",
          a: "Oui, à condition de respecter les distances par rapport aux voisins et aux voies publiques fixées par arrêté préfectoral. Renseignez-vous en mairie et orientez le trou de vol à l'écart des passages.",
        },
        {
          q: "Quand peut-on récolter le premier miel ?",
          a: "Une nouvelle colonie consacre souvent sa première année à se développer : la récolte est alors faible ou nulle. Dès la deuxième année, une colonie en bonne santé produit généralement un surplus.",
        },
      ],
      keywords: ["débuter en apiculture", "installer une ruche", "comment s'occuper d'une ruche"],
    },
  },
};
