import Link from "next/link";
import { GEO_KEYWORDS } from "@/content/geo-keywords";
import { getPage, PAGES } from "@/content/pages";
import { PAGE_PHOTOS } from "@/content/photos";
import { catalogueFor } from "@/lib/catalogue";
import type { PageCopy, PageDef, Section } from "@/content/types";
import { ui } from "@/lib/i18n";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { geoData, keywordRootPath, regionPath } from "@/lib/geo";
import { anchorId, pageCopy, pagePath, pathFor } from "@/lib/routes";
import { articleLd, collectionLd, faqLd } from "@/lib/seo";
import { IconArrowRight, IconPin } from "./icons";
import { JsonLd } from "./json-ld";
import { PageHero } from "./page-hero";
import { Photo } from "./photo";
import { ProductCard } from "./product-card";
import { CategoryTiles, FaqList, PageProducts, SectionHead, UspStrip } from "./sections";

function formatDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

function readingMinutes(copy: PageCopy): number {
  const text = [
    copy.answer,
    ...copy.sections.flatMap((s) => [
      s.heading,
      ...(s.paragraphs ?? []),
      ...(s.list ?? []),
      ...(s.table?.rows.flat() ?? []),
    ]),
    ...copy.faqs.flatMap((f) => [f.q, f.a]),
  ].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

export function SectionBlock({ section, sourcesLabel }: { section: Section; sourcesLabel: string }) {
  const List = section.ordered ? "ol" : "ul";
  return (
    <section className="prose-section" id={anchorId(section.heading)}>
      <h2>{section.heading}</h2>
      {section.paragraphs?.map((p) => <p key={p}>{p}</p>)}
      {section.list && (
        <List className={section.ordered ? "numbered" : "ticked"}>
          {section.list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </List>
      )}
      {section.table && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {section.table.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={i}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {section.links && (
        <div className="sources">
          <p>{sourcesLabel}</p>
          <ul>
            {section.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} rel="noopener">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** Sticky table of contents plus the written sections and FAQ. */
function GuideBody({ copy, market, withFaq = true }: { copy: PageCopy; market: MarketCode; withFaq?: boolean }) {
  const t = ui(MARKETS[market].lang);
  const faqId = anchorId(t.faqHeading);
  return (
    <div className="guide-layout">
      <aside className="toc" aria-label={t.onThisPage}>
        <p>{t.onThisPage}</p>
        <ol>
          {copy.sections.map((s) => (
            <li key={s.heading}>
              <a href={`#${anchorId(s.heading)}`}>{s.heading}</a>
            </li>
          ))}
          {withFaq && copy.faqs.length > 0 && (
            <li>
              <a href={`#${faqId}`}>{t.faqHeading}</a>
            </li>
          )}
        </ol>
      </aside>
      <div className="prose">
        {copy.sections.map((s) => (
          <SectionBlock key={s.heading} section={s} sourcesLabel={t.sources} />
        ))}
        {withFaq && copy.faqs.length > 0 && (
          <section className="prose-section" id={faqId}>
            <h2>{t.faqHeading}</h2>
            <FaqList faqs={copy.faqs} />
          </section>
        )}
      </div>
    </div>
  );
}

function Related({ page, market }: { page: PageDef; market: MarketCode }) {
  const lang = MARKETS[market].lang;
  const t = ui(lang);
  return (
    <section className="section container">
      <SectionHead title={t.related} />
      <ul className="related-grid">
        {PAGES.filter((p) => p.id !== page.id).map((p) => {
          const copy = pageCopy(p, market);
          return (
            <li key={p.id}>
              <Link href={pagePath(p, market)} className="related-card">
                <span className="related-media">
                  <Photo name={PAGE_PHOTOS[p.id]} lang={lang} sizes="(max-width: 720px) 100vw, 300px" decorative />
                </span>
                <span className="related-body">
                  <strong>{copy.h1}</strong>
                  <span>{copy.description}</span>
                  <IconArrowRight size={18} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Shop pages (hub and collections) and guide articles share this template. */
export async function ContentPage({ page, market }: { page: PageDef; market: MarketCode }) {
  const m = MARKETS[market];
  const t = ui(m.lang);
  const copy = pageCopy(page, market);
  const path = pagePath(page, market);
  const crumbs = [
    { name: t.home, path: pathFor(market) },
    ...(page.kind === "collection"
      ? [{ name: t.nav.supplies, path: pagePath(getPage("supplies"), market) }]
      : []),
    { name: copy.h1, path },
  ];
  const updated = (
    <time dateTime={page.updated}>{formatDate(page.updated, m.hreflang)}</time>
  );

  const ld =
    page.kind === "guide"
      ? articleLd({ path, headline: copy.h1, description: copy.description, updated: page.updated, lang: m.hreflang })
      : collectionLd({ path, name: copy.h1, description: copy.description, lang: m.hreflang });

  if (page.kind === "guide") {
    const [kits, wear] = await Promise.all([catalogueFor("starter-kits"), catalogueFor("bee-suits")]);
    const shop = [...kits, ...wear].slice(0, 4);
    return (
      <>
        <PageHero
          crumbs={crumbs}
          eyebrow={`${t.guideEyebrow} · ${t.minRead(readingMinutes(copy))}`}
          title={copy.h1}
          photo={PAGE_PHOTOS[page.id]}
          lang={m.lang}
        >
          <div className="quick-answer">
            <p className="quick-label">{t.quickAnswer}</p>
            <p>{copy.answer}</p>
          </div>
          <p className="updated">
            {t.lastUpdated}: {updated}
          </p>
        </PageHero>
        <div className="container section-tight">
          <GuideBody copy={copy} market={market} />
        </div>
        <section className="section-band band-cream">
          <div className="container">
            <SectionHead
              title={t.shopForGuide}
              link={{ href: pagePath(getPage("bee-suits"), market), label: t.viewAll }}
            />
            <ul className="product-grid">
              {shop.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} market={market} />
                </li>
              ))}
            </ul>
          </div>
        </section>
        <Related page={page} market={market} />
        <JsonLd data={ld} />
        <JsonLd data={faqLd(copy.faqs)} />
      </>
    );
  }

  // Hub pages lead into their keyword's location pages.
  const geoKeyword = GEO_KEYWORDS.find((k) => k.hub === page.id);
  const regions = geoKeyword ? geoData(market).regions : [];
  const otherRoots = page.id === "supplies" ? GEO_KEYWORDS.filter((k) => !k.hub) : [];

  return (
    <>
      <PageHero crumbs={crumbs} title={copy.h1} photo={PAGE_PHOTOS[page.id]} lang={m.lang}>
        <p className="lead">{copy.answer}</p>
      </PageHero>

      {page.id === "supplies" && (
        <section className="container section-tight">
          <CategoryTiles market={market} />
        </section>
      )}

      <section className="container section-tight" aria-label={copy.h1}>
        <PageProducts page={page.id} market={market} />
      </section>

      <UspStrip market={market} />

      <section className="container section" id="buying-guide">
        <SectionHead
          eyebrow={t.buyingGuide}
          title={copy.h1}
          text={`${t.lastUpdated}: ${formatDate(page.updated, m.hreflang)}`}
        />
        <GuideBody copy={copy} market={market} />
      </section>

      {geoKeyword && regions.length > 0 && (
        <section className="section-band band-cream">
          <div className="container">
            <SectionHead title={t.shopByLocation} />
            {otherRoots.length > 0 && (
              <ul className="location-chips geo-roots">
                {otherRoots.map((k) => (
                  <li key={k.id}>
                    <Link href={keywordRootPath(k, market)}>{k.copy[m.lang].label}</Link>
                  </li>
                ))}
              </ul>
            )}
            <ul className="location-chips">
              {regions.map((r) => (
                <li key={r.slug}>
                  <Link href={regionPath(geoKeyword, market, r)}>
                    <IconPin size={16} /> {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Related page={page} market={market} />
      <JsonLd data={ld} />
      <JsonLd data={faqLd(copy.faqs)} />
    </>
  );
}
