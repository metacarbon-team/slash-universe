#!/usr/bin/env node
// Applies the committed migrations in db/migrations to Neon, in one
// transaction, through the unpooled connection.
//
//   node scripts/db-migrate.mjs --build   what the build runs: Vercel Preview only
//   pnpm db:migrate                       by hand, with DATABASE_URL_UNPOOLED set
//
// Neon gives each preview deployment its own database branch, so a preview
// migrates its own branch as it builds. Production isn't migrated automatically
// yet: that waits until the schema settles and a release step exists.

import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { fileURLToPath } from "node:url";

const duringBuild = process.argv.includes("--build");
const env = process.env.VERCEL_ENV;

if (duringBuild && env !== "preview") {
  console.log(
    env === "production"
      ? "db: production isn't migrated during the build yet; skipping"
      : "db: migrations run during Vercel Preview builds only; skipping (pnpm db:migrate runs them by hand)",
  );
  process.exit(0);
}

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  console.error("db: DATABASE_URL_UNPOOLED isn't set. On Vercel, connect Neon to this environment; by hand, set it first.");
  process.exit(1);
}

const pool = new Pool({ connectionString: url });
try {
  const started = Date.now();
  await migrate(drizzle({ client: pool }), {
    migrationsFolder: fileURLToPath(new URL("../db/migrations", import.meta.url)),
  });
  console.log(`db: migrations applied in ${Date.now() - started} ms`);
} catch (error) {
  console.error("db: migration failed");
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
