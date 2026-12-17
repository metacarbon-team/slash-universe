// Canvas records. These don't check roles: the page, action or MCP tool that
// calls them already has (lib/auth.ts, lib/mcp/actor.ts). Every write goes in
// one batch with its activity row, labelled with who made it and how.

import "server-only";
import { and, asc, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import type { Canvas, CanvasLink, CanvasVersion } from "@/db/schema";
import { CANVAS_STATUS_VALUES } from "./canvas-status";

const { activity, canvases, canvasVersions } = schema;

/** Who is writing: the person, in the app or through their Claude. */
export type Actor = { userId: string; via: "app" | "claude"; clientId?: string | null };

/** The design system each space builds on. */
export const SPACE_SYSTEM = { "app-design": "slash-app", "marketing-website": "marketing-website" } as const;

// ---- Reads ----------------------------------------------------------------------------

/** A space's canvases, most recently changed first: the ones in use, or with archived, only the archived ones. */
export async function listCanvases({ space = "app-design", archived = false, limit = 200 }: { space?: Canvas["space"]; archived?: boolean; limit?: number } = {}) {
  return getDb()
    .select()
    .from(canvases)
    .where(and(eq(canvases.space, space), archived ? isNotNull(canvases.archivedAt) : isNull(canvases.archivedAt)))
    .orderBy(desc(canvases.updatedAt))
    .limit(limit);
}

export type CanvasWithVersions = Canvas & {
  versions: Pick<CanvasVersion, "id" | "number" | "status" | "system" | "systemVersion" | "publishedAt" | "publishedBy" | "updatedAt">[];
};

/** A canvas and its versions, oldest first, or null. */
export async function getCanvas(id: string): Promise<CanvasWithVersions | null> {
  const db = getDb();
  const [canvas] = await db.select().from(canvases).where(eq(canvases.id, id)).limit(1);
  if (!canvas) return null;
  const versions = await db
    .select({
      id: canvasVersions.id,
      number: canvasVersions.number,
      status: canvasVersions.status,
      system: canvasVersions.system,
      systemVersion: canvasVersions.systemVersion,
      publishedAt: canvasVersions.publishedAt,
      publishedBy: canvasVersions.publishedBy,
      updatedAt: canvasVersions.updatedAt,
    })
    .from(canvasVersions)
    .where(eq(canvasVersions.canvasId, id))
    .orderBy(asc(canvasVersions.number));
  return { ...canvas, versions };
}

// ---- Writes ---------------------------------------------------------------------------

/** A canvas's links: where the work comes from, like its Linear issue, Notion spec or Loom walkthrough. */
export const canvasLinksInput = z
  .array(
    z.object({
      url: z.url({ protocol: /^https$/ }).describe("A Linear, Notion, Loom, Figma or Paper link."),
      label: z.string().trim().min(1).max(80).optional().describe("What it is, like Card policy spec. Leave it out when the app's name says enough."),
    }),
  )
  .max(10);

export const newCanvasInput = z.object({
  title: z.string().trim().min(1).max(120).describe("What the work is, in a few words, sentence case."),
  description: z.string().trim().max(2000).optional().describe("One or two sentences: the problem and what changes."),
  area: z.string().trim().min(1).max(60).optional().describe("The product area, like Expenses or Cards."),
  links: canvasLinksInput.optional(),
});
export type NewCanvas = z.infer<typeof newCanvasInput>;

/** Creates a canvas in the App design space, with an empty draft as version 1. */
export async function createCanvas(input: NewCanvas, actor: Actor) {
  const db = getDb();
  const now = new Date();
  const canvas = {
    id: crypto.randomUUID(),
    space: "app-design" as const,
    title: input.title,
    description: input.description ?? "",
    area: input.area ?? null,
    links: input.links ?? [],
    createdBy: actor.userId,
    createdAt: now,
    updatedAt: now,
  };
  const draft = {
    id: crypto.randomUUID(),
    canvasId: canvas.id,
    number: 1,
    status: "draft" as const,
    system: SPACE_SYSTEM[canvas.space],
    createdAt: now,
    updatedAt: now,
  };
  const [[created]] = await db.batch([
    db.insert(canvases).values(canvas).returning(),
    db.insert(canvasVersions).values(draft),
    db.insert(activity).values({
      canvasId: canvas.id,
      actorId: actor.userId,
      via: actor.via,
      clientId: actor.clientId ?? null,
      action: "canvas.create",
      subjectType: "canvases",
      subjectId: canvas.id,
      before: null,
      after: { canvas, draft },
    }),
  ]);
  return created;
}

export const canvasStatusInput = z
  .enum(CANVAS_STATUS_VALUES)
  .describe("in_progress while it's being built, in_review when it's waiting for a review, approved once the team has signed it off.");

/** Sets a canvas's status, in one batch with its activity row, which keeps the old one. */
export async function setCanvasStatus(canvas: Canvas, status: Canvas["status"], actor: Actor) {
  return recordChange(canvas, { status }, { status: canvas.status }, "canvas.status", actor);
}

/** Assigns a canvas to someone, by Clerk user id, or to no one with null. Keeps the old assignee in its activity row. */
export async function setCanvasAssignee(canvas: Canvas, assigneeId: string | null, actor: Actor) {
  return recordChange(canvas, { assigneeId }, { assigneeId: canvas.assigneeId }, "canvas.assign", actor);
}

/** One change to a canvas's own fields, and its activity row, in one batch. */
async function recordChange(canvas: Canvas, after: Partial<Canvas>, before: Partial<Canvas>, action: string, actor: Actor) {
  const db = getDb();
  const [, [recorded]] = await db.batch([
    db.update(canvases).set({ ...after, updatedAt: new Date() }).where(eq(canvases.id, canvas.id)),
    db
      .insert(activity)
      .values({
        canvasId: canvas.id,
        actorId: actor.userId,
        via: actor.via,
        clientId: actor.clientId ?? null,
        action,
        subjectType: "canvases",
        subjectId: canvas.id,
        before,
        after,
      })
      .returning({ id: activity.id }),
  ]);
  return { activityId: recorded.id };
}

/** Replaces a canvas's links, all of them, in one batch with its activity row, which keeps the old ones. */
export async function setCanvasLinks(canvas: Canvas, links: CanvasLink[], actor: Actor) {
  const db = getDb();
  const now = new Date();
  const [, [recorded]] = await db.batch([
    db.update(canvases).set({ links, updatedAt: now }).where(eq(canvases.id, canvas.id)),
    db
      .insert(activity)
      .values({
        canvasId: canvas.id,
        actorId: actor.userId,
        via: actor.via,
        clientId: actor.clientId ?? null,
        action: "canvas.links",
        subjectType: "canvases",
        subjectId: canvas.id,
        before: { links: canvas.links },
        after: { links },
      })
      .returning({ id: activity.id }),
  ]);
  return { links, activityId: recorded.id };
}

/**
 * Archives a canvas: it leaves the lists and its draft stops taking writes (lib/drafts.ts draftFor).
 * Nothing is deleted: its versions, files and comments stay, and its page still opens from a link.
 * The activity row keeps the before and after, so setting archived_at back to null undoes it.
 * Returns that row's id. The caller has checked the canvas isn't archived already.
 */
export async function archiveCanvas(canvas: Canvas, actor: Actor) {
  const db = getDb();
  const now = new Date();
  const [, [recorded]] = await db.batch([
    db.update(canvases).set({ archivedAt: now }).where(eq(canvases.id, canvas.id)),
    db
      .insert(activity)
      .values({
        canvasId: canvas.id,
        actorId: actor.userId,
        via: actor.via,
        clientId: actor.clientId ?? null,
        action: "canvas.archive",
        subjectType: "canvases",
        subjectId: canvas.id,
        before: { archivedAt: canvas.archivedAt },
        after: { archivedAt: now.toISOString() },
      })
      .returning({ id: activity.id }),
  ]);
  return { archivedAt: now, activityId: recorded.id };
}
