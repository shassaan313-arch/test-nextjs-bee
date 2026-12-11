import { ANNOUNCEMENTS } from "@/content/store";
import { fillCountry } from "@/lib/i18n";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { hexPath } from "./icons";

/** Scrolling strip of store promises. Static (no motion) for reduced-motion users. */
export function AnnouncementBar({ market }: { market: MarketCode }) {
  const m = MARKETS[market];
  const items = ANNOUNCEMENTS[m.lang].map((t) => fillCountry(t, m.inCountry));
  const row = (hidden: boolean) => (
    <ul className="ticker-row" aria-hidden={hidden || undefined}>
      {items.map((text) => (
        <li key={text}>
          <svg width="8" height="8" viewBox="0 0 16 16" aria-hidden="true">
            <path d={hexPath(8, 8, 7)} fill="currentColor" />
          </svg>
          {text}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ticker" role="region" aria-label={items.join(". ")}>
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
