import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList, SectionHead } from "@/components/sections";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { TRADE_COPY } from "@/content/trade";
import { ui } from "@/lib/i18n";
import { isMarket, MARKETS } from "@/lib/markets";
import { pathFor, tradeAlternates, tradePath } from "@/lib/routes";
import { buildMetadata, faqLd } from "@/lib/seo";

type Props = { params: Promise<{ market: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { market } = await params;
  if (!isMarket(market)) return {};
  const copy = TRADE_COPY[MARKETS[market].lang];
  return buildMetadata({ market, path: tradePath(market), title: copy.title, description: copy.description, alternates: tradeAlternates() });
}

export default async function TradePage({ params }: Props) {
  const { market } = await params;
  if (!isMarket(market)) notFound();
  const lang = MARKETS[market].lang;
  const copy = TRADE_COPY[lang];
  const crumbs = [
    { name: ui(lang).home, path: pathFor(market) },
    { name: copy.h1, path: tradePath(market) },
  ];

  return (
    <>
      <PageHero crumbs={crumbs} title={copy.h1} photo="apiary-row" lang={lang}>
        <p className="lead">{copy.lead}</p>
        <div className="geo-trade-links trade-hero-links">
          <Link href={`/${market}/trade/apply/`} className="button button-dark">
            {copy.apply}
          </Link>
          <Link href={`/${market}/trade/quote/`} className="button button-outline">
            {copy.quote}
          </Link>
        </div>
      </PageHero>

      <section className="container section-tight">
        <SectionHead title={copy.whoTitle} />
        <ul className="trade-who">
          {copy.who.map((w) => (
            <li key={w.title}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section-band band-cream">
        <div className="container">
          <SectionHead title={copy.howTitle} />
          <ol className="trade-steps">
            {copy.steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container section-tight">
        <div className="geo-advice">
          <h2>{copy.termsTitle}</h2>
          <ul>
            {copy.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container section-tight">
        <FaqList faqs={copy.faqs} />
      </section>

      <section className="container section-tight">
        <div className="geo-trade">
          <p>{copy.lead.split(/(?<=\?)\s/)[0]}</p>
          <div className="geo-trade-links">
            <Link href={`/${market}/trade/apply/`} className="button button-honey">
              {copy.apply}
            </Link>
            <Link href={`/${market}/trade/quote/`} className="button button-outline">
              {copy.quote}
            </Link>
          </div>
        </div>
      </section>
      <JsonLd data={faqLd(copy.faqs)} />
    </>
  );
}
