// Usage: npm run db:migrate
// With DATABASE_URL set (Neon), migrates that database; otherwise the local
// embedded database in .data/pglite (stop the dev server first: PGlite
// allows one process at a time).
import { applyMigrations } from "./migrations.mjs";

const url = process.env.DATABASE_URL;

if (url) {
  const { Pool } = await import("@neondatabase/serverless");
  const pool = new Pool({ connectionString: url });
  const client = await pool.connect();
  try {
    const applied = await applyMigrations({
      exec: (sql) => client.query(sql),
      query: (sql, params) => client.query(sql, params),
    });
    console.log(applied.length ? `Applied: ${applied.join(", ")}` : "Database is up to date.");
  } finally {
    client.release();
    await pool.end();
  }
} else {
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(".data", { recursive: true });
  const db = await PGlite.create(".data/pglite");
  const applied = await applyMigrations(db);
  console.log(applied.length ? `Applied (local): ${applied.join(", ")}` : "Local database is up to date.");
  await db.close();
}
