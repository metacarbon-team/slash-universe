// The database, over Neon's HTTP driver: one round trip per query, no pool to
// manage in a serverless function. A write and its activity row go in one
// `db.batch([...])`, which Neon runs as a single transaction.

import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let instance: NeonHttpDatabase<typeof schema> | undefined;

/** The database. Throws when DATABASE_URL isn't set, so a missing connection fails loudly. */
export function getDb() {
  if (!instance) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL isn't set. Connect Neon to this Vercel environment.");
    instance = drizzle({ client: neon(url), schema });
  }
  return instance;
}

export { schema };
