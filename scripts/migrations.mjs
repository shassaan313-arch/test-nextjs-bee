// Applies drizzle/*.sql in name order, once each, recording them in
// "_migration". Shared by the dev server (embedded PGlite) and
// scripts/db-migrate.mjs (Neon in production).
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * @param {{ exec: (sql: string) => Promise<unknown>, query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }} client
 * @param {string} [dir] folder holding the .sql files
 * @returns {Promise<string[]>} names of the migrations applied now
 */
export async function applyMigrations(client, dir = path.join(process.cwd(), "drizzle")) {
  await client.exec(
    `CREATE TABLE IF NOT EXISTS "_migration" ("name" text PRIMARY KEY, "applied_at" timestamptz NOT NULL DEFAULT now())`,
  );
  const done = new Set((await client.query(`SELECT "name" FROM "_migration"`)).rows.map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  const applied = [];
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(dir, file), "utf8");
    await client.exec("BEGIN");
    try {
      await client.exec(sql);
      await client.query(`INSERT INTO "_migration" ("name") VALUES ($1)`, [file]);
      await client.exec("COMMIT");
    } catch (err) {
      await client.exec("ROLLBACK");
      throw new Error(`Migration ${file} failed: ${err instanceof Error ? err.message : err}`);
    }
    applied.push(file);
  }
  return applied;
}
