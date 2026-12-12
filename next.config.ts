import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Cache Components disabled on Cloudflare Workers: the incremental-cache
  // get during page rendering hangs and the Worker returns Error 1101.
  // Pages render dynamically from Neon instead. partialPrefetching removed.
  cacheComponents: false,
  // URLs end in a slash, e.g. /en-gb/bee-suits/, as in the SEO plan.
  trailingSlash: true,
  // Location pages and sitemaps read GeoNames data from data/geo at runtime.
  outputFileTracingIncludes: { "/*": ["./data/geo/**/*.json"] },
  // Photos are pre-sized in public/images; the loader picks the right file.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 960, 1600],
    imageSizes: [320],
  },
};

export default nextConfig;

// Lets `next dev` use the Cloudflare bindings from wrangler.jsonc.
// No-op in production builds.
initOpenNextCloudflareForDev();
