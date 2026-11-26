import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit runs from packages/db and loads this file with its own TypeScript
// loader, so it cannot share src/env.ts. Keep this list in the same order as
// ENV_FILES there: apps/api/.env first, then the repository root .env.
// Variables already set in the environment are left untouched.
for (const file of ["../../apps/api/.env", "../../.env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/index.ts",
  out: "./migrations",
  dbCredentials: { url: process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL ?? "postgres://ritechs:ritechs@127.0.0.1:5432/ritechs" },
  strict: true,
  verbose: true,
});
