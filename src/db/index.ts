import "server-only";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

/**
 * Database access. Production (including Cloudflare Workers): Neon Postgres
 * (DATABASE_URL). There is no local-database fallback any more:
 *
 * The old fallback used embedded PGlite, which cannot run on Cloudflare
 * Workers - it needs a writable filesystem (`.data/pglite`) and loads a
 * WASM Postgres binary from node_modules, neither of which exists in a
 * Worker. It also pulled a `node:fs` migration helper
 * (`scripts/migrations.mjs`) into the server bundle, and the
 * `serverExternalPackages` entry for PGlite in next.config.ts.
 *
 * Local development now also requires DATABASE_URL (point it at Neon, or at
 * any Postgres URL). The manual migration script (`npm run db:migrate`)
 * still supports a local PGlite database from a Node shell, but the running
 * site no longer does.
 *
 * DATABASE_URL must be set at BUILD time as well as at runtime: the build
 * prerenders the live catalogue, so without it the build has no products.
 */

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is required. The local embedded PGlite database cannot run on Cloudflare Workers (no filesystem, no WASM Postgres). Set DATABASE_URL to your Neon Postgres URL.",
    );
  }
  return drizzleNeon({ connection: url, schema });
}

type Db = ReturnType<typeof create>;

// One client per process, kept across dev hot reloads.
const g = globalThis as unknown as { __beeDb?: Db };

function real(): Db {
  return (g.__beeDb ??= create());
}

/**
 * Opened on first use, not at import: build workers import this module for
 * every page.
 */
export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    const target = real();
    const value = Reflect.get(target, prop, target);
    return typeof value === "function" ? value.bind(target) : value;
  },
});

/** No-op once the database is reachable. Throws when DATABASE_URL is missing. */
export async function dbReady(): Promise<void> {
  // Throws with a clear message when DATABASE_URL is not set.
  real();
}

export { schema };
