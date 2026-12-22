"use server";

// What a canvas's frames ask the server for. Each checks the role first, like every action.
//
//   loadFrame      the signed links a frame loads, made when it mounts or plays
//   reportRender   what the frames found in the draft: render errors and flows, for Claude to read.
//                  Builders and up only: Claude reads the report, and it decides the draft's frames.

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getDraft, getVersion, recordRenderReport } from "@/lib/drafts";
import { frameSource, type FrameSource } from "@/lib/prototypes/frame";
import { hasRole } from "@/lib/roles";

const canvasId = z.uuid();

export async function loadFrame(canvas: string, version: number | null): Promise<FrameSource | { problem: string }> {
  await requireUser();
  const id = canvasId.parse(canvas);
  const found = version === null ? await getDraft(id) : await getVersion(id, z.number().int().positive().parse(version));
  if (!found) return { problem: version === null ? "This canvas has no draft." : `This canvas has no version ${version}.` };
  return frameSource(id, found);
}

const report = z.object({
  errors: z.array(z.object({ phase: z.string().max(20), file: z.string().max(200).nullable(), message: z.string().max(2000) })).max(50),
  flows: z
    .array(
      z.object({
        file: z.string().max(200),
        title: z.string().max(200),
        steps: z.array(z.object({ key: z.string().max(100), title: z.string().max(200), route: z.string().max(300), note: z.string().max(500).optional() })).max(50),
      }),
    )
    // As many as recordRenderReport keeps: a components page has two or more for each component.
    .max(120),
});

export async function reportRender(canvas: string, revision: string, found: z.infer<typeof report>): Promise<boolean> {
  const viewer = await requireUser();
  // A Reviewer's page doesn't send reports (CanvasData.reportsRenders); refuse one that does.
  if (!hasRole(viewer.role, "builder")) return false;
  return recordRenderReport(canvasId.parse(canvas), z.string().regex(/^[0-9a-f]{16}$/).parse(revision), report.parse(found));
}
