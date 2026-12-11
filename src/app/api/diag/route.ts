import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";

// Temporary diagnostic endpoint (remove after debugging the homepage 500).
// Reports runtime env visibility and runs a plain drizzle query plus the
// homepage's catalogue query, so we can tell a DB failure from a render/cache failure.
export async function GET() {
  const env = {
    DATABASE_URL: process.env.DATABASE_URL ? "set" : "missing",
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "missing",
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ? "set" : "missing",
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? "missing",
  };
  const out: Record<string, unknown> = { env };
  try {
    const rows = await db.execute(sql`select 1 as one`);
    out.dbQuery = { ok: true, rows };
  } catch (e) {
    out.dbQuery = {
      ok: false,
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? (e.stack ?? "").slice(0, 1500) : "",
    };
  }
  try {
    const { catalogueFor } = await import("@/lib/catalogue");
    const featured = await catalogueFor("bee-suits");
    out.catalogue = { ok: true, count: featured.length };
  } catch (e) {
    out.catalogue = {
      ok: false,
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? (e.stack ?? "").slice(0, 1500) : "",
    };
  }
  return NextResponse.json(out);
}
