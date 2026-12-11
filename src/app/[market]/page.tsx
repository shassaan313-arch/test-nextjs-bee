import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { hexPath, IconArrowRight, IconCheck } from "@/components/icons";
import { Newsletter } from "@/components/newsletter";
import { Photo } from "@/components/photo";
import { ProductCard } from "@/components/product-card";
import { CategoryTiles, FaqList, SectionHead, UspStrip } from "@/components/sections";
import { getPage } from "@/content/pages";
import type { PhotoName } from "@/content/photos";
import { catalogueFor } from "@/lib/catalogue";
import type { PageId } from "@/content/types";
import { fillCountry, ui } from "@/lib/i18n";
import { isMarket, MARKETS } from "@/lib/markets";
import { homeAlternates, pageCopy, pagePath, pathFor } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ market: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { market } = await params;
  if (!isMarket(market)) return {};
  const t = ui(MARKETS[market].lang);
  return buildMetadata({
    market,
    path: pathFor(market),
    // The layout's title template does not apply to its own page, so add the brand here.
    title: `${t.homeTitle} | ${SITE_NAME}`,
    absoluteTitle: true,
    description: fillCountry(t.homeDescription, MARKETS[market].inCountry),
    alternates: homeAlternates(),
  });
}

const GUIDE_CARDS: { id: PageId; photo: PhotoName; hash?: string }[] = [
  { id: "bee-suits", photo: "veil-close", hash: "#buying-guide" },
  { id: "beehive-types", photo: "colour-hives" },
  { id: "keeping-a-beehive", photo: "frame-held" },
];

/** Reads the market from root params, which every link in a market shares. */
export default async function MarketHome() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const m = MARKETS[market];
  const t = ui(m.lang);
  const suits = getPage("bee-suits");
  const suitsCopy = pageCopy(suits, market);
  const suitsPath = pagePath(suits, market);
  const kits = getPage("starter-kits");
  const kitsCopy = pageCopy(kits, market);
  const kitsPath = pagePath(kits, market);
  const featured = (await catalogueFor("bee-suits")).slice(0, 4);
  const comparison = suitsCopy.sections.find((s) => s.table)?.table;

  return (
    <>
      <section className="hero">
        <Photo name="hero" lang={m.lang} sizes="100vw" priority className="hero-photo" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">{t.hero.eyebrow}</p>
            <h1>{t.hero.title}</h1>
            <p className="hero-text">{fillCountry(t.hero.text, m.inCountry)}</p>
            <div className="hero-actions">
              <Link href={suitsPath} className="button button-honey button-lg">
                {t.hero.primary} <IconArrowRight size={18} />
              </Link>
              <Link href={kitsPath} className="button button-glass button-lg">
                {t.hero.secondary}
              </Link>
            </div>
            <ul className="hero-chips">
              {t.hero.chips.map((chip) => (
                <li key={chip}>
                  <IconCheck size={16} />
                  {chip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <UspStrip market={market} />

      <section className="section container">
        <SectionHead title={t.categoriesTitle} text={t.categoriesText} />
        <CategoryTiles market={market} />
      </section>

      <section className="section section-flush-top container">
        <SectionHead
          title={t.featuredTitle}
          text={t.featuredText}
          link={{ href: suitsPath, label: t.viewAll }}
        />
        <ul className="product-grid">
          {featured.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} market={market} />
            </li>
          ))}
        </ul>
      </section>

      {comparison && (
        <section className="section-band band-cream">
          <div className="container compare">
            <div className="compare-photo">
              <Photo name="field-frame" lang={m.lang} sizes="(max-width: 980px) 100vw, 560px" />
            </div>
            <div className="compare-copy">
              <p className="eyebrow">{t.compare.eyebrow}</p>
              <h2>{t.compare.title}</h2>
              <p className="section-text">{t.compare.text}</p>
              <div className="compare-table">
                <div className="compare-row compare-headrow">
                  {comparison.head.map((h, i) => (
                    <span key={h} className={i === 0 ? "visually-hidden" : undefined}>
                      {h}
                    </span>
                  ))}
                </div>
                {comparison.rows.map((row) => (
                  <div key={row[0]} className="compare-row">
                    {row.map((cell, i) => (i === 0 ? <strong key={i}>{cell}</strong> : <span key={i}>{cell}</span>))}
                  </div>
                ))}
              </div>
              <Link href={`${suitsPath}#buying-guide`} className="button button-dark">
                {t.compare.cta} <IconArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section container">
        <div className="steps-layout">
          <div className="steps-photo">
            <Photo name="white-suit-gloves" lang={m.lang} sizes="(max-width: 980px) 100vw, 520px" />
          </div>
          <div>
            <SectionHead title={t.stepsTitle} />
            <ol className="steps">
              {t.steps.map((step, i) => (
                <li key={step.title}>
                  <span className="step-number" aria-hidden="true">
                    <svg viewBox="0 0 48 48">
                      <path d={hexPath(24, 24, 22)} />
                    </svg>
                    <span>{i + 1}</span>
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="banner">
        <Photo name="open-hive" lang={m.lang} sizes="100vw" decorative className="banner-photo" />
        <div className="banner-shade" aria-hidden="true" />
        <div className="container banner-inner">
          <h2>{kitsCopy.h1}</h2>
          <p>{kitsCopy.description}</p>
          <Link href={kitsPath} className="button button-light button-lg">
            {t.hero.secondary} <IconArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="section container">
        <SectionHead title={t.guidesTitle} text={t.guidesText} />
        <ul className="guide-cards">
          {GUIDE_CARDS.map(({ id, photo, hash }) => {
            const page = getPage(id);
            const copy = pageCopy(page, market);
            return (
              <li key={id}>
                <Link href={`${pagePath(page, market)}${hash ?? ""}`} className="guide-card">
                  <span className="guide-media">
                    <Photo name={photo} lang={m.lang} sizes="(max-width: 720px) 100vw, 420px" decorative />
                  </span>
                  <span className="guide-body">
                    <strong>{copy.h1}</strong>
                    <span>{copy.description}</span>
                    <span className="text-link">
                      {t.readGuide} <IconArrowRight size={16} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="section section-flush-top container faq-section">
        <SectionHead title={t.faqHeading} />
        {/* FAQ structured data lives on the bee suits page, not duplicated here. */}
        <FaqList faqs={suitsCopy.faqs} />
      </section>

      <Newsletter {...t.newsletter} lang={m.lang} />
    </>
  );
}
