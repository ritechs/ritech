/** Recreates the test database schema from the migrations before the run. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

export const TEST_DB = process.env.TEST_DATABASE_URL ?? "postgres://ritechs:ritechs@127.0.0.1:5432/ritechs_test";

/**
 * This file drops every schema before the suite runs, so the one thing that
 * must never happen is pointing it at a real database. The default is safe,
 * but TEST_DATABASE_URL is an environment variable: a stray value in a shell,
 * a CI secret pasted into the wrong name, or a copied .env is all it takes.
 *
 * So the name has to say it is disposable. Checking the name is not a security
 * boundary — the real one is a database that only the test role can reach —
 * but it stops the accident this file is one typo away from.
 */
const TEST_NAME = /(^|[_-])test(ing)?([_-]|$)|^test/i;

function assertDisposable(url: string) {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("TEST_DATABASE_URL is not a valid connection URL.");
  }
  const name = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!name) throw new Error("TEST_DATABASE_URL names no database.");
  if (!TEST_NAME.test(name)) {
    throw new Error(
      `Refusing to reset "${name}": the test setup drops every schema, and this database is not named as a test database.\n` +
        `Point TEST_DATABASE_URL at a disposable database whose name contains "test" (for example ritechs_test), ideally owned by a role that can reach nothing else.`,
    );
  }
}

export default async function setup() {
  assertDisposable(TEST_DB);
  const pool = new pg.Pool({ connectionString: TEST_DB, max: 1 });
  await pool.query("DROP SCHEMA IF EXISTS public CASCADE; DROP SCHEMA IF EXISTS drizzle CASCADE; CREATE SCHEMA public;");
  const here = path.dirname(fileURLToPath(import.meta.url));
  await migrate(drizzle({ client: pool }), { migrationsFolder: path.resolve(here, "../../../packages/db/migrations") });
  await pool.end();
}
