import { market as marketParam } from "next/root-params";
import { CategoryTiles } from "@/components/sections";
import { ui } from "@/lib/i18n";
import { isMarket, MARKETS } from "@/lib/markets";

export default async function NotFound() {
  const value = await marketParam();
  const market = value && isMarket(value) ? value : "en-us";
  const t = ui(MARKETS[market].lang);

  return (
    <div className="container section">
      <div className="collection-intro">
        <p className="eyebrow">404</p>
        <h1>{t.notFoundTitle}</h1>
        <p className="lead">{t.notFoundBody}</p>
      </div>
      <CategoryTiles market={market} />
    </div>
  );
}
