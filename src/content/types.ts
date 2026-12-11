import type { Lang, MarketCode } from "@/lib/markets";

export type PageId =
  | "supplies"
  | "bee-suits"
  | "starter-kits"
  | "beehive-types"
  | "keeping-a-beehive";

export interface Section {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  ordered?: boolean;
  table?: { head: string[]; rows: string[][] };
  /** Cited sources, shown under the section. */
  links?: { label: string; href: string }[];
}

export interface Faq {
  q: string;
  a: string;
}

/**
 * Copy for one page in one language. `{country}` in title, description,
 * h1, answer, paragraphs and FAQ answers is replaced by the market's
 * `inCountry` text.
 */
export interface PageCopy {
  /** Path segments after the market folder. */
  slug: string[];
  /** <title>, without the brand suffix. */
  title: string;
  description: string;
  h1: string;
  /** 40 to 60 word direct answer shown first (AEO / GEO). */
  answer: string;
  sections: Section[];
  faqs: Faq[];
  /** Keywords this page targets, for tracking. Not rendered. */
  keywords: string[];
}

export interface PageDef {
  id: PageId;
  /** hub and collection pages are shop pages; guide pages are articles. */
  kind: "hub" | "collection" | "guide";
  /** ISO date shown as "Last updated" and used in the sitemap. */
  updated: string;
  copy: Record<Lang, PageCopy>;
  /** Per-market changes, e.g. UK titles that mention "fencing veil". */
  overrides?: Partial<
    Record<MarketCode, Partial<Pick<PageCopy, "title" | "description" | "h1">>>
  >;
}
