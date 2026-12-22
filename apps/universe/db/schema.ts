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
  boolean,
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
import { CANVAS_STATUS_VALUES } from "../lib/canvas-status";

// ---- Shared types ------------------------------------------------------------------

export const space = pgEnum("space", ["app-design", "marketing-website"]);
export const versionStatus = pgEnum("version_status", ["draft", "published"]);
/** Where a canvas's work stands: being built, waiting for a review, or approved. */
export const canvasStatus = pgEnum("canvas_status", CANVAS_STATUS_VALUES);
/** Who made a change: the person in the app, or their Claude over MCP. */
export const via = pgEnum("via", ["app", "claude"]);

export type CanvasLink = { url: string; label?: string };

/** What a draft file imports: other draft files (as paths without extensions) and icons by name. */
/**
 * What a file builds with, found as it's written (lib/prototypes/components.ts), for the rule that a
 * prototype builds only with components: the system's, or custom ones in blocks/, each with a topic.
 * `defines`: its own components (capitalized functions that return JSX). `restyled`: the system's
 * components it gives look classes or a style to. `drawn`: plain elements it draws a surface on,
 * like a div with a border and rounded corners. `uses`: the system's components it imports.
 * `reads`: it reads a playground's settings with the kit's useControls(), so it's a playground's screen.
 */
export type FileComponents = {
  defines: { name: string; exported: boolean; default: boolean; line: number }[];
  restyled: { component: string; classes: string[]; style: boolean; line: number }[];
  drawn: { tag: string; classes: string[]; line: number }[];
  /** Left out in a file written before specs. */
  uses?: string[];
  reads?: boolean;
};
export type FileImports = { draft: string[]; icons: string[]; components?: FileComponents };
/** One file of a version: its source and compiled module, each in Blob under its content hash. */
export type FileRef = { source: string; module: string; size: number; imports: FileImports; classes: string[] };
/** A published version's files, by path. A draft's live files are in draft_files. */
export type FileMap = Record<string, FileRef>;

/** Pages, topics, sections: the canvas.json. Frames come from each flow's steps. */
export type StructureSection = {
  key: string;
  kind: "prototype" | "flow";
  title: string;
  flow: string;
  note?: string;
  /** On a components page: the frame's window in px, the component with room around it, or filling it. */
  frame?: { width: number; height: number; fill?: boolean };
  /** In a topic with directions, the direction this section belongs to, by key. */
  direction?: string;
};
/**
 * One way of solving a topic, beside others: its own row, with its own Prototype and flows. Lettered
 * A, B, C in order. `note` says what's different about it.
 */
export type StructureDirection = { key: string; title: string; note?: string };
/**
 * On a components page, a whole component can come in variants: rival versions of it, one of which
 * survives the pick. Each variant is its own root topic with its own complete tree of parts, parts
 * the variants share included. The first variant leaves `of` out; the others name it as `of`. They
 * are lettered A, B, C in page order.
 */
export type StructureVariant = { of?: string; title: string; note?: string };
/**
 * A setting of a component's playground: `prop` is the component's own prop, which the playground's
 * screen reads with useControls(). `group` is the heading it sits under, like Look, Parts or
 * Content; `under` names the setting it belongs to, and it shows only while that switch is on, or
 * while that enum is one of `is`.
 */
export type SpecControl = {
  prop: string;
  label: string;
  type: "enum" | "boolean" | "text";
  group?: string;
  /** An enum's values, in order. */
  options?: string[];
  default?: string | boolean;
  under?: string;
  is?: string[];
};
/** Something the component renders. `component` is the system component it is; without one it's new. `topic` has its own spec. */
export type SpecPart = { name: string; note: string; component?: string; topic?: string };
/** One measured part: `part` is the data-part it's marked with in the block, which the drawing's number points at. */
export type SpecMeasure = { name: string; part?: string; measures: string; token?: string };
/** What people do, as keys, words or both, and what happens then. */
export type SpecBehavior = { keys?: string[]; when?: string; does: string };
/**
 * A component's spec, below its playground and states (which are the topic's sections): what it's made
 * of, what it measures and what it does. `anatomy.states` are the states to draw, as
 * <section>/<step>, for optional parts that aren't all there at once; the first state otherwise.
 */
export type TopicSpec = {
  controls?: SpecControl[];
  parts?: SpecPart[];
  anatomy?: { states?: string[]; items: SpecMeasure[] };
  behavior?: SpecBehavior[];
};
/**
 * One part of the work: a row on a page of screens, or one component on a components page. There,
 * `parent` names the topic of the component it's a part of, so the page reads as a tree: the whole
 * component, then its parts. A whole component (no parent) can be a `variant`.
 *
 * On a components page each topic is a custom component of the prototype's own: `block` is its file,
 * like blocks/chat/Composer.tsx, which the screens import too, so a change to it shows everywhere.
 * `base` names the design system component it changes, like Button, when it restyles or rebuilds
 * one: reviewers see what it's based on, and can decide to add a prop to the original instead.
 */
export type StructureTopic = {
  key: string;
  title: string;
  note?: string;
  parent?: string;
  variant?: StructureVariant;
  block?: string;
  base?: string;
  spec?: TopicSpec;
  directions?: StructureDirection[];
  sections: StructureSection[];
};
/**
 * A page of the canvas. Screens: full pages of the app, played in a browser-sized window.
 * Components: proposed components, each shown on its own, sized to fit.
 * `id`: what its comments are saved with. It's the page's first key, so it isn't written until a rename,
 * or a new page with a freed key, makes the two differ; read it with pageId in lib/structure.ts.
 */
export type StructurePage = { key: string; title: string; kind: "screens" | "components"; note?: string; id?: string; topics: StructureTopic[] };
export type Structure = {
  pages?: StructurePage[];
  /** Before pages: one page of screens. Read through lib/structure.ts, which turns it into one. */
  topics?: StructureTopic[];
};

/** A version folder a frame loads, as ds:publish published it. */
export type RuntimeRef = { version: string; path: string };
/** The runtimes a version renders on: pinned when it's published, the latest for a draft. */
export type RuntimePins = {
  system: RuntimeRef & { fontFaces: string };
  kit: RuntimeRef;
  react: RuntimeRef & { files: Record<string, string> };
  phosphor: RuntimeRef;
};

/** What the frames last reported for a draft: errors, and the flows they found. */
export type RenderReport = {
  /** The draft's files as they were rendered; a report for older files is out of date. */
  revision: string;
  at: string;
  errors: { phase: string; file: string | null; message: string }[];
  flows: { file: string; title: string; steps: { key: string; title: string; route: string; note?: string }[] }[];
};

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
    /** Where the work stands. Starts in progress. */
    status: canvasStatus("status").notNull().default("in_progress"),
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
    /** The system, kit, React and icons it renders on. Pinned on publish; a draft follows the latest. */
    runtime: jsonb("runtime").$type<RuntimePins>(),
    /** Frozen on publish. The draft's live files are in draft_files. */
    files: jsonb("files").$type<FileMap>().notNull().default({}),
    /** Pages, topics, sections and frames: the canvas.json. */
    structure: jsonb("structure").$type<Structure>().notNull().default({}),
    /** The prototype's own classes (flex, gap-4…) as CSS, from a Tailwind pass over its files. */
    prototypeCss: text("prototype_css").notNull().default(""),
    /** What the frames last reported: render errors and flows. The draft's only. */
    renderReport: jsonb("render_report").$type<RenderReport>(),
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

/**
 * The draft's live files: a path, the hash of its source in Blob, and the hash of the module esbuild
 * made from it, also in Blob.
 */
export const draftFiles = pgTable(
  "draft_files",
  {
    versionId: uuid("version_id")
      .notNull()
      .references(() => canvasVersions.id),
    path: text("path").notNull(),
    contentHash: text("content_hash").notNull(),
    moduleHash: text("module_hash").notNull().default(""),
    size: integer("size").notNull(),
    imports: jsonb("imports").$type<FileImports>().notNull().default({ draft: [], icons: [] }),
    /** Class names the file may use, for the prototype's Tailwind pass. */
    classes: jsonb("classes").$type<string[]>().notNull().default([]),
    /** Clerk user id. */
    updatedBy: text("updated_by").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.versionId, t.path] })],
);

// ---- Review ----------------------------------------------------------------------------

/**
 * A thread pinned to a frame, or to the board itself, and its replies. The pin
 * (x, y) is on the thread's first comment only: on a frame, as a fraction of the
 * frame's width and height; on the board, in board units (a frame is 256 by 160).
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
    /** The frame's key, the same in every version; null for a thread on the board, outside any frame. */
    frameKey: text("frame_key"),
    /**
     * For a thread on the board, the id of the page it's on (pageId in lib/structure.ts), which a
     * rename keeps. Null on a frame's thread, whose frame says the page, and on a board thread from
     * before pages were saved: it shows on the first page.
     */
    page: text("page"),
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
    // A pin on a frame stays inside it; one on the board can be anywhere on it.
    check(
      "comments_pin_in_frame",
      sql`(${t.x} is null and ${t.y} is null) or (${t.frameKey} is null and ${t.x} is not null and ${t.y} is not null) or (${t.x} between 0 and 1 and ${t.y} between 0 and 1)`,
    ),
  ],
);

/**
 * When each person last read each thread: set as they open it. A thread is unread for them while
 * it has a comment by someone else newer than this, or no row at all. Not history and not undoable,
 * so no activity row.
 */
export const commentReads = pgTable(
  "comment_reads",
  {
    /** Clerk user id. */
    userId: text("user_id").notNull(),
    /** The thread's first comment. */
    threadId: uuid("thread_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.threadId] })],
);

// ---- Presence ----------------------------------------------------------------------------

/**
 * Who has a canvas open right now: one row per person, canvas and browser tab, touched every few
 * seconds while the page is open. Someone whose rows are all older than 45 seconds has left; old
 * rows are swept now and then. Not history and not undoable, so no activity row.
 */
export const canvasPresence = pgTable(
  "canvas_presence",
  {
    canvasId: uuid("canvas_id")
      .notNull()
      .references(() => canvases.id, { onDelete: "cascade" }),
    /** Clerk user id. */
    userId: text("user_id").notNull(),
    /** A random id for the browser tab, so closing one tab leaves the person's others. */
    tab: text("tab").notNull().default(""),
    /** The page of the canvas they're on, by key; null before their board has picked one. */
    page: text("page"),
    /** Their tab is in the background. */
    idle: boolean("idle").notNull().default(false),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.canvasId, t.userId, t.tab] }), index("canvas_presence_seen_idx").on(t.lastSeenAt)],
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

// ---- MCP clients -------------------------------------------------------------------------

/**
 * When each person's AI client last used the MCP server, one row per OAuth client (Claude Code,
 * claude.ai, Codex, Cursor, …). The account box shows it as the MCP status. It is all the app can
 * know: a client only calls when it starts a session or uses a tool, so a quiet one may still be
 * connected, or may have been removed.
 */
export const mcpClients = pgTable(
  "mcp_clients",
  {
    /** Clerk user id. */
    userId: text("user_id").notNull(),
    /** The OAuth client the token was issued to. */
    clientId: text("client_id").notNull(),
    /** What the client calls itself when it starts a session, like claude-code; null until it has. */
    clientName: text("client_name"),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.clientId] })],
);

export type Canvas = typeof canvases.$inferSelect;
export type CanvasVersion = typeof canvasVersions.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type Activity = typeof activity.$inferSelect;
