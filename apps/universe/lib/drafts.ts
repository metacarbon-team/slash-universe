// A canvas's draft: its files and its structure. Like lib/canvases.ts, these don't check roles; the
// MCP tool or server action that calls them already has. Every write goes in one batch with its
// activity row, which keeps the record before and after it, so it can be undone.
//
// A file's source and the module esbuild made from it go into the store under their hashes first
// (private Blob, or .published/ off Vercel: lib/prototypes/blob.ts); the row in draft_files then
// points at them. A write also redoes the prototype's Tailwind pass over every file's classes, so
// the frame has the CSS for them.

import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { CanvasVersion, FileImports, RenderReport, Structure } from "@/db/schema";
import type { Actor } from "./canvases";
import { canvasPaths, putImmutable, sha256 } from "./prototypes/blob";
import { compileDraftFile, CompileError, prototypeCss, stem } from "./prototypes/compile";
import { latestPins, systemRuntime } from "./prototypes/runtimes";

const { activity, canvases, canvasVersions, draftFiles } = schema;

export const LIMITS = { files: 200, bytes: 200_000 };

/** A refusal whose message is for Claude or the person: what to change. */
export class DraftProblem extends Error {}

export type DraftFile = typeof draftFiles.$inferSelect;

// ---- Reads ------------------------------------------------------------------------------

/** The canvas's draft, or null when it has none (or no canvas has that id). */
export async function getDraft(canvasId: string): Promise<CanvasVersion | null> {
  const [draft] = await getDb()
    .select()
    .from(canvasVersions)
    .where(and(eq(canvasVersions.canvasId, canvasId), eq(canvasVersions.status, "draft")))
    .limit(1);
  return draft ?? null;
}

export async function getVersion(canvasId: string, number: number): Promise<CanvasVersion | null> {
  const [version] = await getDb()
    .select()
    .from(canvasVersions)
    .where(and(eq(canvasVersions.canvasId, canvasId), eq(canvasVersions.number, number)))
    .limit(1);
  return version ?? null;
}

export async function listDraftFiles(versionId: string): Promise<DraftFile[]> {
  return getDb().select().from(draftFiles).where(eq(draftFiles.versionId, versionId)).orderBy(asc(draftFiles.path));
}

/** What a frame renders: the files as they are now, and the runtimes. A report for another revision is out of date. */
export function revisionOf(files: { path: string; moduleHash: string }[], runtime: { system: { version: string }; kit: { version: string } } | null) {
  const lines = files.map((f) => `${f.path}:${f.moduleHash}`).sort();
  return sha256([runtime?.system.version ?? "", runtime?.kit.version ?? "", ...lines].join("\n")).slice(0, 16);
}

/** Draft files that import draft files that aren't there, by path. */
export function missingImports(files: { path: string; imports: FileImports }[]) {
  const stems = new Set(files.flatMap((f) => {
    const s = stem(f.path);
    return s.endsWith("/index") ? [s, s.slice(0, -"/index".length)] : [s];
  }));
  return Object.fromEntries(
    files.map((f) => [f.path, f.imports.draft.filter((d) => !stems.has(d))] as const).filter(([, missing]) => missing.length),
  );
}

// ---- Files ------------------------------------------------------------------------------

/** The canvas and its draft, for a write: refuses an archived canvas or one with no draft. */
export async function draftFor(canvasId: string) {
  const db = getDb();
  const [canvas] = await db.select().from(canvases).where(eq(canvases.id, canvasId)).limit(1);
  if (!canvas) throw new DraftProblem(`No canvas has the id ${canvasId}.`);
  if (canvas.archivedAt) throw new DraftProblem(`${canvas.title} is archived, so its draft can't change.`);
  const draft = await getDraft(canvasId);
  if (!draft) throw new DraftProblem(`${canvas.title} has no draft to write to.`);
  return { canvas, draft };
}

export function activityRow(canvasId: string, actor: Actor, action: string, subjectType: string, subjectId: string, before: unknown, after: unknown) {
  return { canvasId, actorId: actor.userId, via: actor.via, clientId: actor.clientId ?? null, action, subjectType, subjectId, before, after };
}

/** The prototype's CSS for these files, against the draft's system. */
async function cssFor(system: string, files: { classes: string[] }[]) {
  const runtime = systemRuntime(system);
  if (!runtime) return "";
  return prototypeCss(runtime.tailwind, files.flatMap((f) => f.classes));
}

export type WrittenFile = { path: string; size: number; imports: FileImports; unchanged: boolean };

/** Converts a file and saves it in the draft. Throws a DraftProblem with what to fix. */
export async function writeDraftFile(canvasId: string, path: string, source: string, actor: Actor): Promise<WrittenFile> {
  const size = Buffer.byteLength(source);
  if (size > LIMITS.bytes) throw new DraftProblem(`${path} is ${Math.round(size / 1000)} KB; a draft file can be ${LIMITS.bytes / 1000} KB at most. Split it into blocks.`);
  const { canvas, draft } = await draftFor(canvasId);
  if (!latestPins(draft.system)) throw new DraftProblem(`Prototypes on ${draft.system} can't be built on this deployment yet: its runtimes aren't published.`);

  const files = await listDraftFiles(draft.id);
  const previous = files.find((f) => f.path === path) ?? null;
  const twin = files.find((f) => f.path !== path && stem(f.path) === stem(path));
  if (twin) throw new DraftProblem(`${twin.path} is already in the draft; ${path} would answer the same imports. Write to ${twin.path} instead.`);
  if (!previous && files.length >= LIMITS.files) throw new DraftProblem(`A draft holds ${LIMITS.files} files at most.`);

  let compiled;
  try {
    compiled = await compileDraftFile(path, source, draft.system);
  } catch (error) {
    if (error instanceof CompileError) throw new DraftProblem(`${path} wasn't saved. Fix these, then write it again:\n${error.message}`);
    throw error;
  }
  const contentHash = sha256(source);
  const moduleHash = sha256(compiled.module);
  if (previous && previous.contentHash === contentHash && previous.moduleHash === moduleHash) {
    return { path, size, imports: previous.imports, unchanged: true };
  }

  const ext = path.endsWith(".tsx") ? "tsx" : "ts";
  await Promise.all([
    putImmutable(canvasPaths.source(canvasId, contentHash, ext), source, "text/plain; charset=utf-8"),
    putImmutable(canvasPaths.module(canvasId, moduleHash), compiled.module, "text/javascript; charset=utf-8"),
  ]);

  const css = await cssFor(draft.system, [...files.filter((f) => f.path !== path), compiled]);
  const now = new Date();
  const row = { versionId: draft.id, path, contentHash, moduleHash, size, imports: compiled.imports, classes: compiled.classes, updatedBy: actor.userId, updatedAt: now };
  const db = getDb();
  const summary = (f: typeof row | DraftFile | null) => f && { path: f.path, contentHash: f.contentHash, moduleHash: f.moduleHash, size: f.size, imports: f.imports };
  await db.batch([
    db
      .insert(draftFiles)
      .values(row)
      .onConflictDoUpdate({ target: [draftFiles.versionId, draftFiles.path], set: { contentHash, moduleHash, size, imports: compiled.imports, classes: compiled.classes, updatedBy: actor.userId, updatedAt: now } }),
    db.update(canvasVersions).set({ prototypeCss: css, updatedAt: now }).where(eq(canvasVersions.id, draft.id)),
    db.update(canvases).set({ updatedAt: now }).where(eq(canvases.id, canvas.id)),
    db.insert(activity).values(activityRow(canvas.id, actor, previous ? "draft.file.update" : "draft.file.create", "draft_files", `${draft.id}:${path}`, summary(previous), summary(row))),
  ]);
  return { path, size, imports: compiled.imports, unchanged: false };
}

/** Takes a file out of the draft. Its source stays in the store, so the activity row can bring it back. */
export async function removeDraftFile(canvasId: string, path: string, actor: Actor) {
  const { canvas, draft } = await draftFor(canvasId);
  const files = await listDraftFiles(draft.id);
  const previous = files.find((f) => f.path === path);
  if (!previous) throw new DraftProblem(`${path} isn't in the draft. Its files: ${files.map((f) => f.path).join(", ") || "none yet"}.`);
  const css = await cssFor(draft.system, files.filter((f) => f.path !== path));
  const now = new Date();
  const db = getDb();
  await db.batch([
    db.delete(draftFiles).where(and(eq(draftFiles.versionId, draft.id), eq(draftFiles.path, path))),
    db.update(canvasVersions).set({ prototypeCss: css, updatedAt: now }).where(eq(canvasVersions.id, draft.id)),
    db.update(canvases).set({ updatedAt: now }).where(eq(canvases.id, canvas.id)),
    db.insert(activity).values(
      activityRow(canvas.id, actor, "draft.file.remove", "draft_files", `${draft.id}:${path}`, { path, contentHash: previous.contentHash, moduleHash: previous.moduleHash, size: previous.size, imports: previous.imports }, null),
    ),
  ]);
}

// ---- Structure ---------------------------------------------------------------------------

type Topics = NonNullable<Structure["topics"]>;
export type TopicInput = { key: string; title: string; note?: string };
export type SectionInput = Topics[number]["sections"][number];

async function setStructure(canvasId: string, change: (structure: Structure) => Structure, action: string, actor: Actor) {
  const { canvas, draft } = await draftFor(canvasId);
  const before = draft.structure ?? {};
  const after = change(structuredClone(before));
  const now = new Date();
  const db = getDb();
  await db.batch([
    db.update(canvasVersions).set({ structure: after, updatedAt: now }).where(eq(canvasVersions.id, draft.id)),
    db.update(canvases).set({ updatedAt: now }).where(eq(canvases.id, canvas.id)),
    db.insert(activity).values(activityRow(canvas.id, actor, action, "canvas_versions", draft.id, { structure: before }, { structure: after })),
  ]);
  return after;
}

/** Sets the canvas's topics, in order. A topic that keeps its key keeps its sections. */
export async function setTopics(canvasId: string, topics: TopicInput[], actor: Actor) {
  const keys = new Set<string>();
  for (const t of topics) {
    if (keys.has(t.key)) throw new DraftProblem(`Two topics have the key ${t.key}; keys are unique.`);
    keys.add(t.key);
  }
  return setStructure(
    canvasId,
    (structure) => {
      const existing = new Map((structure.topics ?? []).map((t) => [t.key, t]));
      return { ...structure, topics: topics.map((t) => ({ key: t.key, title: t.title, ...(t.note ? { note: t.note } : {}), sections: existing.get(t.key)?.sections ?? [] })) };
    },
    "draft.topics.set",
    actor,
  );
}

/** Sets one topic's sections, in order: a Prototype section and a Flow section per flow. */
export async function setSections(canvasId: string, topicKey: string, sections: SectionInput[], actor: Actor) {
  const keys = new Set<string>();
  for (const s of sections) {
    if (keys.has(s.key)) throw new DraftProblem(`Two sections have the key ${s.key}; keys are unique within a topic.`);
    keys.add(s.key);
  }
  if (sections.filter((s) => s.kind === "prototype").length > 1) throw new DraftProblem("A topic has one Prototype section; it plays the topic's flows.");
  return setStructure(
    canvasId,
    (structure) => {
      const topic = structure.topics?.find((t) => t.key === topicKey);
      if (!topic) throw new DraftProblem(`No topic has the key ${topicKey}. Topics: ${(structure.topics ?? []).map((t) => t.key).join(", ") || "none yet; set them with topics_set"}.`);
      topic.sections = sections.map((s) => ({ key: s.key, kind: s.kind, title: s.title, flow: s.flow, ...(s.note ? { note: s.note } : {}) }));
      return structure;
    },
    "draft.sections.set",
    actor,
  );
}

// ---- What frames report --------------------------------------------------------------------

/**
 * Keeps what a frame reported about the draft: its render errors and the flows it found. Only for
 * the draft's current files; a report about older ones is dropped. Text from the frame is the
 * prototype's, so it's cut short and kept as data. An archived canvas's draft keeps what it had.
 */
export async function recordRenderReport(canvasId: string, revision: string, report: Omit<RenderReport, "revision" | "at">) {
  const [canvas] = await getDb().select({ archivedAt: canvases.archivedAt }).from(canvases).where(eq(canvases.id, canvasId)).limit(1);
  if (!canvas || canvas.archivedAt) return false;
  const draft = await getDraft(canvasId);
  if (!draft) return false;
  const files = await listDraftFiles(draft.id);
  if (revisionOf(files, latestPins(draft.system)) !== revision) return false;
  const clip = (s: unknown, n: number) => String(s ?? "").slice(0, n);
  const next: RenderReport = {
    revision,
    at: new Date().toISOString(),
    errors: report.errors.slice(0, 20).map((e) => ({ phase: clip(e.phase, 12), file: e.file ? clip(e.file, 140) : null, message: clip(e.message, 600) })),
    flows: report.flows.slice(0, 20).map((f) => ({
      file: clip(f.file, 140),
      title: clip(f.title, 120),
      steps: f.steps.slice(0, 30).map((s) => ({ key: clip(s.key, 60), title: clip(s.title, 120), route: clip(s.route, 200) })),
    })),
  };
  await getDb().update(canvasVersions).set({ renderReport: next }).where(eq(canvasVersions.id, draft.id));
  return true;
}
