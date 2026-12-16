/**
 * Read-only check of whichever database DATABASE_URL points at.
 *
 * Throwaway diagnostic — delete it when we are done. It writes nothing:
 * only SELECTs, so it is safe to run against any database.
 *
 *   node packages/db/diagnose.mjs
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const loaded = [];
for (const rel of ["apps/api/.env", ".env"]) {
  const file = path.join(ROOT, rel);
  if (existsSync(file)) {
    process.loadEnvFile(file);
    loaded.push(rel);
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("No DATABASE_URL.");
  process.exit(1);
}

const parsed = new URL(url);
console.log("env files read :", loaded.join(", ") || "none");
console.log("host           :", parsed.host);
console.log("database       :", parsed.pathname.replace(/^\//, ""));
console.log("user           :", parsed.username);
console.log("");

const pool = new pg.Pool({ connectionString: url, max: 1 });
const q = async (sql, params = []) => (await pool.query(sql, params)).rows;

try {
  // Which drizzle bookkeeping tables exist, and what is in them.
  const tables = await q(`
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_name LIKE '%drizzle%'
    ORDER BY table_schema, table_name`);
  console.log("drizzle tables :", tables.map((t) => `${t.table_schema}.${t.table_name}`).join(", ") || "none");

  for (const t of tables) {
    const cols = await q(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position`,
      [t.table_schema, t.table_name],
    );
    const names = cols.map((c) => c.column_name);
    console.log(`\n-- ${t.table_schema}.${t.table_name} (${names.join(", ")})`);
    const rows = await q(`SELECT * FROM "${t.table_schema}"."${t.table_name}" ORDER BY 1 LIMIT 50`);
    for (const r of rows) {
      const shown = Object.fromEntries(
        Object.entries(r).map(([k, v]) => [k, typeof v === "string" && v.length > 40 ? v.slice(0, 40) + "…" : v]),
      );
      console.log("  ", JSON.stringify(shown));
    }
    console.log(`   (${rows.length} row${rows.length === 1 ? "" : "s"})`);
  }

  // How far behind the schema is: a column from each recent migration.
  console.log("\nschema markers");
  const marker = async (label, sql) => {
    const [row] = await q(sql);
    console.log(`  ${label.padEnd(34)} ${row.present ? "yes" : "NO"}`);
  };
  const hasCol = (table, col) => `SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = '${table}' AND column_name = '${col}') AS present`;
  const hasTable = (table) => `SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = '${table}') AS present`;

  await marker("conferences.spotlight_order (30 Nov)", hasCol("conferences", "spotlight_order"));
  await marker("committee photos (30 Nov)", hasCol("conference_committee", "photo_id"));
  await marker("conference_editors (4 Dec)", hasTable("conference_editors"));
  await marker("team_members (6 Dec)", hasTable("team_members"));
  await marker("products (16 Dec)", hasTable("products"));

  // Is there anything in here worth keeping?
  console.log("\nrow counts");
  for (const t of ["user", "member_profiles", "conferences", "news_posts", "publications", "media", "registrations"]) {
    const [exists] = await q(hasTable(t));
    if (!exists.present) {
      console.log(`  ${t.padEnd(18)} (no such table)`);
      continue;
    }
    const [row] = await q(`SELECT count(*)::int AS n FROM "${t}"`);
    console.log(`  ${t.padEnd(18)} ${row.n}`);
  }
} catch (err) {
  console.error("\nFailed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
