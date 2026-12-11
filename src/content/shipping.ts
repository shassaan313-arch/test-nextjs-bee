import type { MarketCode } from "@/lib/markets";

/**
 * TO CONFIRM BEFORE LAUNCH: placeholder delivery rates and tax handling.
 * Amounts in minor units of the market currency. Prices are treated as
 * tax-inclusive (UK/EU VAT) and US sales tax is not yet calculated: connect
 * Stripe Tax or set real rules before taking live orders.
 */
export const SHIPPING: Record<MarketCode, { flatMinor: number; freeOverMinor: number; country: string; days: string }> = {
  "en-gb": { flatMinor: 695, freeOverMinor: 15000, country: "GB", days: "2–4" },
  "en-us": { flatMinor: 1500, freeOverMinor: 25000, country: "US", days: "4–8" },
  de: { flatMinor: 995, freeOverMinor: 17500, country: "DE", days: "3–6" },
  fr: { flatMinor: 995, freeOverMinor: 17500, country: "FR", days: "3–6" },
  "en-ie": { flatMinor: 995, freeOverMinor: 17500, country: "IE", days: "3–6" },
};

/** Made-to-measure garments: working days to make before dispatch. TO CONFIRM. */
export const MADE_TO_MEASURE_DAYS = "10–15";

export function shippingFor(market: MarketCode, subtotalMinor: number): number {
  const s = SHIPPING[market];
  return subtotalMinor === 0 || subtotalMinor >= s.freeOverMinor ? 0 : s.flatMinor;
}

/** Whether shown prices include tax in this market. */
export const PRICES_INCLUDE_TAX: Record<MarketCode, boolean> = {
  "en-gb": true,
  "en-us": false,
  de: true,
  fr: true,
  "en-ie": true,
};

/**
 * Standard VAT rate per market (TO CONFIRM with an accountant; reduced rates,
 * EU OSS and reverse charge for VAT-registered trade buyers are not handled).
 * Retail prices include it; trade prices exclude it and it is added at checkout.
 */
export const VAT_RATE: Record<MarketCode, number> = { "en-gb": 0.2, "en-us": 0, de: 0.19, fr: 0.2, "en-ie": 0.23 };

/** Body measurements asked for made-to-measure garments, in cm. */
export const MEASUREMENTS = ["height", "chest", "waist", "hips", "insideLeg", "sleeve"] as const;
export type MeasurementKey = (typeof MEASUREMENTS)[number];
