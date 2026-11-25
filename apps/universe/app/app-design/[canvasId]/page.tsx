// One canvas: its draft's prototype, played in a sandboxed frame, and a frame per flow step. The
// page's data is records only, refreshed every few seconds so Claude's writes show up; the frames'
// signed links come from a server action, never from here.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getCanvas } from "@/lib/canvases";
import { getDraft, listDraftFiles, missingImports, revisionOf } from "@/lib/drafts";
import { latestPins, missingRuntime } from "@/lib/prototypes/runtimes";
import { CanvasView, type CanvasData } from "./canvas-view";

export async function generateMetadata({ params }: PageProps<"/app-design/[canvasId]">): Promise<Metadata> {
  const { canvasId } = await params;
  const canvas = z.uuid().safeParse(canvasId).success ? await getCanvas(canvasId) : null;
  return { title: canvas ? `${canvas.title} · App design` : "App design" };
}

export default async function CanvasPage({ params }: PageProps<"/app-design/[canvasId]">) {
  await requireUser();
  const { canvasId } = await params;
  if (!z.uuid().safeParse(canvasId).success) notFound();
  const canvas = await getCanvas(canvasId);
  if (!canvas) notFound();

  const draft = await getDraft(canvasId);
  const files = draft ? await listDraftFiles(draft.id) : [];
  const pins = draft ? latestPins(draft.system) : null;
  const revision = files.length && pins ? revisionOf(files, pins) : null;
  const report = draft?.renderReport ?? null;

  const data: CanvasData = {
    id: canvas.id,
    title: canvas.title,
    description: canvas.description,
    draft: draft
      ? {
          number: draft.number,
          system: draft.system,
          systemVersion: pins?.system.version ?? null,
          revision,
          files: files.map((f) => f.path),
          missingImports: missingImports(files),
          structure: draft.structure,
          problem: pins ? null : missingRuntime(draft.system),
          report: report && revision && report.revision === revision ? { at: report.at, errors: report.errors, flows: report.flows } : null,
        }
      : null,
    published: canvas.versions.filter((v) => v.status === "published").map((v) => ({ number: v.number, systemVersion: v.systemVersion })),
  };

  return <CanvasView data={data} />;
}
