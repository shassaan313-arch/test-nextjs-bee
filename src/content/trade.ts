import type { Lang } from "@/lib/markets";

/** Copy for the trade landing page: /{market}/trade/ */
export interface TradeCopy {
  title: string;
  description: string;
  h1: string;
  lead: string;
  whoTitle: string;
  who: { title: string; text: string }[];
  howTitle: string;
  steps: { title: string; text: string }[];
  termsTitle: string;
  terms: string[];
  faqs: { q: string; a: string }[];
  apply: string;
  quote: string;
}

export const TRADE_COPY: Record<Lang, TradeCopy> = {
  en: {
    title: "Trade Accounts for Beekeeping Clubs, Shops and Associations",
    description:
      "Trade prices, quantity pricing, quotes for mixed orders and invoice terms on beekeeping suits, gloves, hives and kits. Apply online; accounts are checked by hand.",
    h1: "Trade accounts",
    lead: "Buying for a beekeeping association, a training apiary, a shop or a commercial operation? A trade account shows trade prices on every product, lowers the unit price as quantities rise, and lets approved accounts pay on invoice.",
    whoTitle: "Who trade accounts are for",
    who: [
      { title: "Associations and clubs", text: "Suits, veils and gloves for members and beginners' courses, ordered in one go." },
      { title: "Training apiaries and schools", text: "Hard-wearing kit in a spread of sizes, including junior suits, for groups that change every season." },
      { title: "Shops and resellers", text: "Stock at trade prices, with quantity pricing that counts every size of a product together." },
      { title: "Commercial beekeepers", text: "Repeat orders for teams, and made-to-measure suits for staff who do not fit standard sizes." },
    ],
    howTitle: "How it works",
    steps: [
      { title: "Apply", text: "Tell us your organisation, address and, if you have one, your VAT or tax number. We check every application by hand." },
      { title: "Order at trade prices", text: "Once approved, product pages show your trade price and quantity tiers, and the bag works them out for you." },
      { title: "Quote for anything larger", text: "For mixed orders, custom quantities or made-to-measure batches, request a quote. We price it, you accept it online, and it becomes an order." },
      { title: "Pay on invoice", text: "Accounts with agreed terms can check out on invoice and reference their own purchase order number." },
    ],
    termsTitle: "Good to know",
    terms: [
      "Trade prices are shown excluding VAT; VAT is added at checkout where it applies.",
      "Quantity pricing counts all sizes of the same product in one order.",
      "Made-to-measure suits are made in 10–15 working days and are priced per suit.",
      "Invoice terms are agreed per account after approval.",
    ],
    faqs: [
      { q: "Do I need a VAT or tax number?", a: "It helps us approve you quickly. Clubs and associations without one can still apply; leave the field blank." },
      { q: "Is there a minimum order?", a: "No. Trade prices apply from the first item; quantity tiers lower the price further as you buy more." },
      { q: "Can I order before my account is approved?", a: "Yes, at retail prices. You can also request a quote at any time, signed in or not." },
    ],
    apply: "Apply for a trade account",
    quote: "Request a quote",
  },
  de: {
    title: "Händlerkonto für Imkervereine, Fachhandel und Imkereien",
    description:
      "Händlerpreise, Staffelpreise, Angebote für gemischte Bestellungen und Zahlung auf Rechnung für Imkeranzüge, Handschuhe, Beuten und Startersets. Online beantragen, persönlich geprüft.",
    h1: "Händlerkonto",
    lead: "Sie kaufen für einen Imkerverein, einen Lehrbienenstand, ein Fachgeschäft oder eine Berufsimkerei? Mit einem Händlerkonto sehen Sie bei jedem Produkt Ihren Händlerpreis, der Stückpreis sinkt mit der Menge, und freigegebene Konten zahlen auf Rechnung.",
    whoTitle: "Für wen das Händlerkonto gedacht ist",
    who: [
      { title: "Imkervereine", text: "Anzüge, Schleier und Handschuhe für Mitglieder und Anfängerkurse in einer Bestellung." },
      { title: "Lehrbienenstände und Schulen", text: "Strapazierfähige Ausrüstung in vielen Größen, auch Kinderanzüge, für Gruppen, die jede Saison wechseln." },
      { title: "Fachhandel", text: "Ware zu Händlerpreisen; die Staffel zählt alle Größen eines Produkts zusammen." },
      { title: "Berufsimkereien", text: "Nachbestellungen für Ihr Team und Maßanzüge für Mitarbeitende, denen Standardgrößen nicht passen." },
    ],
    howTitle: "So funktioniert es",
    steps: [
      { title: "Beantragen", text: "Nennen Sie uns Organisation, Anschrift und, falls vorhanden, Ihre USt-IdNr. Jeder Antrag wird persönlich geprüft." },
      { title: "Zu Händlerpreisen bestellen", text: "Nach der Freigabe zeigen die Produktseiten Ihren Händlerpreis und die Staffel; der Warenkorb rechnet automatisch." },
      { title: "Angebot für größere Mengen", text: "Für gemischte Bestellungen, besondere Mengen oder Maßanfertigungen fragen Sie ein Angebot an. Sie nehmen es online an, und es wird zur Bestellung." },
      { title: "Auf Rechnung zahlen", text: "Konten mit vereinbartem Zahlungsziel bestellen auf Rechnung und geben ihre eigene Bestellnummer an." },
    ],
    termsTitle: "Gut zu wissen",
    terms: [
      "Händlerpreise verstehen sich zzgl. MwSt.; die MwSt. wird an der Kasse hinzugerechnet, wo sie anfällt.",
      "Die Staffel zählt alle Größen desselben Produkts in einer Bestellung.",
      "Maßanzüge fertigen wir in 10–15 Werktagen, Preis pro Anzug.",
      "Das Zahlungsziel wird nach der Freigabe pro Konto vereinbart.",
    ],
    faqs: [
      { q: "Brauche ich eine USt-IdNr.?", a: "Sie beschleunigt die Freigabe. Vereine ohne USt-IdNr. können trotzdem einen Antrag stellen; lassen Sie das Feld einfach leer." },
      { q: "Gibt es einen Mindestbestellwert?", a: "Nein. Händlerpreise gelten ab dem ersten Artikel; die Staffel senkt den Preis bei größeren Mengen weiter." },
      { q: "Kann ich vor der Freigabe bestellen?", a: "Ja, zu Endkundenpreisen. Ein Angebot können Sie jederzeit anfragen, auch ohne Anmeldung." },
    ],
    apply: "Händlerkonto beantragen",
    quote: "Angebot anfragen",
  },
  fr: {
    title: "Compte professionnel pour syndicats apicoles, magasins et apiculteurs",
    description:
      "Prix professionnels, prix dégressifs, devis pour commandes mixtes et paiement sur facture pour combinaisons, gants, ruches et kits. Demande en ligne, vérifiée à la main.",
    h1: "Compte professionnel",
    lead: "Vous achetez pour un syndicat apicole, un rucher-école, un magasin ou une exploitation ? Le compte professionnel affiche votre prix sur chaque produit, baisse le prix unitaire avec la quantité et permet aux comptes validés de payer sur facture.",
    whoTitle: "À qui s'adresse le compte professionnel",
    who: [
      { title: "Syndicats et associations", text: "Combinaisons, voiles et gants pour les adhérents et les formations débutants, en une seule commande." },
      { title: "Ruchers-écoles et établissements", text: "Équipement résistant dans toutes les tailles, combinaisons enfant comprises, pour des groupes qui changent chaque saison." },
      { title: "Magasins et revendeurs", text: "Du stock au prix professionnel ; les paliers comptent toutes les tailles d'un même produit." },
      { title: "Apiculteurs professionnels", text: "Réassorts pour vos équipes et combinaisons sur mesure pour ceux que les tailles standard ne vont pas." },
    ],
    howTitle: "Comment ça marche",
    steps: [
      { title: "Faire la demande", text: "Indiquez votre structure, votre adresse et, si vous en avez un, votre numéro de TVA. Chaque demande est vérifiée à la main." },
      { title: "Commander au prix pro", text: "Une fois validé, les fiches produit affichent votre prix et vos paliers ; le panier fait le calcul." },
      { title: "Devis pour les grosses commandes", text: "Pour une commande mixte, des quantités particulières ou du sur-mesure, demandez un devis. Vous l'acceptez en ligne et il devient une commande." },
      { title: "Payer sur facture", text: "Les comptes avec conditions de paiement commandent sur facture et indiquent leur propre numéro de bon de commande." },
    ],
    termsTitle: "Bon à savoir",
    terms: [
      "Les prix professionnels s'entendent HT ; la TVA est ajoutée à la commande lorsqu'elle s'applique.",
      "Les paliers de quantité comptent toutes les tailles d'un même produit dans la commande.",
      "Les combinaisons sur mesure sont fabriquées en 10 à 15 jours ouvrés, prix à l'unité.",
      "Les conditions de paiement sont convenues pour chaque compte après validation.",
    ],
    faqs: [
      { q: "Faut-il un numéro de TVA ?", a: "Il accélère la validation. Les associations sans numéro peuvent quand même faire une demande ; laissez simplement le champ vide." },
      { q: "Y a-t-il un minimum de commande ?", a: "Non. Le prix professionnel s'applique dès le premier article ; les paliers le baissent encore avec la quantité." },
      { q: "Puis-je commander avant la validation ?", a: "Oui, au prix public. Vous pouvez aussi demander un devis à tout moment, connecté ou non." },
    ],
    apply: "Ouvrir un compte professionnel",
    quote: "Demander un devis",
  },
};
