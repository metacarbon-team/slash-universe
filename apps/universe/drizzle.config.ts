// drizzle-kit: `pnpm db:generate` writes a migration from db/schema.ts. It needs
// no database. Migrations are applied by scripts/db-migrate.mjs during the build.

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  strict: true,
});
