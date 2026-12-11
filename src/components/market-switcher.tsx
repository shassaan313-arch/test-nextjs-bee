"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { MarketCode } from "@/lib/markets";
import { IconGlobe } from "./icons";

export interface MarketOption {
  code: MarketCode;
  name: string;
  hreflang: string;
}

type Index = Record<string, Record<MarketCode, string>>;

function target(index: Index, pathname: string, market: MarketCode): string {
  return index[pathname.replace(/\/$/, "")]?.[market] ?? `/${market}/`;
}

/** Links to the same page in every market; falls back to that market's home page. */
export function MarketSwitcher({
  current,
  markets,
  index,
  label,
}: {
  current: MarketCode;
  markets: MarketOption[];
  index: Index;
  label: string;
}) {
  const pathname = usePathname();
  const currentName = markets.find((m) => m.code === current)?.name;

  return (
    <details className="switcher">
      <summary>
        <IconGlobe size={18} />
        <span className="visually-hidden">{label}: </span>
        <span className="switcher-name">{currentName}</span>
      </summary>
      <ul>
        {markets.map((m) => (
          <li key={m.code}>
            <Link
              href={target(index, pathname, m.code)}
              hrefLang={m.hreflang}
              aria-current={m.code === current ? "true" : undefined}
            >
              {m.name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

const DISMISS_KEY = "bd-market-suggestion-dismissed";

function detectMarket(languages: readonly string[]): MarketCode | null {
  for (const raw of languages) {
    const lang = raw.toLowerCase();
    if (lang === "en-gb") return "en-gb";
    if (lang === "en-us") return "en-us";
    if (lang === "en-ie") return "en-ie";
    if (lang.startsWith("de")) return "de";
    if (lang.startsWith("fr")) return "fr";
  }
  return null;
}

const subscribe = () => () => {};

/**
 * Suggests the visitor's own market from their browser language, without
 * redirecting, so search crawlers can still reach every market folder.
 */
export function MarketSuggestion({
  current,
  markets,
  index,
  text,
  go,
  dismiss,
}: {
  current: MarketCode;
  markets: MarketOption[];
  index: Index;
  text: Record<MarketCode, string>;
  go: string;
  dismiss: string;
}) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const suggested = useSyncExternalStore(
    subscribe,
    () => {
      if (localStorage.getItem(DISMISS_KEY)) return null;
      const m = detectMarket(navigator.languages ?? [navigator.language]);
      return m && m !== current ? m : null;
    },
    () => null,
  );

  if (!suggested || hidden) return null;
  const option = markets.find((m) => m.code === suggested);

  return (
    <div className="suggestion" role="region" aria-label={text[suggested]}>
      <p>
        {text[suggested]}{" "}
        <Link href={target(index, pathname, suggested)} hrefLang={option?.hreflang}>
          {go}: {option?.name ?? suggested}
        </Link>
      </p>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(DISMISS_KEY, "1");
          setHidden(true);
        }}
      >
        {dismiss}
      </button>
    </div>
  );
}
