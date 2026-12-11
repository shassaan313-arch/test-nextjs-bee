# Beekeeping Direct

Multi-market beekeeping store front for beekeepingdirect.com, built with Next.js 16.5 (App Router, Cache Components).

## Run it

```bash
npm install      # also runs scripts/setup-swc-wasm.mjs (see "Windows note")
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Structure

| Path | What it is |
| --- | --- |
| `src/app/(picker)/` | Country picker at `/`, the hreflang `x-default` page |
| `src/app/[market]/` | One folder per market: `en-gb`, `en-us`, `de`, `fr`, `en-ie` |
| `src/app/[market]/[...slug]/` | Keyword pages and location pages, resolved from content data |
| `src/app/sitemap.ts` | One sitemap per market: `/sitemap/en-gb.xml` etc. |
| `src/app/robots.ts` | robots.txt |
| `src/content/pages/` | Copy for the 5 keyword pages, in English, German and French |
| `src/content/locations.ts` | Region and city pages per market |
| `src/lib/markets.ts` | Market settings: hreflang, language, currency |
| `src/lib/routes.ts` | URL building, hreflang alternates, path resolution |
| `src/lib/seo.ts` | Metadata (canonical, hreflang, robots) and JSON-LD |
| `src/lib/i18n.ts` | Interface text per language |

## Content

- **Keyword pages**: edit `src/content/pages/*.ts`. Each page has an answer-first opening, sections (paragraphs, lists, tables, cited links) and FAQs. `{country}` is replaced per market. Per-market title changes go in `overrides`.
- **Location pages**: add places to `src/content/locations.ts`. A location is served with `noindex` and left out of the sitemap until it has `local` content, so thin pages never reach Google. Only add local content from checked sources.

## Windows note

On this machine Windows Smart App Control blocks native `.node` binaries. So:

- `dev` and `build` use `--webpack` with Next's WebAssembly compiler (`@next/swc-wasm-nodejs`).
- `scripts/setup-swc-wasm.mjs` runs after every install. It copies the wasm compiler to where Next looks for it and fixes Next's error printing under wasm.
- Styling is plain CSS (`src/app/globals.css`) because Tailwind v4's native engine is blocked too.

With Smart App Control off, you can remove `--webpack`, the postinstall script and `@next/swc-wasm-nodejs`.

## Deploy to Cloudflare Workers (free)

The site runs on Cloudflare Workers via the OpenNext adapter (`@opennextjs/cloudflare`), not Cloudflare Pages. The old Pages build (`npx @cloudflare/next-on-pages`) is deprecated and fails after `next build` with an `EISDIR ... prerender-fallback` error, so do not use it.

1. No R2 bucket is needed: the OpenNext config now uses the default cache, exactly like the working test-nextjs-bee template. Do not create a bucket and do not add an R2 subscription.
2. Set these in the Cloudflare dashboard (Workers > bee-project > Settings > Variables and secrets). Nothing secret is stored in this repo.
   - `DATABASE_URL` (secret, required at build AND runtime) - Neon Postgres URL. The build prerenders the live catalogue, so without it the build has no products. The local PGlite database cannot run on Workers.
   - `BETTER_AUTH_SECRET` (secret) - generate a random secret.
   - `BETTER_AUTH_URL` (variable) - the public URL of the site. Placeholder: https://bee-project.pages.dev - update it to the real Worker URL after the first deploy, because a Worker does not use a `pages.dev` address.
   - `NEXT_PUBLIC_SITE_URL` (variable) - same public URL, for canonical and sitemap URLs. Defaults to https://beekeepingdirect.com if unset.
   - `ADMIN_EMAILS` (variable, optional) - comma-separated admin emails.
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (secrets, optional) - only if card checkout is wanted; checkout is disabled without them.
3. Apply the database migrations to Neon first (`npm run db:migrate` with DATABASE_URL set, from a machine - not in Cloudflare).
4. Deploy: `npm run deploy` (builds with OpenNext, then `wrangler deploy`). Or connect the GitHub repo to the Worker in the Cloudflare dashboard and let it build on every push to `main` (build command `npm run deploy`, NOT `npx @cloudflare/next-on-pages`).

Notes:
- The live URL will be a `*.workers.dev` address (or a custom domain), not `bee-project.pages.dev` - that address belongs to the old Pages project.
- The Worker runs on the free plan, so the compressed bundle must stay under 3 MiB; if a deploy fails on size, that is the limit to fix, not a reason to pay.
- `package-lock.json` was not regenerated with this change (no local install was run), so the first Cloudflare build must use `npm install`, not `npm ci`, or the lockfile must be regenerated locally and committed.
