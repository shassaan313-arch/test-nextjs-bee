import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { fontVariables } from "@/lib/fonts";
import { ui } from "@/lib/i18n";
import { isMarket, MARKET_CODES, MARKETS } from "@/lib/markets";
import { organizationLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

export function generateStaticParams() {
  return MARKET_CODES.map((market) => ({ market }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
};

export default async function MarketLayout({ children }: { children: React.ReactNode }) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();

  return (
    <html lang={MARKETS[market].hreflang} className={fontVariables}>
      <body>
        <a href="#main" className="skip-link">
          {ui(MARKETS[market].lang).skip}
        </a>
        <SiteHeader market={market} />
        <main id="main">{children}</main>
        <SiteFooter market={market} />
        <JsonLd data={organizationLd()} />
      </body>
    </html>
  );
}
