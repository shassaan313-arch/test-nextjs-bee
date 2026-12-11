import Link from "next/link";
import type { ProductTag } from "@/content/products";
import { catalogueFor } from "@/lib/catalogue";
import { CATEGORIES, USPS } from "@/content/store";
import type { Faq, PageId } from "@/content/types";
import { fillCountry, ui } from "@/lib/i18n";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { categoryHref } from "@/lib/routes";
import { IconArrowRight, IconPlus, USP_ICONS } from "./icons";
import { Photo } from "./photo";
import { ProductCard } from "./product-card";
import { ProductGrid } from "./product-grid";

export function SectionHead({
  eyebrow,
  title,
  text,
  link,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {text && <p className="section-text">{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className="text-link">
          {link.label} <IconArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

export function UspStrip({ market }: { market: MarketCode }) {
  const m = MARKETS[market];
  return (
    <section className="usp-band" aria-label="Why Beekeeping Direct">
      <ul className="container usp-grid">
        {USPS[m.lang].map((usp) => {
          const Icon = USP_ICONS[usp.icon];
          return (
            <li key={usp.title}>
              <span className="usp-icon">
                <Icon size={22} />
              </span>
              <div>
                <strong>{usp.title}</strong>
                <p>{fillCountry(usp.text, m.inCountry)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CategoryTiles({ market, only }: { market: MarketCode; only?: string[] }) {
  const lang = MARKETS[market].lang;
  const list = only ? CATEGORIES.filter((c) => only.includes(c.id)) : CATEGORIES;
  return (
    <ul className="category-grid">
      {list.map((c) => (
        <li key={c.id}>
          <Link href={categoryHref(market, c.page, c.filter)} className={`category-tile tone-${c.tone}`}>
            <Photo
              name={c.photo}
              lang={lang}
              sizes="(max-width: 720px) 50vw, (max-width: 980px) 50vw, 420px"
              decorative
            />
            <span className="category-text">
              <strong>{c.label[lang]}</strong>
              <small>{c.sub[lang]}</small>
            </span>
            <span className="category-arrow" aria-hidden="true">
              <IconArrowRight size={18} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const FILTER_ORDER: ProductTag[] = [
  "suit", "jacket", "smock", "veil", "trousers", "gloves", "kids",
  "ventilated", "cotton", "kit", "hive", "tools",
];

/** Product grid for a page, with filters built from the tags its products carry. */
export async function PageProducts({ page, market }: { page: PageId; market: MarketCode }) {
  const t = ui(MARKETS[market].lang);
  const products = await catalogueFor(page);
  const present = new Set(products.flatMap((p) => p.tags));
  const filters = FILTER_ORDER.filter((tag) => present.has(tag)).map((tag) => ({
    tag,
    label: t.tags[tag],
  }));
  const currency = MARKETS[market].currency;

  return (
    <ProductGrid
      items={products.map((p) => ({
        id: p.id,
        tags: p.tags,
        price: p.price[currency],
        card: <ProductCard product={p} market={market} />,
      }))}
      filters={filters.length > 1 ? filters : []}
      labels={{
        all: t.filterAll,
        filter: t.filterLabel,
        sort: t.sortLabel,
        featured: t.sort.featured,
        low: t.sort.low,
        high: t.sort.high,
        noResults: t.noResults,
        count: Array.from({ length: products.length + 1 }, (_, n) => t.products(n)),
      }}
    />
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="faq-list">
      {faqs.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>
            <span>{f.q}</span>
            <IconPlus size={20} className="faq-icon" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
