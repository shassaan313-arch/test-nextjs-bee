import type { PageDef } from "../types";

export const beehiveTypes: PageDef = {
  id: "beehive-types",
  kind: "guide",
  updated: "2026-12-07",
  overrides: {
    "en-gb": {
      title: "Beehive Types UK: National, Langstroth, Warré and Top Bar",
    },
  },
  copy: {
    en: {
      slug: ["guides", "beehive-types"],
      title: "Beehive Types Compared: Langstroth, National, Warré, Top Bar",
      description:
        "Compare the main beehive types: Langstroth, British National, Dadant, Warré, top bar and Flow hives, with a table of designs and which suits beginners.",
      h1: "Beehive Types: Which Hive Is Best for You?",
      answer:
        "The main beehive types are the Langstroth, the most widely used hive in the world and the standard in the US; the British National, the most common hive in the UK; the Dadant, popular across Europe; and the Warré and top bar hives preferred by natural beekeepers. Beginners do best with the type local beekeepers use.",
      sections: [
        {
          heading: "Beehive types compared",
          table: {
            head: ["Hive", "Design", "Most common in", "Good for"],
            rows: [
              ["Langstroth", "Stacked boxes with removable hanging frames", "US, Canada, Australia, much of the world", "Beginners and commercial beekeepers"],
              ["British National", "Square boxes with smaller frames and long lugs", "UK", "UK beginners: parts are easy to find"],
              ["Dadant", "Large brood frames in stacked boxes", "France and much of Europe", "Strong colonies, fewer brood boxes"],
              ["Warré", "Small boxes with top bars, added underneath", "Natural beekeepers in Europe", "Low-intervention beekeeping"],
              ["Top bar", "Long horizontal box with bars instead of frames", "Worldwide, natural beekeepers", "Working at waist height with no heavy lifting"],
              ["Flow hive", "Langstroth-compatible box with split-cell frames", "Worldwide", "Harvesting honey from a tap"],
            ],
          },
        },
        {
          heading: "Which beehive type is best for beginners?",
          paragraphs: [
            "Choose the hive that most beekeepers near you use. Local mentors and suppliers will have matching frames and spare parts, and you can buy nucleus colonies on compatible frames. In the US that usually means a Langstroth; in the UK and Ireland, a National.",
            "Frame sizes differ between hive types, so decide once and use the same type for all your colonies.",
          ],
        },
        {
          heading: "The Langstroth beehive in detail",
          paragraphs: [
            "Designed by Lorenzo Langstroth in the 1850s, the Langstroth hive is built around the bee space: a gap of about 6 to 9 mm (1/4 to 3/8 inch) that bees leave open instead of filling with comb or propolis. This lets every frame be lifted out for inspection.",
            "Langstroth boxes come in deep, medium and shallow depths and in 8-frame and 10-frame widths. Deep boxes usually hold the brood; shallower boxes are lighter to lift when full of honey.",
          ],
        },
      ],
      faqs: [
        {
          q: "What is the most common type of beehive?",
          a: "The Langstroth is the most common beehive in the world and the standard in the US. In the UK the British National is the most widely used, and in much of Europe the Dadant is common.",
        },
        {
          q: "Are top bar hives good for beginners?",
          a: "They can be. Top bar hives are low-cost, need no heavy lifting and suit low-intervention beekeeping, but their comb is more fragile and fewer local mentors use them, which makes learning harder.",
        },
        {
          q: "Can I mix frames from different hive types?",
          a: "No. Frame sizes differ between hive types, so frames from a National will not fit a Langstroth, and the reverse. Pick one hive type and use it for all your colonies.",
        },
      ],
      keywords: ["beehive types", "beehive types uk", "langstroth beehive"],
    },
    de: {
      slug: ["ratgeber", "beutensysteme"],
      title: "Beutensysteme im Vergleich: Zander, DNM, Dadant, Langstroth",
      description:
        "Beutensysteme im Vergleich: Zander, Deutsch Normalmaß, Dadant, Langstroth, Warré und Oberträgerbeute, mit Tabelle und Empfehlung für Einsteiger.",
      h1: "Beutensysteme: Welche Bienenbeute passt zu Ihnen?",
      answer:
        "Die wichtigsten Beutensysteme in Deutschland sind Zander, Deutsch Normalmaß (DNM) und Dadant; weltweit am weitesten verbreitet ist die Langstroth-Beute. Für naturnahe Imkerei gibt es Warré- und Oberträgerbeuten. Einsteiger wählen am besten das System, das die Imker in ihrer Region nutzen.",
      sections: [
        {
          heading: "Beutensysteme im Vergleich",
          table: {
            head: ["Beute", "Aufbau", "Verbreitung", "Geeignet für"],
            rows: [
              ["Zander", "Magazinbeute mit Zander-Rähmchen", "Ganz Deutschland, besonders im Süden", "Einsteiger, gute Teileverfügbarkeit"],
              ["Deutsch Normalmaß (DNM)", "Magazinbeute mit DNM-Rähmchen", "Traditionell im Norden", "Einsteiger"],
              ["Dadant", "Große Brutwaben, Magazinbauweise", "Frankreich, zunehmend Deutschland", "Starke Völker, einräumiges Brutnest"],
              ["Langstroth", "Weltweiter Standard mit hängenden Rähmchen", "USA und weltweit", "International erhältliche Teile"],
              ["Warré", "Kleine Zargen mit Oberträgern, Erweiterung von unten", "Naturnahe Imker", "Imkern mit wenig Eingriffen"],
              ["Oberträgerbeute (Top Bar)", "Liegende Beute mit Oberträgern statt Rähmchen", "Weltweit, naturnahe Imker", "Arbeiten auf Hüfthöhe ohne schweres Heben"],
            ],
          },
        },
        {
          heading: "Welche Beute für Anfänger?",
          paragraphs: [
            "Wählen Sie das Beutensystem, das die meisten Imker in Ihrer Nähe verwenden. Ihr Imkerverein und Ihre Paten haben dann passende Rähmchen und Ableger. In Deutschland sind das meist Zander oder DNM, zunehmend auch Dadant.",
            "Die Rähmchenmaße der Systeme unterscheiden sich. Entscheiden Sie sich deshalb einmal und bleiben Sie bei allen Völkern beim selben System.",
          ],
        },
        {
          heading: "Die Langstroth-Beute",
          paragraphs: [
            "Die Langstroth-Beute geht auf Lorenzo Langstroth zurück, der in den 1850er-Jahren den Bienenabstand beschrieb: einen Spalt von etwa 6 bis 9 mm, den Bienen weder verbauen noch verkitten. So lässt sich jedes Rähmchen zur Durchsicht entnehmen. Auf diesem Prinzip beruhen auch Zander, DNM und Dadant.",
          ],
        },
      ],
      faqs: [
        {
          q: "Welches Beutensystem ist in Deutschland am häufigsten?",
          a: "In Deutschland sind Zander und Deutsch Normalmaß am weitesten verbreitet, Dadant gewinnt an Bedeutung. Weltweit ist die Langstroth-Beute das häufigste System.",
        },
        {
          q: "Ist eine Oberträgerbeute für Anfänger geeignet?",
          a: "Bedingt. Oberträgerbeuten sind günstig und rückenschonend, aber die Waben sind empfindlicher, und nur wenige Imkerpaten arbeiten damit. Das erschwert den Einstieg.",
        },
        {
          q: "Kann ich Rähmchen verschiedener Systeme mischen?",
          a: "Nein. Die Rähmchenmaße unterscheiden sich, Zander-Rähmchen passen zum Beispiel nicht in eine DNM-Beute. Bleiben Sie bei einem System.",
        },
      ],
      keywords: ["beutensysteme", "bienenbeute arten", "zander beute", "dadant beute"],
    },
    fr: {
      slug: ["guides", "types-de-ruches"],
      title: "Les types de ruches : Dadant, Langstroth, Warré, kenyane",
      description:
        "Comparez les types de ruches : Dadant, Langstroth, Warré, ruche kenyane et Flow, avec un tableau des caractéristiques et nos conseils pour débuter.",
      h1: "Quel type de ruche choisir ?",
      answer:
        "Les principaux types de ruches sont la Dadant, la plus répandue en France ; la Langstroth, la plus utilisée dans le monde ; la Warré et la ruche kenyane, appréciées en apiculture naturelle. Pour débuter, choisissez le modèle qu'utilisent les apiculteurs de votre région : vous trouverez plus facilement cadres et essaims compatibles.",
      sections: [
        {
          heading: "Les types de ruches comparés",
          table: {
            head: ["Ruche", "Conception", "Répandue en", "Idéale pour"],
            rows: [
              ["Dadant", "Grands cadres de corps, hausses empilées", "France et une grande partie de l'Europe", "Débutants et colonies populeuses"],
              ["Langstroth", "Éléments identiques empilés, cadres suspendus", "Monde entier, Amérique du Nord", "Apiculture professionnelle et transhumance"],
              ["Warré", "Petites caisses à barrettes, agrandie par le bas", "Apiculture naturelle", "Une apiculture peu interventionniste"],
              ["Ruche kenyane", "Caisse horizontale à barrettes, sans cadres", "Monde entier", "Travailler à hauteur de taille, sans charges lourdes"],
              ["Ruche Flow", "Hausse compatible Langstroth à cadres alvéolés", "Monde entier", "Récolter le miel au robinet"],
            ],
          },
        },
        {
          heading: "Quelle ruche pour débuter ?",
          paragraphs: [
            "Choisissez la ruche qu'utilisent la plupart des apiculteurs autour de vous. Votre rucher-école et vos fournisseurs auront des cadres et des essaims compatibles. En France, c'est le plus souvent la Dadant 10 cadres.",
            "Les dimensions des cadres varient d'un modèle à l'autre : décidez une fois et gardez le même modèle pour toutes vos colonies.",
          ],
        },
        {
          heading: "Le principe de l'espace abeille",
          paragraphs: [
            "Toutes les ruches à cadres mobiles reposent sur l'espace abeille décrit par Lorenzo Langstroth dans les années 1850 : un espace d'environ 6 à 9 mm que les abeilles laissent libre, sans le combler de cire ni de propolis. Chaque cadre peut ainsi être sorti pour la visite.",
          ],
        },
      ],
      faqs: [
        {
          q: "Quelle est la ruche la plus utilisée en France ?",
          a: "La Dadant est la ruche la plus répandue en France. Dans le monde, c'est la Langstroth qui domine.",
        },
        {
          q: "La ruche kenyane convient-elle aux débutants ?",
          a: "En partie. Elle est économique et évite de soulever des charges, mais ses rayons sont plus fragiles et peu de formateurs l'utilisent, ce qui complique l'apprentissage.",
        },
        {
          q: "Peut-on mélanger les cadres de ruches différentes ?",
          a: "Non. Les dimensions des cadres diffèrent : un cadre Langstroth n'entre pas dans une Dadant, et inversement. Gardez un seul modèle.",
        },
      ],
      keywords: ["types de ruches", "ruche dadant", "ruche langstroth", "quelle ruche choisir"],
    },
  },
};
