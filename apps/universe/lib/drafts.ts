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
import type { CanvasVersion, FileImports, RenderReport, Structure, TopicSpec } from "@/db/schema";
import { DraftProblem, withPagesSet, withSectionsSet, withSpecSet, withTopicsSet, type DirectionInput, type PageInput, type SectionInput, type TopicInput } from "./layout-changes";
import type { Actor } from "./canvases";
import { canvasPaths, putImmutable, readText, sha256 } from "./prototypes/blob";
import { compileDraftFile, CompileError, prototypeCss, stem } from "./prototypes/compile";
import { analyzeComponents, componentProblems } from "./prototypes/components";
import { latestPins, systemRuntime } from "./prototypes/runtimes";

const { activity, canvases, canvasVersions, draftFiles } = schema;

export const LIMITS = { files: 200, bytes: 200_000 };

export { DraftProblem };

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

export type WrittenFile = { path: string; size: number; imports: FileImports; unchanged: boolean; hash: string };

/** A file's hash as the tools show it: enough of its source's sha256 to tell versions apart. */
export function shortHash(contentHash: string) {
  return contentHash.slice(0, 12);
}

type WriteOptions = {
  /** The contentHash the new source was made from: refuses the write if the file has changed since. */
  base?: string;
  /** Says the source came from edits, so a conversion error asks for the edits to be fixed. */
  edited?: boolean;
};

/** Converts a file and saves it in the draft. Throws a DraftProblem with what to fix. */
export async function writeDraftFile(canvasId: string, path: string, source: string, actor: Actor, options: WriteOptions = {}): Promise<WrittenFile> {
  const size = Buffer.byteLength(source);
  if (size > LIMITS.bytes) throw new DraftProblem(`${path} is ${Math.round(size / 1000)} KB; a draft file can be ${LIMITS.bytes / 1000} KB at most. Split it into blocks.`);
  const { canvas, draft } = await draftFor(canvasId);
  if (!latestPins(draft.system)) throw new DraftProblem(`Prototypes on ${draft.system} can't be built on this deployment yet: its runtimes aren't published.`);

  const files = await listDraftFiles(draft.id);
  const previous = files.find((f) => f.path === path) ?? null;
  if (options.base !== undefined && previous?.contentHash !== options.base) {
    throw new DraftProblem(`${path} changed while it was being edited, so the edits weren't saved. Edit it again.`);
  }
  const twin = files.find((f) => f.path !== path && stem(f.path) === stem(path));
  if (twin) throw new DraftProblem(`${twin.path} is already in the draft; ${path} would answer the same imports. Write to ${twin.path} instead.`);
  if (!previous && files.length >= LIMITS.files) throw new DraftProblem(`A draft holds ${LIMITS.files} files at most.`);

  let compiled;
  try {
    compiled = await compileDraftFile(path, source, draft.system);
  } catch (error) {
    if (error instanceof CompileError) {
      throw new DraftProblem(
        options.edited
          ? `${path} wasn't saved: with the edits applied, it doesn't convert. Lines and columns are in the edited file. Fix the edits, then send them again:\n${error.message}`
          : `${path} wasn't saved. Fix these, then write it again:\n${error.message}`,
      );
    }
    throw error;
  }
  const contentHash = sha256(source);
  const moduleHash = sha256(compiled.module);
  // A file saved before its components were read is saved again, so the rule has them.
  const stale = !previous?.imports.components && compiled.imports.components;
  if (previous && previous.contentHash === contentHash && previous.moduleHash === moduleHash && !stale) {
    return { path, size, imports: previous.imports, unchanged: true, hash: shortHash(contentHash) };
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
  return { path, size, imports: compiled.imports, unchanged: false, hash: shortHash(contentHash) };
}

export type TextEdit = { old_text: string; new_text: string };

/** How often needle occurs in text, overlaps included, and where it first does. */
function occurrences(text: string, needle: string) {
  const first = text.indexOf(needle);
  if (first === -1) return { count: 0, at: -1 };
  let count = 1;
  for (let i = text.indexOf(needle, first + 1); i !== -1; i = text.indexOf(needle, i + 1)) count++;
  return { count, at: first };
}

/** Applies edits in order; each old_text must occur exactly once in the text as it stands then. */
export function applyEdits(path: string, source: string, edits: TextEdit[]) {
  let text = source;
  edits.forEach((edit, i) => {
    const which = edits.length > 1 ? `Edit ${i + 1} of ${edits.length}` : "The edit";
    const after = i > 0 ? `, as it stands after edit${i > 1 ? `s 1 to ${i}` : " 1"}` : "";
    if (!edit.old_text) throw new DraftProblem(`Nothing was saved. ${which} has an empty old_text.`);
    const { count, at } = occurrences(text, edit.old_text);
    if (count === 0) throw new DraftProblem(`Nothing was saved. ${which}: its old_text isn't in ${path}${after}. Check it matches the file exactly, spaces and line breaks included.`);
    if (count > 1) throw new DraftProblem(`Nothing was saved. ${which}: its old_text is in ${path}${after} ${count} times. Include more of the text around it, so it's there once.`);
    text = text.slice(0, at) + edit.new_text + text.slice(at + edit.old_text.length);
  });
  return text;
}

/**
 * Changes part of a draft file: applies the edits to its source as stored, then saves it as
 * writeDraftFile does, converting it first. Only a file already in the draft; nothing is saved
 * unless every edit applies and the result converts. With base, a file whose hash isn't base is refused.
 */
export async function editDraftFile(canvasId: string, path: string, edits: TextEdit[], actor: Actor, base?: string): Promise<WrittenFile> {
  const { draft } = await draftFor(canvasId);
  const files = await listDraftFiles(draft.id);
  const current = files.find((f) => f.path === path);
  if (!current) throw new DraftProblem(`${path} isn't in the draft, so there's nothing to edit; write it whole with screens_write or mocks_set. Its files: ${files.map((f) => f.path).join(", ") || "none yet"}.`);
  if (base !== undefined && shortHash(current.contentHash) !== shortHash(base)) {
    throw new DraftProblem(`Nothing was saved: ${path} has changed since you read it. Its hash is ${shortHash(current.contentHash)}, not ${base}. Read it again with screens_read, then edit it.`);
  }
  const ext = path.endsWith(".tsx") ? "tsx" : "ts";
  const source = await readText(canvasPaths.source(canvasId, current.contentHash, ext));
  if (source === null) throw new DraftProblem(`The source of ${path} isn't in the store, so it can't be edited. A draft written on a Vercel deployment can't be edited from a local run, or the other way round. Write it whole with screens_write instead.`);
  return writeDraftFile(canvasId, path, applyEdits(path, source, edits), actor, { base: current.contentHash, edited: true });
}

/** A draft file's source as stored, and its hash. */
export async function readDraftFile(canvasId: string, path: string) {
  const draft = await getDraft(canvasId);
  if (!draft) throw new DraftProblem(`No canvas with the id ${canvasId} has a draft.`);
  const files = await listDraftFiles(draft.id);
  const file = files.find((f) => f.path === path);
  if (!file) throw new DraftProblem(`${path} isn't in the draft. Its files: ${files.map((f) => f.path).join(", ") || "none yet"}.`);
  const ext = path.endsWith(".tsx") ? "tsx" : "ts";
  const source = await readText(canvasPaths.source(canvasId, file.contentHash, ext));
  if (source === null) throw new DraftProblem(`The source of ${path} isn't in the store. A draft written on a Vercel deployment can't be read from a local run, or the other way round.`);
  return { path, source, bytes: file.size, hash: shortHash(file.contentHash), updatedAt: file.updatedAt };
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

export type { DirectionInput, PageInput, SectionInput, TopicInput } from "./layout-changes";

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

/** Sets the canvas's pages, in order: lib/layout-changes.ts has the rules. */
export async function setPages(canvasId: string, pages: PageInput[], actor: Actor) {
  return setStructure(canvasId, (structure) => withPagesSet(structure, pages), "draft.pages.set", actor);
}

/** Sets one page's topics, in order, moving any that were on another page: lib/layout-changes.ts has the rules. */
export async function setTopics(canvasId: string, topics: TopicInput[], actor: Actor, pageKey?: string) {
  return setStructure(canvasId, (structure) => withTopicsSet(structure, topics, pageKey), "draft.topics.set", actor);
}

/** Sets one topic's sections, in order: lib/layout-changes.ts has the rules. */
export async function setSections(canvasId: string, topicKey: string, sections: SectionInput[], actor: Actor, directions?: DirectionInput[]) {
  return setStructure(canvasId, (structure) => withSectionsSet(structure, topicKey, sections, directions), "draft.sections.set", actor);
}

/** Sets one component's spec: lib/layout-changes.ts has the rules. */
export async function setSpec(canvasId: string, topicKey: string, spec: TopicSpec, actor: Actor) {
  return setStructure(canvasId, (structure) => withSpecSet(structure, topicKey, spec), "draft.spec.set", actor);
}

// ---- The components rule -------------------------------------------------------------------

/**
 * Where a draft builds outside the components rule (lib/prototypes/components.ts): a component
 * defined in a screen, a system component restyled there, a block with no topic, a restyle with no
 * base, a block no screen imports, a component defined twice, a variant with nothing of its own.
 * Each file's findings were kept as it was written; one written before then is read now.
 */
export async function draftComponentProblems(canvasId: string, draft: CanvasVersion, files: DraftFile[]): Promise<string[]> {
  const facts = await Promise.all(
    files.map(async (f) => {
      const imports = f.imports.draft;
      // A file kept before specs doesn't say what it uses or whether it reads settings, so it's read again too.
      if (f.imports.components?.reads !== undefined || !/^(screens|blocks)\/.*\.tsx$/.test(f.path)) return { path: f.path, components: f.imports.components, imports };
      const source = await readText(canvasPaths.source(canvasId, f.contentHash, "tsx"));
      const components = source === null ? f.imports.components : await analyzeComponents(f.path, source, draft.system).catch(() => f.imports.components);
      return { path: f.path, components, imports };
    }),
  );
  // The flows' steps are only known once these files have rendered.
  const report = draft.renderReport;
  const flows = report && report.revision === revisionOf(files, latestPins(draft.system)) ? report.flows : null;
  return componentProblems(facts, draft.structure ?? {}, draft.system, flows);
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
    // A components page has a playground and states for each component, so a draft can have many.
    flows: report.flows.slice(0, 120).map((f) => ({
      file: clip(f.file, 140),
      title: clip(f.title, 120),
      steps: f.steps.slice(0, 30).map((s) => ({ key: clip(s.key, 60), title: clip(s.title, 120), route: clip(s.route, 200), ...(s.note ? { note: clip(s.note, 300) } : {}) })),
    })),
  };
  await getDb().update(canvasVersions).set({ renderReport: next }).where(eq(canvasVersions.id, draft.id));
  return true;
}
