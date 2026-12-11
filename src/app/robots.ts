import type { MetadataRoute } from "next";
import { sitemapIds } from "@/lib/geo";
import { MARKET_CODES } from "@/lib/markets";
import { absoluteUrl } from "@/lib/site";

/**
 * Open to all crawlers, including AI search crawlers (OAI-SearchBot,
 * PerplexityBot, Claude-SearchBot and others). To opt out of AI training
 * only, add rules here for GPTBot, ClaudeBot and Google-Extended.
 * Accounts, bag, checkout and the portals are private and kept out.
 */
export default function robots(): MetadataRoute.Robots {
  const privatePaths = MARKET_CODES.flatMap((m) => [`/${m}/account/`, `/${m}/cart/`, `/${m}/checkout/`]);
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [...privatePaths, "/admin/", "/manufacturer/", "/api/"] }],
    sitemap: sitemapIds().map((id) => absoluteUrl(`/sitemap/${id}.xml`)),
  };
}
