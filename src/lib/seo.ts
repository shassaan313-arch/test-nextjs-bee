import type { Metadata } from "next";
import type { Faq } from "@/content/types";
import { MARKET_CODES, MARKETS, type MarketCode } from "./markets";
import { absoluteUrl, SITE_NAME } from "./site";

interface MetaInput {
  market: MarketCode;
  path: string;
  title: string;
  description: string;
  /** Same page in other markets. Omit for market-only pages such as locations. */
  alternates?: Record<MarketCode, string>;
  index?: boolean;
  type?: "website" | "article";
  /** Set on the home page to skip the brand suffix from the title template. */
  absoluteTitle?: boolean;
}

/** Canonical, hreflang (with x-default), robots and Open Graph for a page. */
export function buildMetadata({
  market,
  path,
  title,
  description,
  alternates,
  index = true,
  type = "website",
  absoluteTitle = false,
}: MetaInput): Metadata {
  const languages: Record<string, string> = {};
  if (alternates) {
    for (const m of MARKET_CODES) languages[MARKETS[m].hreflang] = alternates[m];
    languages["x-default"] = "/";
  }

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      ...(alternates ? { languages } : {}),
    },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: {
      type,
      url: path,
      title,
      description,
      siteName: SITE_NAME,
      locale: MARKETS[market].hreflang.replace("-", "_"),
    },
  };
}

type JsonLdObject = Record<string, unknown>;

export function organizationLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    // Add logo, sameAs (social profiles) and contactPoint once they exist.
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqLd(faqs: Faq[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function articleLd(input: {
  path: string;
  headline: string;
  description: string;
  updated: string;
  lang: string;
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    inLanguage: input.lang,
    dateModified: input.updated,
    mainEntityOfPage: absoluteUrl(input.path),
    author: { "@id": absoluteUrl("/#organization") },
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}

/** Product with one offer in the page's market currency. Not output for sample products. */
export function productLd(input: {
  path: string;
  name: string;
  description: string;
  image: string;
  sku: string;
  priceMinor: number;
  currency: string;
  inStock: boolean;
  lang: string;
  shippingCountry: string;
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    image: absoluteUrl(input.image),
    sku: input.sku,
    inLanguage: input.lang,
    brand: { "@type": "Brand", name: SITE_NAME },
    url: absoluteUrl(input.path),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(input.path),
      price: (input.priceMinor / 100).toFixed(2),
      priceCurrency: input.currency,
      availability: input.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absoluteUrl("/#organization") },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: input.shippingCountry },
      },
    },
  };
}

export function collectionLd(input: {
  path: string;
  name: string;
  description: string;
  lang: string;
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    inLanguage: input.lang,
    url: absoluteUrl(input.path),
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
  };
}
