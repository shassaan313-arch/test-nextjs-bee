export const MARKET_CODES = ["en-gb", "en-us", "de", "fr", "en-ie"] as const;

export type MarketCode = (typeof MARKET_CODES)[number];
export type Lang = "en" | "de" | "fr";

export interface Market {
  code: MarketCode;
  /** Value for hreflang and <html lang>. */
  hreflang: string;
  lang: Lang;
  /** Country name in the market's own language. */
  name: string;
  currency: "GBP" | "USD" | "EUR";
  /** Replaces {country} in copy, e.g. "across the UK". */
  inCountry: string;
}

export const MARKETS: Record<MarketCode, Market> = {
  "en-gb": {
    code: "en-gb",
    hreflang: "en-GB",
    lang: "en",
    name: "United Kingdom",
    currency: "GBP",
    inCountry: "across the UK",
  },
  "en-us": {
    code: "en-us",
    hreflang: "en-US",
    lang: "en",
    name: "United States",
    currency: "USD",
    inCountry: "across the US",
  },
  de: {
    code: "de",
    hreflang: "de-DE",
    lang: "de",
    name: "Deutschland",
    currency: "EUR",
    inCountry: "in ganz Deutschland",
  },
  fr: {
    code: "fr",
    hreflang: "fr-FR",
    lang: "fr",
    name: "France",
    currency: "EUR",
    inCountry: "partout en France",
  },
  "en-ie": {
    code: "en-ie",
    hreflang: "en-IE",
    lang: "en",
    name: "Ireland",
    currency: "EUR",
    inCountry: "across Ireland",
  },
};

export function isMarket(value: string): value is MarketCode {
  return (MARKET_CODES as readonly string[]).includes(value);
}
