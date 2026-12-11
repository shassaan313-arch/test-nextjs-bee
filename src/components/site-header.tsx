import Link from "next/link";
import { getPage } from "@/content/pages";
import { CATEGORIES } from "@/content/store";
import { ui } from "@/lib/i18n";
import { MARKET_CODES, MARKETS, type MarketCode } from "@/lib/markets";
import { categoryHref, pageCopy, pagePath, pathFor, switcherIndex } from "@/lib/routes";
import { SITE_NAME } from "@/lib/site";
import { AnnouncementBar } from "./announcement-bar";
import { accountText } from "@/lib/i18n-account";
import { shopText } from "@/lib/i18n-shop";
import { CartBadge } from "./cart-badge";
import { IconUser, LogoMark } from "./icons";
import { MainNav, type NavItem } from "./main-nav";
import { MarketSuggestion, MarketSwitcher } from "./market-switcher";

export function SiteHeader({ market }: { market: MarketCode }) {
  const m = MARKETS[market];
  const t = ui(m.lang);
  const markets = MARKET_CODES.map((code) => ({
    code,
    name: MARKETS[code].name,
    hreflang: MARKETS[code].hreflang,
  }));
  const index = switcherIndex();
  const suggestText = Object.fromEntries(
    MARKET_CODES.map((code) => [code, ui(MARKETS[code].lang).suggestText(MARKETS[code].name)]),
  ) as Record<MarketCode, string>;

  const shop: NavItem[] = CATEGORIES.map((c) => ({
    href: categoryHref(market, c.page, c.filter),
    label: c.label[m.lang],
    sub: c.sub[m.lang],
    photo: c.photo,
  }));
  const guides: NavItem[] = (["beehive-types", "keeping-a-beehive", "supplies"] as const).map((id) => {
    const page = getPage(id);
    const copy = pageCopy(page, market);
    return { href: pagePath(page, market), label: copy.h1, sub: copy.description };
  });
  const suits = getPage("bee-suits");

  return (
    <header className="site-header">
      <AnnouncementBar market={market} />
      <MarketSuggestion
        current={market}
        markets={markets}
        index={index}
        text={suggestText}
        go={t.suggestGo}
        dismiss={t.dismiss}
      />
      <div className="header-bar">
        <div className="container header-inner">
          <Link href={pathFor(market)} className="logo">
            <LogoMark />
            <span>{SITE_NAME}</span>
          </Link>
          <MainNav
            shop={shop}
            guides={guides}
            links={[
              { href: pagePath(suits, market), label: t.nav.beeSuits },
              { href: pagePath(getPage("starter-kits"), market), label: t.nav.starterKits },
            ]}
            shopAll={{ href: pagePath(suits, market), label: t.nav.shopAll }}
            promo={{
              href: `${pagePath(suits, market)}#buying-guide`,
              eyebrow: t.compare.eyebrow,
              title: t.compare.title,
              cta: t.compare.cta,
              photo: "field-frame",
            }}
            lang={m.lang}
            labels={{
              shop: t.nav.shop,
              guides: t.nav.guides,
              menu: t.nav.menu,
              closeMenu: t.nav.closeMenu,
            }}
          />
          <div className="header-actions">
            <MarketSwitcher current={market} markets={markets} index={index} label={t.country} />
            <Link href={`/${market}/account/`} className="icon-button header-account">
              <IconUser size={22} />
              <span className="visually-hidden">{accountText(m.lang).accountTitle}</span>
            </Link>
            <CartBadge href={`/${market}/cart/`} label={shopText(m.lang).bagTitle} />
            <Link href={pagePath(suits, market)} className="button button-dark header-cta">
              {t.nav.cta}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
