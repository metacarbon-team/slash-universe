"use server";

// Who has the canvas open: the page's heartbeat. It says the viewer is here, on which page, and
// whether their tab is in the background. Reading everyone back is the page's own refresh.

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { markPresent } from "@/lib/presence";

const canvasId = z.uuid();
const pageKey = z.string().regex(/^[a-z0-9-]{1,40}$/).nullable();

export async function heartbeat(canvas: string, page: string | null, idle: boolean): Promise<void> {
  const viewer = await requireUser();
  await markPresent(canvasId.parse(canvas), viewer.userId, pageKey.parse(page), z.boolean().parse(idle));
}
