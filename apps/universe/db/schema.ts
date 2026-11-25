// The review records, in Neon. They nest from canvas to comment, as the PRD's
// data model does; people are Clerk users, stored by id. Pages, topics,
// sections and frames start as the version's `structure` (its canvas.json)
// and become rows later; a comment already names its frame by key, so threads
// keep their frame across versions either way.
//
// Change this file, then `pnpm db:generate` writes the next migration in
// db/migrations. Never edit a migration that has been applied.

import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

// ---- Shared types ------------------------------------------------------------------

export const space = pgEnum("space", ["app-design", "marketing-website"]);
export const versionStatus = pgEnum("version_status", ["draft", "published"]);
/** Who made a change: the person in the app, or their Claude over MCP. */
export const via = pgEnum("via", ["app", "claude"]);

export type CanvasLink = { url: string; label?: string };
/** A version's files, path to content hash. The content sits in Blob under its hash. */
export type FileMap = Record<string, string>;

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

// ---- Canvases ------------------------------------------------------------------------

/** One piece of work. Archived, never deleted. */
export const canvases = pgTable(
  "canvases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    space: space("space").notNull().default("app-design"),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    /** The product area, like Expenses or Cards. */
    area: text("area"),
    /** Clerk user id. */
    assigneeId: text("assignee_id"),
    /** Linear, Notion, Loom or Paper links. */
    links: jsonb("links").$type<CanvasLink[]>().notNull().default([]),
    /** Clerk user id. */
    createdBy: text("created_by").notNull(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("canvases_space_updated_idx").on(t.space, t.updatedAt),
    check("canvases_title_present", sql`length(trim(${t.title})) > 0`),
  ],
);

/**
 * A canvas's draft, or a version frozen on publish. A canvas has at most one
 * draft; publishing it pins the system version and freezes its files.
 */
export const canvasVersions = pgTable(
  "canvas_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    canvasId: uuid("canvas_id")
      .notNull()
      .references(() => canvases.id),
    /** 1, 2, 3… The draft carries the number it will publish as. */
    number: integer("number").notNull(),
    status: versionStatus("status").notNull().default("draft"),
    /** The design system it is built on, like slash-app. */
    system: text("system").notNull(),
    /** Pinned when the version is published; a draft follows the system. */
    systemVersion: text("system_version"),
    /** Frozen on publish. The draft's live files are in draft_files. */
    files: jsonb("files").$type<FileMap>().notNull().default({}),
    /** Pages, topics, sections and frames: the canvas.json. */
    structure: jsonb("structure").$type<Record<string, unknown>>().notNull().default({}),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    /** Clerk user id. */
    publishedBy: text("published_by"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("canvas_versions_number_key").on(t.canvasId, t.number),
    uniqueIndex("canvas_versions_one_draft_key").on(t.canvasId).where(sql`${t.status} = 'draft'`),
    check("canvas_versions_number_positive", sql`${t.number} > 0`),
    check(
      "canvas_versions_published_complete",
      sql`(${t.status} = 'draft') or (${t.publishedAt} is not null and ${t.publishedBy} is not null and ${t.systemVersion} is not null)`,
    ),
  ],
);

/** The draft's live files: a path and the hash of its content in Blob. */
export const draftFiles = pgTable(
  "draft_files",
  {
    versionId: uuid("version_id")
      .notNull()
      .references(() => canvasVersions.id),
    path: text("path").notNull(),
    contentHash: text("content_hash").notNull(),
    size: integer("size").notNull(),
    /** Clerk user id. */
    updatedBy: text("updated_by").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.versionId, t.path] })],
);

// ---- Review ----------------------------------------------------------------------------

/**
 * A thread pinned to a frame, and its replies. The pin (x, y) is on the thread's
 * first comment only, as a fraction of the frame's width and height.
 */
export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    canvasId: uuid("canvas_id")
      .notNull()
      .references(() => canvases.id),
    versionId: uuid("version_id")
      .notNull()
      .references(() => canvasVersions.id),
    /** The frame's key, the same in every version. */
    frameKey: text("frame_key").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => comments.id),
    /** Clerk user id. */
    authorId: text("author_id").notNull(),
    via: via("via").notNull(),
    body: text("body").notNull(),
    x: real("x"),
    y: real("y"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    /** Clerk user id. */
    resolvedBy: text("resolved_by"),
    ...timestamps,
  },
  (t) => [
    index("comments_version_frame_idx").on(t.versionId, t.frameKey),
    index("comments_parent_idx").on(t.parentId),
    check("comments_body_present", sql`length(trim(${t.body})) > 0`),
    check("comments_pin_in_frame", sql`(${t.x} is null and ${t.y} is null) or (${t.x} between 0 and 1 and ${t.y} between 0 and 1)`),
  ],
);

// ---- Activity ----------------------------------------------------------------------------

/**
 * Every write, with the record before and after it, so it can be undone. Written
 * in the same batch as the change itself.
 */
export const activity = pgTable(
  "activity",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    canvasId: uuid("canvas_id").references(() => canvases.id),
    /** Clerk user id: the person, even when their Claude made the change. */
    actorId: text("actor_id").notNull(),
    via: via("via").notNull(),
    /** The OAuth client, when via is claude. */
    clientId: text("client_id"),
    /** What happened, like canvas.create. */
    action: text("action").notNull(),
    /** The table the change was in, like canvases. */
    subjectType: text("subject_type").notNull(),
    subjectId: text("subject_id").notNull(),
    before: jsonb("before"),
    after: jsonb("after"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_canvas_idx").on(t.canvasId, t.createdAt)],
);

export type Canvas = typeof canvases.$inferSelect;
export type CanvasVersion = typeof canvasVersions.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type Activity = typeof activity.$inferSelect;
