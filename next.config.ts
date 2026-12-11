import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
