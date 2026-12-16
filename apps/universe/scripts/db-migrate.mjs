#!/usr/bin/env node
// Applies the committed migrations in db/migrations to Neon, in one
// transaction, through the unpooled connection.
//
//   node scripts/db-migrate.mjs --build   what the build runs: Vercel Preview and Production
//   pnpm db:migrate                       by hand, with DATABASE_URL_UNPOOLED set
//
// Neon gives each preview deployment its own database branch, so a preview
// migrates its own branch as it builds; a production build migrates production's
// database. The migrations run in one transaction, and one that fails fails the
// build, so the live deployment stays on the version that works.

import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { fileURLToPath } from "node:url";

const duringBuild = process.argv.includes("--build");
const env = process.env.VERCEL_ENV;

if (duringBuild && env !== "preview" && env !== "production") {
  console.log("db: migrations run during Vercel Preview and Production builds only; skipping (pnpm db:migrate runs them by hand)");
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
