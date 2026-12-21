"use server";

// Who has the canvas open: the page's heartbeat. It says the viewer is here, on which page, and
// whether their tab is in the background. Reading everyone back is the page's own refresh.

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { markPresent } from "@/lib/presence";

const canvasId = z.uuid();
// The same rule as a page's key in canvas.json (lib/mcp/tools.ts).
const pageKey = z.string().regex(/^[a-z0-9][a-z0-9-]{0,47}$/).nullable();
const tabId = z.string().regex(/^[A-Za-z0-9_-]{8,40}$/);

export async function heartbeat(canvas: string, tab: string, page: string | null, idle: boolean): Promise<void> {
  const viewer = await requireUser();
  await markPresent(canvasId.parse(canvas), viewer.userId, tabId.parse(tab), pageKey.parse(page), z.boolean().parse(idle));
}
