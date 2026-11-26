/**
 * Loads the project's `.env` files for the database command-line tools
 * (migrate, seed, drizzle-kit).
 *
 * `apps/api/.env` is read first and the repository root `.env` after it, for
 * anything that file did not define. Variables already present in the
 * environment are left alone, which is what production relies on: Docker,
 * Dokploy and CI pass them in directly and ship no `.env` file at all.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Read in this order; the first file to define a variable sets it. */
const ENV_FILES = ["apps/api/.env", ".env"];

/** This file sits in packages/db/<src|dist>, so the project root is three levels up. */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** @returns the files that were read; empty when there are none, as in production. */
export function loadEnv(): string[] {
  const loaded: string[] = [];
  for (const relative of ENV_FILES) {
    const file = path.join(ROOT, relative);
    if (!existsSync(file)) continue;
    process.loadEnvFile(file);
    loaded.push(file);
  }
  return loaded;
}
