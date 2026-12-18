"use server";

// The account box's Claude status, read again while a page is open.

import { requireUser } from "@/lib/auth";
import { getClaudeStatus, type ClaudeStatus } from "@/lib/claude-status";

/** The viewer's own Claude status: no one else's can be asked for. */
export async function refreshClaudeStatus(): Promise<ClaudeStatus> {
  const viewer = await requireUser();
  return getClaudeStatus(viewer.userId);
}
