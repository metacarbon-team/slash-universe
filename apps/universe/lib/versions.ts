// Publishing: the draft becomes a version people review, and the next draft starts from it. Like
// lib/drafts.ts, this doesn't check roles; the MCP tool that calls it already has.
//
// A publish checks the whole draft first (every file built together against the runtimes'
// exports, and the components rule: lib/prototypes/components.ts), then, in one batch with its
// activity row:
//   1. freezes the draft as version N: its files (sources and modules by hash), its layout, its
//      prototype CSS and the system, kit, React and icon versions it renders on
//   2. starts draft N + 1 with the same files and layout, on whatever runtimes are latest
//   3. moves the open threads of earlier versions to version N, where reviewers check the fixes;
//      resolved threads stay where they were closed (lib/comments.ts)
// The canvas then shows version N, and Claude's next writes go to draft N + 1.

import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { FileMap, Structure } from "@/db/schema";
import type { Actor } from "./canvases";
import { moveThreadsQuery, openThreadsToMove } from "./comments";
import { activityRow, DraftProblem, draftComponentProblems, draftFor, listDraftFiles, missingImports, revisionOf } from "./drafts";
import { canvasPaths, readText } from "./prototypes/blob";
import { checkDraft, CompileError } from "./prototypes/compile";
import { latestPins, missingRuntime } from "./prototypes/runtimes";
import { hasLayout, topicsOf } from "./structure";

const { activity, canvases, canvasVersions, draftFiles } = schema;

export type Published = {
  number: number;
  system: string;
  systemVersion: string;
  kitVersion: string;
  files: number;
  draft: number;
  /** Open threads from earlier versions, now on this one. */
  threadsMoved: number;
  warnings: string[];
};

/** Reads many sources from the store, a few at a time. */
async function readSources(canvasId: string, files: { path: string; contentHash: string }[]) {
  const out: { path: string; source: string }[] = [];
  const queue = [...files];
  const worker = async () => {
    for (let f = queue.shift(); f; f = queue.shift()) {
      const ext = f.path.endsWith(".tsx") ? "tsx" : "ts";
      const source = await readText(canvasPaths.source(canvasId, f.contentHash, ext));
      if (source === null) throw new Error(`The source of ${f.path} isn't in the store. A draft written on a Vercel deployment can't be published from a local run, or the other way round.`);
      out.push({ path: f.path, source });
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, files.length) }, worker));
  return out;
}

/** Sections that play or show a flow the draft doesn't have. */
function missingFlows(structure: Structure, paths: Set<string>) {
  return topicsOf(structure).flatMap(({ topic }) =>
    topic.sections.filter((s) => !paths.has(s.flow)).map((s) => `${topic.key}/${s.key} names ${s.flow}, which isn't in the draft`),
  );
}

export async function publishDraft(canvasId: string, actor: Actor): Promise<Published> {
  const { canvas, draft } = await draftFor(canvasId);
  const pins = latestPins(draft.system);
  if (!pins) throw new DraftProblem(missingRuntime(draft.system) ?? `${draft.system} isn't published on this deployment.`);
  const files = await listDraftFiles(draft.id);
  if (!files.length) throw new DraftProblem(`${canvas.title}'s draft has no files yet. Write its screens, flows and mocks first.`);

  // ---- The check ----------------------------------------------------------------------
  const problems: string[] = [];
  for (const [file, imports] of Object.entries(missingImports(files))) {
    problems.push(`${file} imports ${imports.join(", ")}, which ${imports.length === 1 ? "isn't" : "aren't"} in the draft.`);
  }
  problems.push(...missingFlows(draft.structure, new Set(files.map((f) => f.path))).map((p) => `The layout: ${p}. Write it, or change the section with sections_set.`));
  // The prototype builds only with components: the system's as they are, or its own, each on a components page.
  problems.push(...(await draftComponentProblems(canvasId, draft, files)));
  if (!problems.length) {
    try {
      await checkDraft(await readSources(canvasId, files), draft.system);
    } catch (error) {
      if (!(error instanceof CompileError)) throw error;
      problems.push(...error.problems);
    }
  }
  if (problems.length) {
    throw new DraftProblem(`Nothing was published; v${draft.number} is still the draft. Fix these, then publish again:\n${problems.join("\n")}`);
  }

  // ---- What to say alongside ------------------------------------------------------------
  const warnings: string[] = [];
  const report = draft.renderReport;
  const revision = revisionOf(files, pins);
  if (!report || report.revision !== revision) {
    warnings.push("Nobody has opened the canvas since the draft last changed, so it hasn't rendered. Open it to check the frames.");
  } else if (report.errors.length) {
    warnings.push(`The frames last reported ${report.errors.length} render ${report.errors.length === 1 ? "error" : "errors"}, published with it; see canvases_get.`);
  }
  if (!hasLayout(draft.structure)) warnings.push("The draft has no layout, so the canvas plays its first flow on its own. Set topics_set and sections_set for reviewers.");

  // ---- Freeze, and the next draft -----------------------------------------------------
  const fileMap: FileMap = Object.fromEntries(
    files.map((f) => [f.path, { source: f.contentHash, module: f.moduleHash, size: f.size, imports: f.imports, classes: f.classes }]),
  );
  const now = new Date();
  const next = {
    id: crypto.randomUUID(),
    canvasId,
    number: draft.number + 1,
    status: "draft" as const,
    system: draft.system,
    structure: draft.structure,
    prototypeCss: draft.prototypeCss,
    // Same files, same runtimes for now: what the frames found still holds.
    renderReport: report && report.revision === revision ? report : null,
    createdAt: now,
    updatedAt: now,
  };
  // Open threads move up to the version this publishes; their replies go with them.
  const open = await openThreadsToMove(canvasId, draft.id);
  const moved = [...open.roots.map((r) => r.id), ...open.replyIds];
  const db = getDb();
  await db.batch([
    // The partial unique index allows one draft per canvas: the old one stops being a draft first.
    db
      .update(canvasVersions)
      .set({ status: "published", publishedAt: now, publishedBy: actor.userId, systemVersion: pins.system.version, runtime: pins, files: fileMap, updatedAt: now })
      .where(and(eq(canvasVersions.id, draft.id), eq(canvasVersions.status, "draft"))),
    db.insert(canvasVersions).values(next),
    db.insert(draftFiles).values(
      files.map((f) => ({
        versionId: next.id,
        path: f.path,
        contentHash: f.contentHash,
        moduleHash: f.moduleHash,
        size: f.size,
        imports: f.imports,
        classes: f.classes,
        updatedBy: f.updatedBy,
        updatedAt: f.updatedAt,
      })),
    ),
    // Nothing to move is an update of no rows.
    moveThreadsQuery(moved, draft.id, now),
    db.update(canvases).set({ updatedAt: now }).where(eq(canvases.id, canvas.id)),
    db.insert(activity).values(
      activityRow(
        canvas.id,
        actor,
        "version.publish",
        "canvas_versions",
        draft.id,
        // Each moved thread's version before, so the move can be undone too.
        { status: "draft", number: draft.number, threads: open.roots.map((r) => ({ id: r.id, versionId: r.versionId })) },
        {
          status: "published",
          number: draft.number,
          systemVersion: pins.system.version,
          runtime: pins,
          files: files.length,
          next: { id: next.id, number: next.number },
          threads: { versionId: draft.id, moved: open.roots.map((r) => r.id), replies: open.replyIds },
        },
      ),
    ),
  ]);

  return {
    number: draft.number,
    system: draft.system,
    systemVersion: pins.system.version,
    kitVersion: pins.kit.version,
    files: files.length,
    draft: next.number,
    threadsMoved: open.roots.length,
    warnings,
  };
}
