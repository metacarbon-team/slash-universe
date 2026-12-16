"use server";

// What the canvas's Links editor writes: the whole list of its links. A Builder and up, on a canvas
// that isn't archived. It checks the role first, like every action, and refreshes the page.

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { canvasLinksInput, getCanvas, setCanvasLinks } from "@/lib/canvases";
import { hasRole } from "@/lib/roles";

export type LinksResult = { ok: true } | { ok: false; problem: string };

const input = z.object({ canvasId: z.uuid(), links: canvasLinksInput });

export async function saveLinks(value: z.input<typeof input>): Promise<LinksResult> {
  const viewer = await requireUser();
  if (!hasRole(viewer.role, "builder")) return { ok: false, problem: "Only a Builder or an Admin changes a canvas's links." };
  const parsed = input.safeParse(value);
  if (!parsed.success) return { ok: false, problem: "Each link needs a full https address, like https://linear.app/…, and a label of 80 characters at most. Up to 10 links." };
  const canvas = await getCanvas(parsed.data.canvasId);
  if (!canvas) return { ok: false, problem: "This canvas isn't there any more." };
  if (canvas.archivedAt) return { ok: false, problem: "This canvas is archived, so it takes no more changes." };
  await setCanvasLinks(canvas, parsed.data.links, { userId: viewer.userId, via: "app" });
  refresh();
  return { ok: true };
}
