// Comments: threads pinned to frames, and their replies. Like lib/canvases.ts, these don't check
// roles; the server action or MCP tool that calls them already has. Every write goes in one batch
// with its activity row, which keeps the record before and after it.
//
// A thread is its first comment, which holds the pin, and the replies under it (parent_id). A pin
// sits on a frame (frame_key, x and y as fractions of the 1440x900 page) or on the board itself, for
// a comment about the whole piece of work (no frame_key; its page, and x and y in board units). Every comment of a
// thread has the thread's version_id, and only the first holds resolved_at. Threads keep their
// version:
//
//   a version shows its own threads; the draft also shows the open threads of the published
//   versions, so Claude and the builder see what to fix
//   publishing the draft moves those open threads to the version it publishes (lib/versions.ts),
//   where the reviewer checks the fix in place
//   a resolved thread stays where it was closed: on its own version, even when someone resolves
//   it while looking at the draft, which then no longer shows it
//
// New threads start on the draft or the latest published version, the ones people review.

import "server-only";
import { and, asc, eq, inArray, isNull, ne, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Comment, Structure } from "@/db/schema";
import type { Actor } from "./canvases";
import { activityRow } from "./drafts";
import { parseFrameKey, specPartOf, type FrameKey } from "./frame-keys";
import { hasLayout, pageId, pagesOf, topicsOf } from "./structure";

const { activity, canvases, canvasVersions, commentReads, comments } = schema;

export const COMMENT_LIMITS = { body: 5000 };

/** A refusal whose message is for the person or Claude: what to change. */
export class CommentProblem extends Error {}

export type ThreadRecord = {
  root: Comment;
  replies: Comment[];
  /** 1, 2, 3… in the order the canvas's threads started; the same in every version. */
  number: number;
};

type VersionRef = { id: string; number: number; status: "draft" | "published" };

// ---- Reads ----------------------------------------------------------------------------

/** Every thread on a canvas, oldest first, with its replies, oldest first. */
export async function listThreads(canvasId: string): Promise<ThreadRecord[]> {
  const rows = await getDb().select().from(comments).where(eq(comments.canvasId, canvasId)).orderBy(asc(comments.createdAt), asc(comments.id));
  const threads: ThreadRecord[] = [];
  const byId = new Map<string, ThreadRecord>();
  for (const row of rows) {
    if (row.parentId) continue;
    const thread = { root: row, replies: [], number: threads.length + 1 };
    threads.push(thread);
    byId.set(row.id, thread);
  }
  for (const row of rows) if (row.parentId) byId.get(row.parentId)?.replies.push(row);
  return threads;
}

/** The threads a version shows: its own, and on the draft every open thread as well. */
export function shownThreads(threads: ThreadRecord[], version: Pick<VersionRef, "id" | "status">): ThreadRecord[] {
  // Every version but the draft is published, so an open thread elsewhere is on a published one.
  return threads.filter((t) => t.root.versionId === version.id || (version.status === "draft" && !t.root.resolvedAt));
}

/** One thread by its first comment's id, or null. A reply's id isn't a thread's. */
export async function getThread(threadId: string): Promise<{ root: Comment; replies: Comment[] } | null> {
  const db = getDb();
  const [root] = await db.select().from(comments).where(eq(comments.id, threadId)).limit(1);
  if (!root || root.parentId) return null;
  const replies = await db.select().from(comments).where(eq(comments.parentId, root.id)).orderBy(asc(comments.createdAt), asc(comments.id));
  return { root, replies };
}

/** When a person last read each of a canvas's threads, by thread id. A thread they never opened isn't there. */
export async function readTimes(userId: string, canvasId: string): Promise<Map<string, Date>> {
  const rows = await getDb()
    .select({ threadId: commentReads.threadId, readAt: commentReads.readAt })
    .from(commentReads)
    .innerJoin(comments, eq(comments.id, commentReads.threadId))
    .where(and(eq(commentReads.userId, userId), eq(comments.canvasId, canvasId)));
  return new Map(rows.map((r) => [r.threadId, r.readAt]));
}

/** A thread is unread while it has a comment by someone else newer than the person last read it. */
export function isUnread(thread: Pick<ThreadRecord, "root" | "replies">, userId: string, readAt: Date | undefined): boolean {
  return [thread.root, ...thread.replies].some((c) => c.authorId !== userId && (!readAt || c.createdAt > readAt));
}

/**
 * Marks a thread read for a person up to one of its comments: the newest one they were shown, so a
 * reply that came after it stays unread. The time never moves back. False when that comment isn't
 * in the thread.
 */
export async function markThreadRead(userId: string, thread: { root: Comment; replies: Comment[] }, upToId: string): Promise<boolean> {
  const upTo = [thread.root, ...thread.replies].find((c) => c.id === upToId);
  if (!upTo) return false;
  const db = getDb();
  // The comment's own time, read in the database, so it keeps its full precision.
  const at = sql`(select ${comments.createdAt} from ${comments} where ${comments.id} = ${upTo.id})`;
  await db
    .insert(commentReads)
    .values({ userId, threadId: thread.root.id, readAt: at })
    .onConflictDoUpdate({ target: [commentReads.userId, commentReads.threadId], set: { readAt: sql`greatest(${commentReads.readAt}, excluded.read_at)` } });
  return true;
}

/**
 * The open threads on published versions, with their replies' ids: what a publish moves to the
 * version it publishes.
 */
export async function openThreadsToMove(canvasId: string, draftId: string): Promise<{ roots: Comment[]; replyIds: string[] }> {
  const db = getDb();
  const roots = await db
    .select()
    .from(comments)
    .where(and(eq(comments.canvasId, canvasId), ne(comments.versionId, draftId), isNull(comments.parentId), isNull(comments.resolvedAt)));
  if (!roots.length) return { roots, replyIds: [] };
  const replies = await db
    .select({ id: comments.id })
    .from(comments)
    .where(inArray(comments.parentId, roots.map((r) => r.id)));
  return { roots, replyIds: replies.map((r) => r.id) };
}

// ---- Checks ---------------------------------------------------------------------------

const STEP_KEY = /^[^/\s]{1,100}$/;

/** Why a frame key doesn't name a frame in this layout, or null when it does. */
export function frameKeyProblem(structure: Structure, key: FrameKey): string | null {
  const parts = parseFrameKey(key);
  if (!parts) return `${key} isn't a frame key: it's <topic>/<section>, or <topic>/<section>/<step> for a step.`;
  // Without a layout, the canvas plays its first flow as prototype/prototype.
  const topics = hasLayout(structure)
    ? topicsOf(structure).map(({ page, topic }) => ({ key: topic.key, kind: page.kind, sections: topic.sections }))
    : [{ key: "prototype", kind: "screens" as const, sections: [{ key: "prototype", kind: "prototype" as const }] }];
  const topic = topics.find((t) => t.key === parts.topic);
  if (!topic) return `This version has no topic ${parts.topic}.`;
  // A component's spec page takes comments on its parts too, like ~anatomy.
  if (topic.kind === "components" && parts.step === null && specPartOf(parts.section)) return null;
  const section = topic.sections.find((s) => s.key === parts.section);
  if (!section) return `${parts.topic} has no section ${parts.section} in this version.`;
  if (parts.step === null) return section.kind === "prototype" ? null : `${key} is a Flow section; comments go on its steps' frames.`;
  if (section.kind !== "flow") return `${parts.topic}/${parts.section} is a Prototype; its pins go on ${parts.topic}/${parts.section}.`;
  return STEP_KEY.test(parts.step) ? null : `${parts.step} isn't a step key.`;
}

export function bodyProblem(body: string): string | null {
  if (!body.trim()) return "Write something first.";
  if (body.length > COMMENT_LIMITS.body) return `A comment can be ${COMMENT_LIMITS.body} characters at most.`;
  return null;
}

/** The canvas, refusing an archived one: it takes no new comments, replies or resolves. */
async function openCanvas(canvasId: string) {
  const [canvas] = await getDb().select().from(canvases).where(eq(canvases.id, canvasId)).limit(1);
  if (!canvas) throw new CommentProblem(`No canvas has the id ${canvasId}.`);
  if (canvas.archivedAt) throw new CommentProblem(`${canvas.title} is archived, so its comments can't change.`);
  return canvas;
}

// ---- Writes ---------------------------------------------------------------------------

/**
 * A frame key for a pin on a frame (x and y from 0 to 1); null for one on the board (x and y in board
 * units), with the id of the page it's on. A frame's own page is worked out from its key.
 */
export type NewThread = { canvasId: string; version: "draft" | number; frameKey: FrameKey | null; page: string | null; x: number; y: number; body: string };

/** How far from the board's origin a pin can sit, in board units: far past any layout. */
const BOARD_EDGE = 1_000_000;

/** Starts a thread on a frame, or on the board, of the draft or of the latest published version. */
export async function startThread(input: NewThread, actor: Actor): Promise<Comment> {
  const problem = bodyProblem(input.body);
  if (problem) throw new CommentProblem(problem);
  if (input.frameKey !== null && !(input.x >= 0 && input.x <= 1 && input.y >= 0 && input.y <= 1)) {
    throw new CommentProblem("A pin sits inside its frame: x and y go from 0 to 1.");
  }
  if (input.frameKey === null && !(Math.abs(input.x) <= BOARD_EDGE && Math.abs(input.y) <= BOARD_EDGE)) {
    throw new CommentProblem("That spot is off the board.");
  }
  const canvas = await openCanvas(input.canvasId);
  const db = getDb();
  const versions = await db.select().from(canvasVersions).where(eq(canvasVersions.canvasId, canvas.id)).orderBy(asc(canvasVersions.number));
  const latest = versions.filter((v) => v.status === "published").at(-1);
  const version = input.version === "draft" ? versions.find((v) => v.status === "draft") : versions.find((v) => v.number === input.version);
  if (!version) throw new CommentProblem(input.version === "draft" ? `${canvas.title} has no draft.` : `${canvas.title} has no version ${input.version}.`);
  if (version.status === "published" && version.id !== latest?.id) {
    throw new CommentProblem(`v${version.number} isn't the latest version, v${latest?.number}. Comment there or on the draft, where the work goes on.`);
  }
  const frameProblem = input.frameKey === null ? null : frameKeyProblem(version.structure, input.frameKey);
  if (frameProblem) throw new CommentProblem(frameProblem);
  // Without a layout there's one page, which isn't in the structure yet.
  const pages = pagesOf(version.structure);
  const page = input.frameKey === null && pages.length ? input.page : null;
  if (page !== null && !pages.some((p) => pageId(p) === page)) {
    throw new CommentProblem("That page isn't on this version any more. Reload the canvas and try again.");
  }

  const now = new Date();
  const comment = {
    id: crypto.randomUUID(),
    canvasId: canvas.id,
    versionId: version.id,
    frameKey: input.frameKey,
    page,
    parentId: null,
    authorId: actor.userId,
    via: actor.via,
    body: input.body.trim(),
    x: input.x,
    y: input.y,
    resolvedAt: null,
    resolvedBy: null,
    createdAt: now,
    updatedAt: now,
  } satisfies Comment;
  await db.batch([
    db.insert(comments).values(comment),
    db.insert(activity).values(activityRow(canvas.id, actor, "comment.create", "comments", comment.id, null, { ...comment, version: version.number })),
  ]);
  return comment;
}

/** Replies in a thread, on the thread's version. A resolved thread takes replies and stays resolved. */
export async function replyToThread(root: Comment, body: string, actor: Actor): Promise<Comment> {
  const problem = bodyProblem(body);
  if (problem) throw new CommentProblem(problem);
  await openCanvas(root.canvasId);
  const now = new Date();
  const reply = {
    id: crypto.randomUUID(),
    canvasId: root.canvasId,
    versionId: root.versionId,
    frameKey: root.frameKey,
    page: root.page,
    parentId: root.id,
    authorId: actor.userId,
    via: actor.via,
    body: body.trim(),
    x: null,
    y: null,
    resolvedAt: null,
    resolvedBy: null,
    createdAt: now,
    updatedAt: now,
  } satisfies Comment;
  const db = getDb();
  await db.batch([
    db.insert(comments).values(reply),
    db.insert(activity).values(activityRow(root.canvasId, actor, "comment.reply", "comments", reply.id, null, reply)),
  ]);
  return reply;
}

/** Resolves a thread, or reopens it. The caller has checked who may. */
export async function setThreadResolved(root: Comment, resolved: boolean, actor: Actor): Promise<Comment> {
  await openCanvas(root.canvasId);
  if (resolved && root.resolvedAt) throw new CommentProblem(`Thread ${root.id} is already resolved, since ${root.resolvedAt.toISOString()}.`);
  if (!resolved && !root.resolvedAt) throw new CommentProblem(`Thread ${root.id} is already open.`);
  const now = new Date();
  const after = resolved ? { resolvedAt: now, resolvedBy: actor.userId } : { resolvedAt: null, resolvedBy: null };
  const db = getDb();
  const [[updated]] = await db.batch([
    db.update(comments).set({ ...after, updatedAt: now }).where(eq(comments.id, root.id)).returning(),
    db.insert(activity).values(
      activityRow(
        root.canvasId,
        actor,
        resolved ? "comment.resolve" : "comment.reopen",
        "comments",
        root.id,
        { resolvedAt: root.resolvedAt, resolvedBy: root.resolvedBy },
        { resolvedAt: after.resolvedAt?.toISOString() ?? null, resolvedBy: after.resolvedBy },
      ),
    ),
  ]);
  return updated;
}

/** The comments a publish moves, as an update for its batch: the threads and their replies. */
export function moveThreadsQuery(ids: string[], versionId: string, now: Date) {
  return getDb().update(comments).set({ versionId, updatedAt: now }).where(inArray(comments.id, ids));
}
