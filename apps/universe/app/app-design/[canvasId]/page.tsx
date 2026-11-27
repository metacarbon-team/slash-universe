// One canvas, as a board of its version's frames. It shows the latest published version, or the
// draft until there is one; ?v=2 picks a published version and ?v=draft the draft. The page's data
// is records only, refreshed every few seconds so Claude's writes show up; the frames' signed links
// come from a server action, never from here.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import type { CanvasVersion } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getCanvas } from "@/lib/canvases";
import { getDraft, getVersion, listDraftFiles, missingImports, revisionOf } from "@/lib/drafts";
import { latestPins, missingRuntime } from "@/lib/prototypes/runtimes";
import { hasRole } from "@/lib/roles";
import { CanvasView, type CanvasData, type ShownVersion } from "./canvas-view";

export async function generateMetadata({ params }: PageProps<"/app-design/[canvasId]">): Promise<Metadata> {
  const { canvasId } = await params;
  const canvas = z.uuid().safeParse(canvasId).success ? await getCanvas(canvasId) : null;
  return { title: canvas ? `${canvas.title} · App design` : "App design" };
}

export default async function CanvasPage({ params, searchParams }: PageProps<"/app-design/[canvasId]">) {
  const viewer = await requireUser();
  const { canvasId } = await params;
  const { v } = await searchParams;
  if (!z.uuid().safeParse(canvasId).success) notFound();
  const canvas = await getCanvas(canvasId);
  if (!canvas) notFound();

  const published = canvas.versions.filter((version) => version.status === "published");
  const asked = typeof v === "string" ? v : null;
  const number = asked && /^\d{1,6}$/.test(asked) ? Number(asked) : null;
  const pick = asked === "draft" ? null : (published.find((p) => p.number === number) ?? published.at(-1) ?? null);

  const version = pick ? await getVersion(canvasId, pick.number) : await getDraft(canvasId);
  const shown = version ? (version.status === "draft" ? await draftShown(version) : publishedShown(version)) : null;

  const data: CanvasData = {
    id: canvas.id,
    title: canvas.title,
    description: canvas.description,
    archivedAt: canvas.archivedAt?.toISOString() ?? null,
    reportsRenders: hasRole(viewer.role, "builder") && !canvas.archivedAt,
    shown,
    versions: canvas.versions.map((row) => ({
      number: row.number,
      status: row.status,
      systemVersion: row.systemVersion,
      at: (row.publishedAt ?? row.updatedAt).toISOString(),
    })),
  };

  return <CanvasView data={data} />;
}

/** The draft follows the latest runtimes this deployment published. */
async function draftShown(draft: CanvasVersion): Promise<ShownVersion> {
  const files = await listDraftFiles(draft.id);
  const pins = latestPins(draft.system);
  const revision = files.length && pins ? revisionOf(files, pins) : null;
  const report = draft.renderReport;
  return {
    status: "draft",
    number: draft.number,
    system: draft.system,
    systemVersion: pins?.system.version ?? null,
    revision,
    files: files.map((f) => f.path),
    missingImports: missingImports(files),
    structure: draft.structure,
    problem: pins ? null : missingRuntime(draft.system),
    report: report && revision && report.revision === revision ? { at: report.at, errors: report.errors, flows: report.flows } : null,
  };
}

/** A published version keeps the files and runtimes it was frozen with. */
function publishedShown(version: CanvasVersion): ShownVersion {
  const files = Object.entries(version.files).map(([path, f]) => ({ path, moduleHash: f.module, imports: f.imports }));
  const revision = files.length && version.runtime ? revisionOf(files, version.runtime) : null;
  const report = version.renderReport;
  return {
    status: "published",
    number: version.number,
    system: version.system,
    systemVersion: version.systemVersion,
    revision,
    files: files.map((f) => f.path).sort(),
    missingImports: missingImports(files),
    structure: version.structure,
    problem: version.runtime ? null : "This version was published without its runtimes, so it can't render.",
    report: report && revision && report.revision === revision ? { at: report.at, errors: report.errors, flows: report.flows } : null,
  };
}
