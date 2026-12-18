// Whether a person's Claude is using Slash Universe, for the account box. The
// MCP route records each verified request; the account menu reads it back.
//
// "Active" means a request in the last few minutes, nothing more: Claude only
// calls when it starts a session or uses a tool, and there's no way to ask
// whether a quiet connector is still there.

import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

/** How recent a request must be for the status to show as active. */
export const ACTIVE_FOR = 15 * 60_000;

/** At most one write per client per instance in this long. Last seen is to the minute at best. */
const WRITE_EVERY = 60_000;
const written = new Map<string, number>();

/** Record a verified MCP request. Never throws: a failed write mustn't fail Claude's request. */
export async function recordClaudeUse(userId: string, clientId: string | null) {
  const client = clientId || "unknown";
  const key = `${userId}\n${client}`;
  const now = Date.now();
  if (now - (written.get(key) ?? 0) < WRITE_EVERY) return;
  written.set(key, now);
  try {
    await getDb()
      .insert(schema.claudeClients)
      .values({ userId, clientId: client })
      .onConflictDoUpdate({ target: [schema.claudeClients.userId, schema.claudeClients.clientId], set: { lastSeenAt: sql`now()` } });
  } catch (error) {
    written.delete(key);
    console.error("Couldn't record Claude's last use", error);
  }
}

export type ClaudeStatus = {
  /** When any of the person's Claude clients last called, as epoch ms; null for never. */
  lastSeen: number | null;
  /** How many Claude clients have ever called as them. */
  clients: number;
  /** When this was read, as epoch ms, so the page's first render agrees with the server's. */
  checkedAt: number;
};

/** The person's Claude status. */
export async function getClaudeStatus(userId: string): Promise<ClaudeStatus> {
  const [row] = await getDb()
    .select({ lastSeen: sql<Date | null>`max(${schema.claudeClients.lastSeenAt})`, clients: sql<number>`count(*)::int` })
    .from(schema.claudeClients)
    .where(eq(schema.claudeClients.userId, userId));
  const lastSeen = row?.lastSeen ? new Date(row.lastSeen).getTime() : null;
  return { lastSeen, clients: row?.clients ?? 0, checkedAt: Date.now() };
}
