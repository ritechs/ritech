/**
 * Applies pending SQL migrations from ./migrations. Run as its own deployment
 * step, before the new API version starts — never at app boot.
 *
 *   node dist/migrate.js
 */
import path from "node:path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb, createPool } from "./client.js";
import { loadEnv } from "./env.js";

loadEnv();
const url = process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;
if (!url) {
  console.error("Set MIGRATION_DATABASE_URL (or DATABASE_URL) in apps/api/.env, or pass it on the command line.");
  process.exit(1);
}

// No statement timeout: a migration over a large table can take minutes.
const pool = createPool({ url, max: 1, ssl: process.env.DATABASE_SSL === "true", applicationName: "ritechs-migrate", statementTimeoutMs: 0 });
try {
  // Held until the pool closes, so two deploys cannot migrate at the same time.
  await pool.query("SELECT pg_advisory_lock(727274)");
  await migrate(createDb(pool), { migrationsFolder: path.resolve(import.meta.dirname, "../migrations") });
  console.log("Migrations applied.");
} finally {
  await pool.end();
}
