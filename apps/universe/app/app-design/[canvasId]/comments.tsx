"use client";

// Comments on a canvas: the comment tool, the pins on frames, the thread and composer popups by
// each pin, the Comments panel on the right and the floating toolbar that picks the tool.
//
// Pins sit in React Flow's viewport portal, one layer over every frame, so no frame covers a pin or
// an open popup. A frame's pins are placed on its box there, as fractions of the 1440x900 page, so
// they move and zoom with the board; they keep their size on screen as it zooms (--pin-scale, set by the board). A frame
// takes pins while the comment tool is on: a layer over it takes the click instead of waking it.
// Step frames always take pins; a Prototype only while it's asleep, showing its first step. While
// it plays, its pins hide and the comment tool passes it by: a comment on a later screen goes on
// that step's frame.
//
// A click on the board outside any frame pins a thread to the board itself, for a comment about
// the work as a whole. Those pins are in board units, and show only on the page they were left on.

import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { ViewportPortal } from "@xyflow/react";
import { ArrowCounterClockwise, ChatCircle, CheckCircle, Cursor, Hand, PaperPlaneRight, X } from "@phosphor-icons/react";
import {
  Button,
  CanvasSidebarTitle,
  Comment,
  CommentPin,
  CommentPopup,
  CommentRow,
  IconButton,
  SegmentedControl,
  Textarea,
  CanvasToolbar,
  CanvasToolbarTool,
  CanvasToolbarTools,
  Timestamp,
  ScrollArea,
} from "@slash-universe/internal-app";
import { boardThreadPage, type BoardModel, type FrameInfo } from "@/lib/board-model";
import type { FrameKey } from "@/lib/frame-keys";
import { addReply, addThread, resolveThread } from "./comment-actions";
import type { FrameBox } from "./board-layout";
import type { CommentView, PersonView, ThreadView } from "./canvas-view";

export type Tool = "select" | "hand" | "comment";

/**
 * What's open: a thread, by its pin on the board or in the panel when its frame isn't there; or a
 * new comment, on a frame (x and y fractions of it) or on the board (frameKey null, board units).
 */
export type OpenComment = { kind: "thread"; id: string; where: "board" | "panel" } | { kind: "new"; frameKey: FrameKey | null; x: number; y: number } | null;

export type CommentFilter = "open" | "resolved";

export type CommentsState = {
  canvasId: string;
  /** Where new threads go: the shown version. */
  version: "draft" | number;
  threads: ThreadView[];
  model: BoardModel;
  /** The key of the page the board shows; null before there's one. */
  page: string | null;
  /** Threads by the frame they're pinned to; under null, the shown page's own, outside any frame. */
  byFrame: Map<FrameKey | null, ThreadView[]>;
  frames: Map<FrameKey, FrameInfo>;
  /** The frames' steps are known; until then a step's thread can't be placed, nor called removed. */
  flowsKnown: boolean;
  tool: Tool;
  open: OpenComment;
  setOpen: (open: OpenComment) => void;
  filter: CommentFilter;
  me: PersonView;
  canStart: boolean;
  canReply: boolean;
};

export const CommentsContext = createContext<CommentsState | null>(null);

function useComments() {
  const comments = useContext(CommentsContext);
  if (!comments) throw new Error("Comments render inside a CommentsContext.");
  return comments;
}

// ---- Words ---------------------------------------------------------------------------

/** When a comment was left, by the app's one rule for dates. */
function When({ at }: { at: string }) {
  return <Timestamp date={at} />;
}

const via = (c: CommentView) => (c.via === "claude" ? "via Claude" : undefined);
const replies = (n: number) => (n ? `${n} ${n === 1 ? "reply" : "replies"}` : null);
const versionLabel = (v: ThreadView["version"]) => (v ? (v.status === "draft" ? `draft v${v.number}` : `v${v.number}`) : null);

/** Where a thread is: its frame's short name, "Canvas" for one on the board, with its page when there are several, "Frame removed", or a wait while the steps load. */
function frameName(thread: ThreadView, c: CommentsState) {
  if (thread.frameKey === null) {
    const page = boardThreadPage(c.model, thread.page);
    if (!page) return thread.page === null ? "Canvas" : "Page removed";
    return c.model.pages.length > 1 ? `Canvas · ${page.title}` : "Canvas";
  }
  const frame = c.frames.get(thread.frameKey);
  if (frame) return frame.short;
  const isStep = thread.frameKey.split("/").length === 3;
  return isStep && !c.flowsKnown ? "Loading its frame" : "Frame removed";
}

/** A thread from another version, on the draft: say which. */
function fromElsewhere(thread: ThreadView, version: CommentsState["version"]) {
  if (!thread.version) return null;
  const here = version === "draft" ? thread.version.status === "draft" : thread.version.status === "published" && thread.version.number === version;
  return here ? null : versionLabel(thread.version);
}

// ---- Frames --------------------------------------------------------------------------

/** Click and pointer events inside a frame's comments stay there: they don't pick or wake the frame. */
const keep = (event: MouseEvent) => event.stopPropagation();

/** The pins to draw: open threads, resolved ones under the resolved filter, and the one that's open. */
function pinned(threads: ThreadView[] | undefined, c: CommentsState) {
  return (threads ?? []).filter((t) => !t.resolved || c.filter === "resolved" || (c.open?.kind === "thread" && c.open.id === t.id));
}

/** How many open threads a frame has, by its key. */
export function useOpenThreads() {
  const { byFrame } = useComments();
  return (key: FrameKey) => (byFrame.get(key) ?? []).filter((t) => !t.resolved).length;
}

/** Where on an element a click landed, as fractions of it. */
function spotIn(event: MouseEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  return { x: clamp((event.clientX - box.left) / box.width), y: clamp((event.clientY - box.top) / box.height) };
}

/**
 * For a section of a spec page: with the comment tool, a click anywhere on it, outside its frames,
 * starts a comment there. Undefined with the other tools. SpecComments draws its pins.
 */
export function usePlacePin(frameKey: FrameKey) {
  const c = useComments();
  if (c.tool !== "comment" || !c.canStart) return undefined;
  return (event: MouseEvent<HTMLElement>) => {
    // Enter or Space on one of its buttons is a click too, with no pointer to pin at. Pointer clicks
    // go through the buttons while the tool is on (board.css).
    if (event.detail === 0) return;
    event.stopPropagation();
    if (c.open) return c.setOpen(null);
    c.setOpen({ kind: "new", frameKey, ...spotIn(event) });
  };
}

/** Over one frame, the same size: the layer that takes the comment tool's clicks, or the hand's. */
export function FrameCommentTool({ frameKey, takesPins }: { frameKey: FrameKey; takesPins: boolean }) {
  const c = useComments();
  const placing = c.tool === "comment" && takesPins && c.canStart;

  const place = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    // With a thread or a comment open, a click elsewhere closes it first, as on the board.
    if (c.open) return c.setOpen(null);
    c.setOpen({ kind: "new", frameKey, ...spotIn(event) });
  };

  return (
    <div className="pointer-events-none absolute inset-0">
      {placing ? <div aria-hidden className="nodrag nopan pointer-events-auto absolute inset-0 cursor-crosshair" onClick={place} /> : null}
      {/* The hand tool pans over frames too, and a click doesn't wake them. */}
      {c.tool === "hand" ? <div aria-hidden className="pointer-events-auto absolute inset-0" onClick={keep} /> : null}
    </div>
  );
}

/**
 * On a spec page, over a section or one of its frames: its pins, drawn in the page itself, since the
 * page's height, and so where its sections are, is only known once it's drawn. The board raises the
 * page while one is open. Over a frame (`frame`), it takes the comment tool's clicks too; a section
 * takes them with usePlacePin.
 */
export function SpecComments({ frameKey, frame = false }: { frameKey: FrameKey; frame?: boolean }) {
  return (
    <>
      {frame ? <FrameCommentTool frameKey={frameKey} takesPins /> : null}
      <div className="board-pins pointer-events-none absolute inset-0">
        <Pins frameKey={frameKey} />
      </div>
    </>
  );
}

/** One place's comments, a frame's or the board's: its pins, and a new one's composer. */
function Pins({ frameKey }: { frameKey: FrameKey | null }) {
  const c = useComments();
  const composing = c.open?.kind === "new" && c.open.frameKey === frameKey ? c.open : null;
  return (
    <>
      {pinned(c.byFrame.get(frameKey), c).map((t) => (
        <ThreadPin key={t.id} thread={t} />
      ))}
      {composing ? <NewComment frameKey={frameKey} x={composing.x} y={composing.y} /> : null}
    </>
  );
}

/**
 * The shown page's comments, on its frames and on the board around them. In the viewport portal, so
 * board units are pixels and they pan and zoom with the frames. A frame's layer has no z-index, so
 * an open thread goes over every other pin, whichever frame it's on. `playing` is the frame whose
 * pins hide: a Prototype that's awake.
 */
export function BoardComments({ boxes, playing }: { boxes: FrameBox[]; playing: string | null }) {
  return (
    <ViewportPortal>
      <Pins frameKey={null} />
      {boxes.map((b) =>
        b.nodeId === playing ? null : (
          <div key={b.nodeId} className="pointer-events-none absolute" style={{ left: b.x, top: b.y, width: b.width, height: b.height }}>
            <Pins frameKey={b.frameKey} />
          </div>
        ),
      )}
    </ViewportPortal>
  );
}

/**
 * A spot: a zero-size box at the point, which keeps its size on screen as the board zooms. On a
 * frame, x and y are fractions of it; on the board (onBoard), board units.
 */
function Spot({ x, y, onBoard, raised, children }: { x: number; y: number; onBoard: boolean; raised?: boolean; children: ReactNode }) {
  const at = onBoard ? { left: x, top: y } : { left: `${x * 100}%`, top: `${y * 100}%` };
  return (
    <div className="absolute size-0" style={{ ...at, scale: "var(--pin-scale, 1)", transformOrigin: "0 0", zIndex: raised ? 20 : 1 }}>
      {children}
    </div>
  );
}

/** Popups open beside their pin, top edges level: the pin is 24px, and 8px apart. */
const BESIDE_PIN = "nodrag nopan nowheel pointer-events-auto absolute -top-6 left-8 cursor-auto select-text";
/** A popup keeps its size on screen however far the board zooms out; its pin shrinks below 0.6. */
const POPUP_SCALE = { scale: "calc(var(--popup-scale, 1) / var(--pin-scale, 1))", transformOrigin: "0 0" } as const;

function ThreadPin({ thread }: { thread: ThreadView }) {
  const c = useComments();
  const open = c.open?.kind === "thread" && c.open.id === thread.id;
  return (
    <Spot x={thread.x} y={thread.y} onBoard={thread.frameKey === null} raised={open}>
      <CommentPin
        name={thread.author.name}
        label={`${thread.author.name}'s comment${open ? ", open" : thread.unread ? ", unread" : ""}`}
        state={open ? "open" : thread.unread ? "unread" : thread.resolved ? "resolved" : "default"}
        className="nodrag nopan pointer-events-auto absolute bottom-0 left-0"
        onClick={(event) => {
          event.stopPropagation();
          c.setOpen(open ? null : { kind: "thread", id: thread.id, where: "board" });
        }}
      />
      {open && c.open?.kind === "thread" && c.open.where === "board" ? (
        <div className={BESIDE_PIN} style={POPUP_SCALE} onClick={keep}>
          <ThreadCard thread={thread} />
        </div>
      ) : null}
    </Spot>
  );
}

/** The thread: its comments, resolve or reopen, and a reply field. On the board or in the panel. */
export function ThreadCard({ thread, className }: { thread: ThreadView; className?: string }) {
  const c = useComments();
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState<"reply" | "resolve" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const elsewhere = fromElsewhere(thread, c.version);

  const send = async () => {
    if (!reply.trim() || busy) return;
    setBusy("reply");
    setProblem(null);
    const result = await addReply({ threadId: thread.id, body: reply });
    setBusy(null);
    if (result.ok) setReply("");
    else setProblem(result.problem);
  };

  const toggleResolved = async () => {
    if (busy) return;
    setBusy("resolve");
    setProblem(null);
    const resolving = !thread.resolved;
    const result = await resolveThread({ threadId: thread.id, resolved: resolving });
    setBusy(null);
    if (!result.ok) setProblem(result.problem);
    // A resolved thread leaves the open list and its pin hides; so does its popup.
    else if (resolving && c.filter === "open") c.setOpen(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    } else if (event.key === "Escape") {
      event.preventDefault();
      c.setOpen(null);
    }
  };

  return (
    <CommentPopup
      aria-label={`${thread.author.name}'s thread on ${frameName(thread, c)}`}
      className={className}
      title={elsewhere ? `${frameName(thread, c)} · ${elsewhere}` : frameName(thread, c)}
      actions={
        <>
          {thread.canResolve ? (
            <IconButton
              size="xs"
              icon={thread.resolved ? <ArrowCounterClockwise /> : <CheckCircle />}
              label={thread.resolved ? "Reopen" : "Resolve"}
              disabled={busy !== null}
              onClick={toggleResolved}
            />
          ) : null}
          <IconButton size="xs" icon={<X />} label="Close" onClick={() => c.setOpen(null)} />
        </>
      }
      footer={
        c.canReply ? (
          <Textarea
            aria-label="Reply"
            placeholder="Reply"
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            onKeyDown={onKeyDown}
            // Read-only while it sends, so it keeps the focus for the next reply.
            readOnly={busy === "reply"}
            end={<IconButton size="xs" icon={<PaperPlaneRight />} label="Send" disabled={!reply.trim() || busy !== null} onClick={send} />}
          />
        ) : null
      }
    >
      <Comment name={thread.author.name} src={thread.author.imageUrl ?? undefined} time={<When at={thread.at} />} meta={via(thread)} lead>
        {thread.body}
      </Comment>
      {thread.replies.map((r) => (
        <Comment key={r.id} name={r.author.name} src={r.author.imageUrl ?? undefined} time={<When at={r.at} />} meta={via(r)}>
          {r.body}
        </Comment>
      ))}
      {thread.resolved ? (
        <p className="flex items-center gap-1.5 text-label-12 text-tertiary">
          <CheckCircle className="size-icon-sm shrink-0" /> Resolved by {thread.resolved.by.name}, <When at={thread.resolved.at} />
        </p>
      ) : null}
      {problem ? <p className="text-body-12 text-danger">{problem}</p> : null}
    </CommentPopup>
  );
}

/** A new comment where the comment tool was clicked: the viewer's pin and a composer. */
function NewComment({ frameKey, x, y }: { frameKey: FrameKey | null; x: number; y: number }) {
  const c = useComments();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // Closed while it posts, by Escape or a page change: the thread is saved, but doesn't open.
  const closed = useRef(false);
  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
    };
  }, []);
  const where = frameKey === null ? "Canvas" : (c.frames.get(frameKey)?.short ?? "this frame");

  const post = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setProblem(null);
    const page = frameKey === null ? (c.model.pages.find((p) => p.key === c.page)?.id ?? null) : null;
    const result = await addThread({ canvasId: c.canvasId, version: c.version, frameKey, page, x, y, body: text });
    if (closed.current) return;
    setBusy(false);
    if (result.ok) c.setOpen({ kind: "thread", id: result.id, where: "board" });
    else setProblem(result.problem);
  };

  return (
    <Spot x={x} y={y} onBoard={frameKey === null} raised>
      <CommentPin name={c.me.name} label="Your new comment" state="open" tabIndex={-1} className="pointer-events-none absolute bottom-0 left-0" />
      <div className={BESIDE_PIN} style={POPUP_SCALE} onClick={keep}>
        <CommentPopup
          aria-label={`New comment on ${where}`}
          title={where}
          footer={
            <div className="flex flex-col gap-3">
              <Textarea
                variant="bare"
                aria-label="Comment"
                placeholder="Add a comment"
                rows={2}
                autoFocus
                value={text}
                readOnly={busy}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    void post();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    c.setOpen(null);
                  }
                }}
              />
              <div className="flex items-center justify-between gap-2">
                {problem ? <p className="min-w-0 text-body-12 text-danger">{problem}</p> : <span />}
                <Button size="sm" variant="cta" loading={busy} disabled={!text.trim()} onClick={post}>
                  Post
                </Button>
              </div>
            </div>
          }
        />
      </div>
    </Spot>
  );
}

// ---- The panel -----------------------------------------------------------------------

/**
 * The Comments panel, in the right column under Review: the version's threads, open ones first by
 * default, resolved ones behind the filter. A row zooms to its frame and opens the thread there; a
 * thread whose frame isn't on the board opens in the panel.
 */
export function CommentsPanel({ onPick, onFilter, latest }: { onPick: (thread: ThreadView) => void; onFilter: (filter: CommentFilter) => void; latest: number | null }) {
  const c = useComments();
  const open = c.threads.filter((t) => !t.resolved);
  const resolved = c.threads.filter((t) => t.resolved);
  // Newest first.
  const list = [...(c.filter === "open" ? open : resolved)].reverse();
  const inPanel = c.open?.kind === "thread" && c.open.where === "panel" ? c.threads.find((t) => c.open?.kind === "thread" && t.id === c.open.id) : undefined;
  const selected = c.open?.kind === "thread" ? c.open.id : null;

  return (
    <>
      <CanvasSidebarTitle title="Comments" className="px-3 pt-3 pb-1" />
      {c.threads.length ? (
        <div className="flex shrink-0 items-center px-3 pt-1 pb-1">
          <SegmentedControl<CommentFilter>
            size="sm"
            fill
            label="Show"
            value={c.filter}
            onValueChange={onFilter}
            options={[
              { value: "open", label: "Open", count: open.length },
              { value: "resolved", label: "Resolved", count: resolved.length },
            ]}
          />
        </div>
      ) : null}
      {!c.canStart && c.threads.length ? (
        <p className="shrink-0 px-3 pb-2 text-body-12 text-tertiary">
          {latest === null ? "Comments are read-only here." : `New comments go on v${latest}, the latest version, or on the draft.`}
        </p>
      ) : null}
      {inPanel ? (
        <ScrollArea fade scrollbar={false} contentClassName="flex flex-col gap-2 p-2">
          <ThreadCard thread={inPanel} className="w-full bg-secondary material-flat" />
        </ScrollArea>
      ) : null}
      {c.threads.length ? (
        <ScrollArea fade scrollbar={false}>
          <div className="flex flex-col px-1.5 pb-1.5" role="list">
            {list.map((t) => (
              <div key={t.id} role="listitem">
                <CommentRow
                  name={t.author.name}
                  src={t.author.imageUrl ?? undefined}
                  time={<When at={t.at} />}
                  body={t.body}
                  meta={[fromElsewhere(t, c.version), frameName(t, c), replies(t.replies.length)].filter(Boolean).join(" · ")}
                  selected={t.id === selected}
                  onClick={() => onPick(t)}
                />
              </div>
            ))}
            {!list.length ? <p className="px-1.5 py-3 text-body-13 text-tertiary">{c.filter === "resolved" ? "No resolved comments" : "No open comments"}</p> : null}
          </div>
        </ScrollArea>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 px-6 pb-12 text-center">
          <p className="text-label-14-medium text-primary">No comments yet</p>
          <p className="text-body-13 text-tertiary">
            {c.canStart
              ? "Pick the comment tool in the toolbar, then click a frame to leave one."
              : latest === null
                ? "Comments are read-only here."
                : `New comments go on v${latest}, the latest version, or on the draft.`}
          </p>
        </div>
      )}
    </>
  );
}

// ---- The toolbar ---------------------------------------------------------------------

export function CanvasTools({ tool, onTool, canComment }: { tool: Tool; onTool: (tool: Tool) => void; canComment: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
      <CanvasToolbar label="Canvas tools" className="pointer-events-auto">
        <CanvasToolbarTools<Tool> label="Tool" value={tool} onValueChange={onTool}>
          <CanvasToolbarTool value="select" icon={<Cursor />} label="Select" shortcut="V" />
          <CanvasToolbarTool value="hand" icon={<Hand />} label="Hand" shortcut="H" />
          <CanvasToolbarTool value="comment" icon={<ChatCircle />} label="Comment" shortcut="C" disabled={!canComment} />
        </CanvasToolbarTools>
      </CanvasToolbar>
    </div>
  );
}
