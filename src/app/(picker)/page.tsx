import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight, LogoMark } from "@/components/icons";
import { Photo } from "@/components/photo";
import { MARKET_CODES, MARKETS } from "@/lib/markets";
import { homeAlternates, pathFor } from "@/lib/routes";
import { SITE_NAME } from "@/lib/site";

const languages = Object.fromEntries([
  ...MARKET_CODES.map((m) => [MARKETS[m].hreflang, homeAlternates()[m]]),
  ["x-default", "/"],
]);

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} – Premium Bee Suits UK, US & Europe` },
  description:
    "Choose your country to shop premium bee suits, beekeeping protective wear and starter kits from Beekeeping Direct in the UK, US, Ireland, Germany and France.",
  alternates: { canonical: "/", languages },
};

/**
 * No automatic redirect by IP or language: visitors and crawlers both see
 * this page and can reach every market folder.
 */
export default function CountryPicker() {
  return (
    <div className="picker">
      <Photo name="hero" lang="en" sizes="100vw" priority decorative className="picker-photo" />
      <div className="picker-card">
        <span className="logo">
          <LogoMark size={36} />
          <span>{SITE_NAME}</span>
        </span>
        <h1>Choose your country</h1>
        <p className="picker-sub">Land wählen · Choisissez votre pays</p>
        <ul className="picker-list">
          {MARKET_CODES.map((m) => (
            <li key={m}>
              <Link href={pathFor(m)} hrefLang={MARKETS[m].hreflang}>
                <span>
                  <strong>{MARKETS[m].name}</strong>
                  <small>{MARKETS[m].currency}</small>
                </span>
                <IconArrowRight size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
