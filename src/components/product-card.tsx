import Link from "next/link";
import { formatPrice, type Product } from "@/content/products";
import { ui } from "@/lib/i18n";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { productPath } from "@/lib/routes";
import { hexPath } from "./icons";
import { Photo } from "./photo";

/** Three hexagon pips showing how many protective layers a garment has. */
function ProtectionPips({ layers, label }: { layers: number; label: string }) {
  return (
    <span className="pips" title={label}>
      <span className="visually-hidden">{label}</span>
      <svg width="46" height="14" viewBox="0 0 46 14" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={hexPath(7 + i * 16, 7, 6.5)}
            className={i < layers ? "pip-on" : "pip-off"}
          />
        ))}
      </svg>
    </span>
  );
}

export function ProductCard({
  product,
  market,
  href,
}: {
  product: Product;
  market: MarketCode;
  /** Where the whole card links; defaults to the product's own page. */
  href?: string;
}) {
  href ??= productPath(market, product.id);
  const m = MARKETS[market];
  const t = ui(m.lang);
  const name = product.name[m.lang];
  const typeTag = product.tags.find((tag) => !["ventilated", "cotton", "kids"].includes(tag));

  const body = (
    <>
      <div className={`pc-media tone-${product.tone}`}>
        <Photo
          name={product.photo}
          lang={m.lang}
          sizes="(max-width: 720px) 50vw, (max-width: 1180px) 33vw, 300px"
        />
        {product.badge && <span className="badge">{t.badges[product.badge]}</span>}
      </div>
      <div className="pc-body">
        <div className="pc-meta">
          {typeTag && <p className="pc-type">{t.tags[typeTag]}</p>}
          {product.layers && (
            <ProtectionPips layers={product.layers} label={`${t.protection}: ${t.layersOf(product.layers)}`} />
          )}
        </div>
        <h3 className="pc-name">{name}</h3>
        <ul className="pc-specs">
          {product.specs[m.lang].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="pc-price">{formatPrice(product, m.currency, m.hreflang)}</p>
      </div>
    </>
  );

  return (
    <article className="product-card">
      <Link href={href} className="pc-link">
        {body}
      </Link>
    </article>
  );
}
