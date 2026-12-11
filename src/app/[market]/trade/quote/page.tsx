import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { AccountShell } from "@/components/account-shell";
import { QuoteForm } from "@/components/quote-form";
import { getLiveCatalogue } from "@/lib/catalogue";
import { shopText } from "@/lib/i18n-shop";
import { isMarket, MARKETS } from "@/lib/markets";
import { companyFor, getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Request a quote", robots: { index: false, follow: true } };
export const instant = false;

const OTHER = { en: "Something else (describe below)", de: "Etwas anderes (unten beschreiben)", fr: "Autre (à préciser ci-dessous)" };

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const { product } = await searchParams;
  const user = await getSessionUser();
  const trade = user ? await companyFor(user.id, "trade") : null;
  const catalogue = await getLiveCatalogue();
  const initial = catalogue.find((p) => p.id === product)?.dbId;

  return (
    <AccountShell title={s.quoteTitle} text={s.quoteLead} wide>
      <QuoteForm
        market={market}
        signedIn={!!user}
        initialProduct={initial}
        defaults={{ name: user?.name, email: user?.email, organisation: trade?.name }}
        products={catalogue.map((p) => ({ id: p.dbId, name: p.name[m.lang] }))}
        t={{
          fullName: s.fullName,
          email: s.email,
          organisation: s.organisation,
          quoteMessage: s.quoteMessage,
          quoteMessageHint: s.quoteMessageHint,
          quoteLines: s.quoteLines,
          quoteItem: s.quoteItem,
          quoteQty: s.quoteQty,
          addLine: s.addLine,
          sendQuote: s.sendQuote,
          quoteSent: s.quoteSent,
          quotesTitle: s.quotesTitle,
          invalid: s.errors.invalid,
          generic: s.errors.generic,
          other: OTHER[m.lang],
        }}
      />
    </AccountShell>
  );
}
