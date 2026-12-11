import Link from "next/link";
import { getPage } from "@/content/pages";
import { CATEGORIES } from "@/content/store";
import { TRADE_COPY } from "@/content/trade";
import { ui } from "@/lib/i18n";
import { MARKET_CODES, MARKETS, type MarketCode } from "@/lib/markets";
import { categoryHref, pageCopy, pagePath, pathFor, tradePath } from "@/lib/routes";
import { COPYRIGHT_YEAR, SITE_NAME } from "@/lib/site";
import { LogoMark } from "./icons";

export function SiteFooter({ market }: { market: MarketCode }) {
  const m = MARKETS[market];
  const t = ui(m.lang);
  const learn = (["beehive-types", "keeping-a-beehive", "supplies"] as const).map((id) => getPage(id));

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href={pathFor(market)} className="logo logo-light">
            <LogoMark />
            <span>{SITE_NAME}</span>
          </Link>
          <p>{t.footerAbout}</p>
        </div>
        <nav aria-label={t.footerShop}>
          <h2>{t.footerShop}</h2>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link href={categoryHref(market, c.page, c.filter)}>{c.label[m.lang]}</Link>
              </li>
            ))}
            <li>
              <Link href={tradePath(market)}>{TRADE_COPY[m.lang].h1}</Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={t.footerLearn}>
          <h2>{t.footerLearn}</h2>
          <ul>
            {learn.map((page) => (
              <li key={page.id}>
                <Link href={pagePath(page, market)}>{pageCopy(page, market).h1}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t.footerCountries}>
          <h2>{t.footerCountries}</h2>
          <ul>
            {MARKET_CODES.map((code) => (
              <li key={code}>
                <Link
                  href={pathFor(code)}
                  hrefLang={MARKETS[code].hreflang}
                  aria-current={code === market ? "true" : undefined}
                >
                  {MARKETS[code].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>
          © {COPYRIGHT_YEAR} {SITE_NAME}. {t.footerRights}
        </p>
      </div>
    </footer>
  );
}
