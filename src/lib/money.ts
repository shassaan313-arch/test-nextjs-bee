export type Currency = "GBP" | "USD" | "EUR";

/** Formats minor units (pence/cents); whole amounts show no decimals. */
export function formatMinor(minor: number, currency: Currency, locale: string): string {
  const whole = minor % 100 === 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(minor / 100);
}
