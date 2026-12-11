import Link from "next/link";
import { Suspense } from "react";
import { getPage } from "@/content/pages";
import { MADE_TO_MEASURE_DAYS, MEASUREMENTS, PRICES_INCLUDE_TAX, SHIPPING } from "@/content/shipping";
import { getLiveCatalogue, getTradePricing, type CatalogueProduct } from "@/lib/catalogue";
import { ui } from "@/lib/i18n";
import { fmt, shopText } from "@/lib/i18n-shop";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { formatMinor } from "@/lib/money";
import { pageCopy, pagePath, pathFor, productPath } from "@/lib/routes";
import { productLd } from "@/lib/seo";
import { companyFor, getSessionUser } from "@/lib/session";
import { AddToBag } from "./add-to-bag";
import { Breadcrumbs } from "./breadcrumbs";
import { IconTruck } from "./icons";
import { JsonLd } from "./json-ld";
import { Photo } from "./photo";
import { ProductCard } from "./product-card";
import { SectionHead } from "./sections";

/** Trade price and quantity breaks for approved trade buyers; an invitation for everyone else. */
async function TradePanel({ product, market }: { product: CatalogueProduct; market: MarketCode }) {
  const m = MARKETS[market];
  const s = shopText(m.lang);
  const user = await getSessionUser();
  const company = user ? await companyFor(user.id, "trade") : null;

  if (company?.status === "approved") {
    const pricing = await getTradePricing(product.dbId, m.currency);
    if (pricing.tradeMinor == null) return null;
    return (
      <div className="trade-panel trade-panel-on">
        <p className="trade-label">{s.tradeTitle}</p>
        <p className="trade-price">{fmt(s.tradeEach, { price: formatMinor(pricing.tradeMinor, m.currency, m.hreflang) })}</p>
        {pricing.tiers.length > 0 && (
          <table className="tier-table">
            <caption>{s.tradeTiers}</caption>
            <tbody>
              {pricing.tiers.map((t) => (
                <tr key={t.minQty}>
                  <th scope="row">{fmt(s.tradeTierRow, { n: t.minQty })}</th>
                  <td>{formatMinor(t.unitMinor, m.currency, m.hreflang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }
  if (company?.status === "pending") {
    return <p className="trade-panel muted">{s.tradePending}</p>;
  }
  return (
    <div className="trade-panel">
      <p>{s.tradeInvite}</p>
      <p className="trade-links">
        <Link href={`/${market}/trade/apply/`}>{s.tradeApply}</Link>
        <span aria-hidden="true">·</span>
        <Link href={`/${market}/trade/quote/?product=${encodeURIComponent(product.id)}`}>{s.quoteCta}</Link>
      </p>
    </div>
  );
}

export async function ProductPage({ product, market }: { product: CatalogueProduct; market: MarketCode }) {
  const m = MARKETS[market];
  const t = ui(m.lang);
  const s = shopText(m.lang);
  const ship = SHIPPING[market];
  const path = productPath(market, product.id);
  const category = getPage(product.pages[0]);
  const name = product.name[m.lang];
  const price = product.retailMinor[m.currency];
  const inStock = product.madeToMeasure || product.variants.some((v) => v.stock > 0);
  const typeTag = product.tags.find((tag) => !["ventilated", "cotton", "kids"].includes(tag));

  const related = (await getLiveCatalogue())
    .filter((p) => p.id !== product.id && p.pages.some((pg) => product.pages.includes(pg)))
    .slice(0, 4);

  const crumbs = [
    { name: t.home, path: pathFor(market) },
    { name: pageCopy(category, market).h1, path: pagePath(category, market) },
    { name, path },
  ];

  return (
    <>
      <div className="container product-top">
        <Breadcrumbs items={crumbs} />
      </div>
      <div className="container product-layout">
        <div className={`product-gallery tone-${product.tone}`}>
          <Photo name={product.photo} lang={m.lang} sizes="(max-width: 900px) 100vw, 640px" priority />
          {product.badge && <span className="badge">{t.badges[product.badge]}</span>}
        </div>

        <div className="product-info">
          {typeTag && <p className="eyebrow">{t.tags[typeTag]}</p>}
          <h1 className="product-title">{name}</h1>
          {product.layers && (
            <p className="product-layers">
              {t.protection}: {t.layersOf(product.layers)}
            </p>
          )}
          <p className="product-price">
            {formatMinor(price, m.currency, m.hreflang)}
            <small>{PRICES_INCLUDE_TAX[market] ? s.taxIncluded : s.taxExtra}</small>
          </p>
          <p className="product-stock">
            <IconTruck size={18} />
            {product.madeToMeasure
              ? fmt(s.madeToMeasureLead, { days: MADE_TO_MEASURE_DAYS })
              : inStock
                ? fmt(s.inStock, { days: ship.days })
                : s.outOfStock}
          </p>

          <AddToBag
            market={market}
            variants={product.variants}
            madeToMeasure={product.madeToMeasure}
            measurementKeys={MEASUREMENTS}
            bagHref={`/${market}/cart/`}
            t={{
              size: s.size,
              chooseSize: s.chooseSize,
              quantity: s.quantity,
              addToBag: s.addToBag,
              adding: s.adding,
              added: s.added,
              viewBag: s.viewBag,
              outOfStock: s.outOfStock,
              lowStock: s.lowStock,
              measurementsTitle: s.measurementsTitle,
              measurementsHelp: s.measurementsHelp,
              measurements: s.measurements,
              errors: { size: s.chooseSize, measurements: s.errors.invalid, stock: s.errors.stock, generic: s.errors.generic },
            }}
          />

          <Suspense fallback={<div className="trade-panel trade-panel-loading" aria-hidden="true" />}>
            <TradePanel product={product} market={market} />
          </Suspense>

          {product.isSample && <p className="sample-note">{s.sampleNote}</p>}
        </div>
      </div>

      <section className="container section-tight product-detail">
        <div className="product-about">
          <h2>{s.about}</h2>
          <p>{product.description[m.lang]}</p>
        </div>
        <div>
          <h2>{s.details}</h2>
          <ul className="check-list">
            {product.specs[m.lang].map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>
          {product.variants.length > 0 && (
            <p className="muted small">
              {s.sku}: {product.variants[0].sku.replace(/-[^-]+$/, "")}
            </p>
          )}
        </div>
        <div>
          <h2>{s.deliveryTitle}</h2>
          <p>
            {fmt(s.deliveryBody, {
              country: m.inCountry,
              flat: formatMinor(ship.flatMinor, m.currency, m.hreflang),
              free: formatMinor(ship.freeOverMinor, m.currency, m.hreflang),
            })}
          </p>
          {product.madeToMeasure && <p>{s.deliveryMtm}</p>}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-band band-cream">
          <div className="container">
            <SectionHead title={s.related} link={{ href: pagePath(category, market), label: t.viewAll }} />
            <ul className="product-grid">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} market={market} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {!product.isSample && (
        <JsonLd
          data={productLd({
            path,
            name,
            description: product.description[m.lang],
            image: `/images/${product.photo}-1600.webp`,
            sku: product.variants[0]?.sku ?? product.id,
            priceMinor: price,
            currency: m.currency,
            inStock,
            lang: m.hreflang,
            shippingCountry: ship.country,
          })}
        />
      )}
    </>
  );
}
