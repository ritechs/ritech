/**
 * Applies pending SQL migrations from ./migrations. The API image runs it first,
 * in its own process, and starts the API only if it succeeds (apps/api/Dockerfile);
 * the API process itself never migrates.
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
