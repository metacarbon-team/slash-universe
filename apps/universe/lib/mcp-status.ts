// Whether a person's AI client is using Slash Universe over MCP, for the
// account box. The MCP route records each verified request; the account menu
// reads it back. Any MCP client counts: Claude, Codex, Cursor, Gemini CLI, …
//
// "Active" means a request in the last few minutes, nothing more: a client only
// calls when it starts a session or uses a tool, and there's no way to ask
// whether a quiet connector is still there.

import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

/** At most one write per client per instance in this long, unless it names itself. Last seen is to the minute at best. */
const WRITE_EVERY = 60_000;
const written = new Map<string, number>();

/**
 * Record a verified MCP request. `clientName` is what the client calls itself in
 * an initialize request, like claude-code; other requests pass null and keep
 * the name already stored. Never throws: a failed write mustn't fail the request.
 */
export async function recordMcpUse(userId: string, clientId: string | null, name: string | null) {
  const client = clientId || "unknown";
  // A blank name says nothing: keep the one already stored.
  const clientName = name?.trim() || null;
  const key = `${userId}\n${client}`;
  const now = Date.now();
  // Forget clients that haven't called for a while, so the map stays small on a long-lived instance.
  if (written.size > 500) for (const [k, at] of written) if (now - at >= WRITE_EVERY) written.delete(k);
  if (!clientName && now - (written.get(key) ?? 0) < WRITE_EVERY) return;
  written.set(key, now);
  const t = schema.mcpClients;
  try {
    await getDb()
      .insert(t)
      .values({ userId, clientId: client, clientName })
      .onConflictDoUpdate({
        target: [t.userId, t.clientId],
        set: { lastSeenAt: sql`now()`, clientName: sql`coalesce(excluded.client_name, ${t.clientName})` },
      });
  } catch (error) {
    written.delete(key);
    console.error("Couldn't record the MCP client's last use", error);
  }
}

export type McpStatus = {
  /** When any of the person's clients last called, as epoch ms; null for never. */
  lastSeen: number | null;
  /** The client that called last, as people know it, like Claude Code; null when it never said. */
  lastClient: string | null;
  /** When this was read, as epoch ms, so the page's first render agrees with the server's. */
  checkedAt: number;
};

/** The person's MCP status. */
export async function getMcpStatus(userId: string): Promise<McpStatus> {
  const t = schema.mcpClients;
  const [row] = await getDb()
    .select({ lastSeen: t.lastSeenAt, clientName: t.clientName })
    .from(t)
    .where(eq(t.userId, userId))
    .orderBy(desc(t.lastSeenAt))
    .limit(1);
  return { lastSeen: row ? row.lastSeen.getTime() : null, lastClient: clientLabel(row?.clientName ?? null), checkedAt: Date.now() };
}

/** Names clients send in clientInfo.name, and what people call them. Anything else shows as it came. */
const CLIENT_LABELS: [RegExp, string][] = [
  [/^claude-code/i, "Claude Code"],
  [/^claude/i, "Claude"],
  [/codex/i, "Codex"],
  [/gemini/i, "Gemini CLI"],
  [/cursor/i, "Cursor"],
  [/windsurf/i, "Windsurf"],
  [/^(vscode|visual studio code)/i, "VS Code"],
  [/chatgpt|openai/i, "ChatGPT"],
];

export function clientLabel(name: string | null): string | null {
  const trimmed = name?.trim().slice(0, 40);
  if (!trimmed) return null;
  return CLIENT_LABELS.find(([pattern]) => pattern.test(trimmed))?.[1] ?? trimmed;
}
