"use server";

// What the comment tool and the Comments panel write. Every role comments and replies; the
// thread's author, or a Builder and up, resolves and reopens. Each checks the role first, like
// every action, and refreshes the page so the change shows at once.
//
//   addThread        a pin and its first comment, on a frame or the board, of the draft or the latest version
//   addReply         a reply in a thread
//   resolveThread    resolves a thread, or reopens it
//   readThread       marks a thread read for the viewer, as they open it

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { COMMENT_LIMITS, CommentProblem, getThread, markThreadRead, replyToThread, setThreadResolved, startThread } from "@/lib/comments";
import { hasRole } from "@/lib/roles";

export type CommentResult = { ok: true; id: string } | { ok: false; problem: string };

// A frame's pin is a fraction of the frame; the board's (frameKey null) is in board units, on a page.
const newThread = z.object({
  canvasId: z.uuid(),
  version: z.union([z.literal("draft"), z.number().int().positive()]),
  frameKey: z.string().min(3).max(260).nullable(),
  // A page's id: its first key, at times with ~ and a number (lib/layout-changes.ts).
  page: z.string().regex(/^[a-z0-9][a-z0-9-]{0,47}(~\d{1,4})?$/).nullable(),
  x: z.number().finite(),
  y: z.number().finite(),
  body: z.string().max(COMMENT_LIMITS.body),
});

export async function addThread(input: z.input<typeof newThread>): Promise<CommentResult> {
  const viewer = await requireUser();
  const parsed = newThread.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "That comment couldn't be saved. Reload the canvas and try again." };
  return saved(async () => (await startThread(parsed.data, { userId: viewer.userId, via: "app" })).id);
}

const reply = z.object({ threadId: z.uuid(), body: z.string().max(COMMENT_LIMITS.body) });

export async function addReply(input: z.input<typeof reply>): Promise<CommentResult> {
  const viewer = await requireUser();
  const parsed = reply.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "That reply couldn't be saved. Reload the canvas and try again." };
  return saved(async () => {
    const thread = await getThread(parsed.data.threadId);
    if (!thread) throw new CommentProblem("That thread isn't there any more.");
    return (await replyToThread(thread.root, parsed.data.body, { userId: viewer.userId, via: "app" })).id;
  });
}

const resolve = z.object({ threadId: z.uuid(), resolved: z.boolean() });

export async function resolveThread(input: z.input<typeof resolve>): Promise<CommentResult> {
  const viewer = await requireUser();
  const parsed = resolve.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "That couldn't be saved. Reload the canvas and try again." };
  return saved(async () => {
    const thread = await getThread(parsed.data.threadId);
    if (!thread) throw new CommentProblem("That thread isn't there any more.");
    // The page hides the button from anyone else; refuse a request that doesn't.
    if (thread.root.authorId !== viewer.userId && !hasRole(viewer.role, "builder")) {
      throw new CommentProblem(`Only whoever started the thread, or a Builder, can ${parsed.data.resolved ? "resolve" : "reopen"} it.`);
    }
    return (await setThreadResolved(thread.root, parsed.data.resolved, { userId: viewer.userId, via: "app" })).id;
  });
}

const read = z.object({ threadId: z.uuid(), upTo: z.uuid() });

/**
 * Marks a thread read for the viewer, up to the newest comment their page showed them, as they open
 * it or close it. Every role reads every thread. No refresh: the page already shows it read. False
 * when it didn't save, so the page shows it unread again.
 */
export async function readThread(input: z.input<typeof read>): Promise<boolean> {
  const viewer = await requireUser();
  const parsed = read.safeParse(input);
  if (!parsed.success) return false;
  try {
    const thread = await getThread(parsed.data.threadId);
    return thread ? await markThreadRead(viewer.userId, thread, parsed.data.upTo) : false;
  } catch (error) {
    console.error("Marking a thread read failed", error);
    return false;
  }
}

/** Runs a write: a refusal comes back as its message, anything else as a plain one. */
async function saved(write: () => Promise<string>): Promise<CommentResult> {
  try {
    const id = await write();
    refresh();
    return { ok: true, id };
  } catch (error) {
    if (error instanceof CommentProblem) return { ok: false, problem: error.message };
    console.error("Comment write failed", error);
    return { ok: false, problem: "Something went wrong, and nothing was saved. Try again in a moment." };
  }
}
