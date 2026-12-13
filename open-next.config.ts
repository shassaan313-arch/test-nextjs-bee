import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
	// Read-only Workers Static Assets incremental cache; revalidation is not supported.
	// See https://opennext.js.org/cloudflare/caching for more details
	incrementalCache: staticAssetsIncrementalCache,
});
