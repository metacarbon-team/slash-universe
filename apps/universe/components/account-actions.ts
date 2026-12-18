"use server";

// The account box's MCP status, read again while a page is open.

import { requireUser } from "@/lib/auth";
import { getMcpStatus, type McpStatus } from "@/lib/mcp-status";

/** The viewer's own MCP status: no one else's can be asked for. */
export async function refreshMcpStatus(): Promise<McpStatus> {
  const viewer = await requireUser();
  return getMcpStatus(viewer.userId);
}
