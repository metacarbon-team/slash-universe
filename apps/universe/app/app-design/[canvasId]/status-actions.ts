"use server";

// What the canvas's status and assignee pickers write. A Builder and up, on a canvas that isn't
// archived. Each checks the role first, like every action, and refreshes the page.

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser, type Viewer } from "@/lib/auth";
import type { Canvas } from "@/db/schema";
import { canvasStatusInput, getCanvas, setCanvasAssignee, setCanvasStatus, type Actor } from "@/lib/canvases";
import { findAssignable } from "@/lib/members";
import { hasRole } from "@/lib/roles";

export type StatusResult = { ok: true } | { ok: false; problem: string };

type Editable = { problem: string } | { problem?: undefined; canvas: Canvas; actor: Actor };

/** The canvas, when the viewer may change it, or why not. */
async function editable(viewer: Viewer, canvasId: string): Promise<Editable> {
  if (!hasRole(viewer.role, "builder")) return { problem: "Only a Builder or an Admin changes a canvas's status and assignee." };
  const id = z.uuid().safeParse(canvasId);
  const canvas = id.success ? await getCanvas(id.data) : null;
  if (!canvas) return { problem: "This canvas isn't there any more." };
  if (canvas.archivedAt) return { problem: "This canvas is archived, so it takes no more changes." };
  return { canvas, actor: { userId: viewer.userId, via: "app" as const } };
}

export async function saveStatus(canvasId: string, status: string): Promise<StatusResult> {
  const viewer = await requireUser();
  const found = await editable(viewer, canvasId);
  if (found.problem !== undefined) return { ok: false, problem: found.problem };
  const parsed = canvasStatusInput.safeParse(status);
  if (!parsed.success) return { ok: false, problem: "That isn't a status a canvas can have." };
  if (parsed.data !== found.canvas.status) await setCanvasStatus(found.canvas, parsed.data, found.actor);
  refresh();
  return { ok: true };
}

export async function saveAssignee(canvasId: string, assigneeId: string | null): Promise<StatusResult> {
  const viewer = await requireUser();
  const found = await editable(viewer, canvasId);
  if (found.problem !== undefined) return { ok: false, problem: found.problem };
  if (assigneeId !== null) {
    const person = await findAssignable(assigneeId);
    if (!person || person.id !== assigneeId) return { ok: false, problem: "Only someone with access to Slash Universe can be assigned." };
  }
  if (assigneeId !== found.canvas.assigneeId) await setCanvasAssignee(found.canvas, assigneeId, found.actor);
  refresh();
  return { ok: true };
}
