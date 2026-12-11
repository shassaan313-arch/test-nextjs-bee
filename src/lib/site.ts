export const SITE_NAME = "Beekeeping Direct";

/** Fixed rather than computed: reading the clock would make every page dynamic. */
export const COPYRIGHT_YEAR = 2026;

/** Production origin. Override with NEXT_PUBLIC_SITE_URL (no trailing slash). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://beekeepingdirect.com"
).replace(/\/$/, "");

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}
