"use client";

// A canvas: a read-only board of real pages, with a summary panel on its left. One row per topic:
// the Prototype, which shows its first step until Play and then runs live, and a column of Flow
// sections, each a frame per step that wakes when clicked. One frame is awake at a time; waking
// another puts it back to sleep, from its step again. Connectors run from the Prototype to each
// flow; the one it plays is darker.
//
// The page refreshes its records every 3 seconds, so Claude's writes and new versions show up, and
// tells the server what the draft's frames found: render errors and flows, for Claude to read.

import "@xyflow/react/dist/base.css";
import "./board.css";

import { useCallback, useContext, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Background,
  BackgroundVariant,
  getViewportForBounds,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useKeyPress,
  useReactFlow,
  useViewport,
  type EdgeTypes,
  type NodeChangeset,
  type NodeTypes,
} from "@xyflow/react";
import { Browser, CaretDown, Cube, FlowArrow, MonitorPlay, Rows, SquaresFour, Warning } from "@phosphor-icons/react";
import {
  AvatarGroup,
  Button,
  CanvasDirectionMark,
  CanvasHeader,
  CanvasHeaderBack,
  CanvasSidebar,
  EmptyState,
  Layer,
  Layers,
  PageList,
  PageListItem,
  Menu,
  MenuGroupLabel,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  Timestamp,
  TooltipProvider,
  type Key,
} from "@slash-universe/internal-app";
import type { CanvasLink, RenderReport, Structure } from "@/db/schema";
import { boardFrames, boardThreadPage, nodeIds, statesOf } from "@/lib/board-model";
import { SPEC_PARTS, type FrameKey, type SpecPartKey } from "@/lib/frame-keys";
import { FRAME_PAN, isFrameZoom, type FrameMessage } from "@/components/frames/prototype-frame";
import { useFrameSource } from "@/components/frames/use-frame-source";
import { reportRender } from "./actions";
import type { CanvasStatus } from "@/lib/canvas-status";
import { CanvasLinks } from "./canvas-links";
import { CopyLink, ReviewPanel, type AssigneeOption } from "./canvas-status";
import { readThread } from "./comment-actions";
import { heartbeat } from "./presence-actions";
import { boardElements, boardModel, frameBoxes, layerNodes, shownPage, type BoardModel, type BoardNode, type Flows, type PageModel, type PrototypeModel, type RowModel, type SpecSizes, type TopicModel } from "./board-layout";
import { BoardComments, CanvasTools, CommentsContext, CommentsPanel, type CommentFilter, type CommentsState, type OpenComment, type Tool } from "./comments";
import {
  BoardContext,
  BootQueue,
  ConnectorEdgeView,
  DEFAULT_VIEW,
  DirectionNodeView,
  PrototypeNodeView,
  PrototypePlayer,
  SectionNodeView,
  StepNodeView,
  TopicNodeView,
  WaitingNodeView,
  type BoardState,
  type FrameView,
  type Start,
} from "./board-nodes";
import { BranchEdgeView, PlaygroundSettings, specDefaults, SpecNodeView } from "./spec-node";

export type VersionSummary = {
  number: number;
  status: "draft" | "published";
  systemVersion: string | null;
  /** When it was published, or for the draft when it last changed. */
  at: string;
};

/** The version the canvas shows: the latest published one, unless the picker asked for another. */
export type ShownVersion = {
  status: "draft" | "published";
  number: number;
  system: string;
  systemVersion: string | null;
  revision: string | null;
  files: string[];
  missingImports: Record<string, string[]>;
  structure: Structure;
  problem: string | null;
  report: Pick<RenderReport, "at" | "errors" | "flows"> | null;
};

export type PersonView = { id: string; name: string; imageUrl: string | null };
export type CommentView = { id: string; author: PersonView; via: "app" | "claude"; body: string; at: string };
/** A thread the shown version shows: its first comment, with the pin, and its replies. */
export type ThreadView = CommentView & {
  /** 1, 2, 3… in the order the canvas's threads started, the same in every version. */
  number: number;
  /** The frame it's pinned to; null for a thread on the board, about the whole piece of work. */
  frameKey: FrameKey | null;
  /** The page a board thread is on, by its id; null on a frame's, and on one from before pages were saved. */
  page: string | null;
  /** The pin: on a frame, fractions of the 1440x900 page; on the board, board units. */
  x: number;
  y: number;
  /** The version it's on: on the draft, open threads from the published versions show too. */
  version: { number: number; status: "draft" | "published" } | null;
  resolved: { by: PersonView; at: string } | null;
  replies: CommentView[];
  /** The thread's author, or a Builder and up, resolves and reopens. */
  canResolve: boolean;
  /** It has a comment by someone else newer than the viewer last read it. */
  unread: boolean;
  /** When someone other than the viewer last commented in it: a newer one makes a read thread unread again. */
  lastFromOthers: string | null;
};

/** Someone with the canvas open. */
export type PresenceView = PersonView & {
  /** The page of the canvas they're on, by key; null before their board has picked one. */
  page: string | null;
  /** Their tab is in the background. */
  idle: boolean;
  /** The viewer. */
  you: boolean;
};

export type CanvasData = {
  id: string;
  /** The page the board opens on, from ?page=. */
  page: string | null;
  title: string;
  description: string;
  /** Where the work comes from: its Linear issue, Notion spec, Loom walkthrough. */
  links?: CanvasLink[];
  /** A Builder and up, on a canvas that isn't archived, edits the links. */
  canEditLinks?: boolean;
  /** Where the work stands, and who it's assigned to. A Builder and up changes them, like the links. */
  status: CanvasStatus;
  assignee: AssigneeOption | null;
  /** Everyone it can be assigned to; empty unless the viewer can change it. */
  assignable: AssigneeOption[];
  /** Archived canvases still open from a link; their draft takes no more writes. */
  archivedAt: string | null;
  /**
   * The page tells the server what the draft's frames found. Only for a Builder or up, on a canvas
   * that isn't archived: Claude reads the report, and its flows decide the draft's step frames.
   */
  reportsRenders: boolean;
  comments: {
    threads: ThreadView[];
    /** The viewer: a new pin shows their initials. */
    me: PersonView;
    /** A thread to open when the page loads (?thread=). */
    focus: string | null;
    /** The latest published version's number, where comments go besides the draft. */
    latest: number | null;
    /** New threads go on the draft and the latest published version, and not on an archived canvas. */
    canStart: boolean;
    canReply: boolean;
  };
  /** Who has the canvas open, the most recent first. The viewer is always one of them. */
  present: PresenceView[];
  shown: ShownVersion | null;
  versions: VersionSummary[];
};

type Problem = RenderReport["errors"][number];

const REFRESH = 3000;
/** How often an open canvas says it's there; lib/presence.ts counts someone gone after 45 seconds. */
const HEARTBEAT = 15_000;
/** The summary panel covers the board's left edge and the comments its right; fitting the view keeps clear of both, and of the toolbar. */
const VIEW_PADDING = { top: "40px", right: "360px", bottom: "72px", left: "360px" } as const;
/**
 * A frame is 256 wide on the board for a 1440 window, about 0.18 of real size, so 6 was only about
 * 1:1. 16 reaches about 2.8x real size, close enough to check 1px rings and shadows.
 */
const ZOOM = { min: 0.05, max: 16 } as const;
/** The most one wheel event zooms with Ctrl, in powers of two: a mouse wheel notch, about 1.15x. */
const NOTCH = 0.2;

const nodeTypes: NodeTypes = {
  spec: SpecNodeView,
  topic: TopicNodeView,
  direction: DirectionNodeView,
  prototype: PrototypeNodeView,
  section: SectionNodeView,
  step: StepNodeView,
  waiting: WaitingNodeView,
};
const edgeTypes: EdgeTypes = { connector: ConnectorEdgeView, branch: BranchEdgeView };

/** `account` is the account box, made on the server: it goes at the foot of the left sidebar. */
export function CanvasView({ data, account }: { data: CanvasData; account: ReactNode }) {
  const router = useRouter();

  // Claude writes while people watch: pick up its changes and new versions.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH);
    return () => clearInterval(timer);
  }, [router]);

  const shown = data.shown;
  return (
    <TooltipProvider>
      <ReactFlowProvider>
        <div className="relative h-dvh overflow-hidden bg-secondary text-primary">
          {shown ? (
            // A version's frames, awake frame and players start fresh when the picker changes it.
            <Canvas key={`${shown.status}:${shown.number}`} data={data} shown={shown} account={account} />
          ) : (
            <>
              <Empty />
              <CanvasSidebar side="left" resizable header={<Summary data={data} shown={null} />} account={account} />
              <CanvasSidebar side="right" resizable aria-label="Review" presence={<Presence data={data} model={null} page={null} />} actions={<CopyLink />} review={<Review data={data} />} />
            </>
          )}
        </div>
      </ReactFlowProvider>
    </TooltipProvider>
  );
}

function Empty() {
  return (
    <div className="flex h-full items-center justify-center pl-panel">
      <EmptyState
        icon={<Browser />}
        title="Nothing on this canvas yet"
        description="Claude builds a canvas over MCP: screens, flows and mocks on the Slash app system. They show up here as it writes them."
      />
    </div>
  );
}

function Canvas({ data, shown, account }: { data: CanvasData; shown: ShownVersion; account: ReactNode }) {
  const isDraft = shown.status === "draft";
  const { source, problem: loadProblem } = useFrameSource(data.id, isDraft ? null : shown.number, shown.files.length ? shown.revision : null);
  // Reviewers and archived canvases send no reports; the server refuses them too. The page still
  // shows what its own frames say.
  const reporter = useRenderReporter(data.id, isDraft ? shown.revision : null, data.reportsRenders);

  // The flows the frames found, else the saved report, else what the frames found before the last
  // change, until they say. Kept stable across refreshes.
  const flows: Flows | null = (reporter.fresh ? reporter.flows : null) ?? shown.report?.flows ?? reporter.flows ?? null;
  const flowsKey = JSON.stringify(flows);
  const structureKey = JSON.stringify(shown.structure);
  const model = useMemo(
    () => boardModel(JSON.parse(structureKey) as Structure, JSON.parse(flowsKey) as Flows | null),
    [structureKey, flowsKey],
  );

  const movedRef = useRef(false);
  const problems = reporter.heard ? reporter.problems : isDraft ? (shown.report?.errors ?? []) : [];
  const notice = shown.problem ?? loadProblem;
  const versionLabel = isDraft ? `draft v${shown.number}` : `v${shown.number}`;
  const [pageKey, setPageKey] = usePageParam(data.page);
  const page = shownPage(model, pageKey);
  // The state each spec page shows: here, since a comment or a layer can pick one too.
  const [states, setStates] = useState<BoardState["states"]>({});
  const showState = useCallback((list: string, key: FrameKey) => setStates((s) => ({ ...s, [list]: key })), []);
  const showFrame = useCallback(
    (key: FrameKey) => {
      const list = statesOf(model, key);
      if (list) showState(list, key);
    },
    [model, showState],
  );
  const comments = useCanvasComments(data, shown, model, movedRef, page?.key ?? null, setPageKey, showFrame);

  return (
    <CommentsContext.Provider value={comments.state}>
      {shown.files.length ? (
        <Board
          // Each page is its own board: it fits itself, and frames wake on it, afresh.
          key={page?.key ?? ""}
          canvasId={data.id}
          model={model}
          page={page}
          source={notice ? null : source}
          versionLabel={versionLabel}
          system={shown.system}
          onMessage={reporter.onMessage}
          movedRef={movedRef}
          tool={comments.state.tool}
          onTool={comments.setTool}
          open={comments.state.open}
          onOpen={comments.state.setOpen}
          states={states}
          showState={showState}
        />
      ) : (
        <Empty />
      )}
      <CanvasSidebar
        side="left"
        resizable
        header={<Summary data={data} shown={shown} />}
        account={account}
        alerts={
          notice || problems.length || Object.keys(shown.missingImports).length ? (
            <>
              {notice ? <Notice title={shown.problem ? "Prototypes can't render here yet" : "Couldn't load the prototype"}>{notice}</Notice> : null}
              <Problems problems={problems} missing={shown.missingImports} />
            </>
          ) : null
        }
        pages={
          shown.files.length && page ? (
            <BoardPages
              model={model}
              page={page}
              onPage={(key) => {
                // A page picked by hand opens fitted, as the canvas does.
                movedRef.current = false;
                if (key !== page.key) comments.leavePage();
                setPageKey(key);
              }}
            />
          ) : null
        }
        layers={shown.files.length && page && page.topics.length ? <BoardLayers key={page.key} model={model} page={page} movedRef={movedRef} showFrame={showFrame} /> : null}
      />
      <CanvasSidebar
        side="right"
        resizable
        presence={<Presence data={data} model={model} page={page?.key ?? null} />}
        actions={<CopyLink />}
        review={<Review data={data} />}
        comments={<CommentsPanel onPick={comments.pick} onFilter={comments.setFilter} latest={data.comments.latest} />}
      />
      {shown.files.length ? <CanvasTools tool={comments.state.tool} onTool={comments.setTool} canComment={data.comments.canStart} /> : null}
    </CommentsContext.Provider>
  );
}

// ---- Comments ----------------------------------------------------------------------------

/** The comment tool, what's open, the panel's filter, and the threads by frame. */
function useCanvasComments(data: CanvasData, shown: ShownVersion, model: BoardModel, movedRef: RefObject<boolean>, page: string | null, setPage: (key: string) => void, showFrame: (key: FrameKey) => void) {
  const [tool, setTool] = useState<Tool>("select");
  const [open, setOpen] = useState<OpenComment>(null);
  const [filter, setFilter] = useState<CommentFilter>("open");
  const focus = useFocus(movedRef);
  const flow = useFlow();
  const { me, canStart, canReply } = data.comments;
  const frames = useMemo(() => boardFrames(model), [model]);

  // Threads read here since the page's data came: by id, the comment from others that was newest
  // then. The page shows them read at once, without waiting for its next refresh; a newer comment
  // from someone else makes them unread again.
  // The open thread counts as read while it's open, and is marked read as it opens and as it
  // closes, for a reply that came while it was open.
  const [seen, setSeen] = useState<ReadonlyMap<string, string | null>>(new Map());
  const openId = open?.kind === "thread" ? open.id : null;
  const threads = useMemo(
    () => data.comments.threads.map((t) => (t.unread && (t.id === openId || (seen.has(t.id) && seen.get(t.id) === t.lastFromOthers)) ? { ...t, unread: false } : t)),
    [data.comments.threads, seen, openId],
  );
  const markRead = useCallback(
    (id: string | null) => {
      const thread = id ? data.comments.threads.find((t) => t.id === id) : undefined;
      if (!thread?.unread || (seen.has(thread.id) && seen.get(thread.id) === thread.lastFromOthers)) return;
      const mark = thread.lastFromOthers;
      setSeen((s) => new Map(s).set(thread.id, mark));
      // Read up to the newest comment shown here: one that came after it stays unread.
      void readThread({ threadId: thread.id, upTo: thread.replies.at(-1)?.id ?? thread.id }).then((saved) => {
        // Not saved: show it unread again, so the next open tries again.
        if (!saved) setSeen((s) => (s.get(thread.id) === mark ? new Map([...s].filter(([id]) => id !== thread.id)) : s));
      });
    },
    [data.comments.threads, seen],
  );
  const changeOpen = useCallback(
    (next: OpenComment) => {
      markRead(openId);
      if (next?.kind === "thread") markRead(next.id);
      setOpen(next);
    },
    [markRead, openId],
  );
  const byFrame = useMemo(() => {
    const map = new Map<FrameKey | null, ThreadView[]>();
    for (const t of threads) {
      // The board's own threads are each on one page: only the shown page's have pins.
      if (t.frameKey === null && (boardThreadPage(model, t.page)?.key ?? null) !== page) continue;
      map.set(t.frameKey, [...(map.get(t.frameKey) ?? []), t]);
    }
    return map;
  }, [threads, model, page]);

  /**
   * Opens a thread by its pin: zoomed to its frame, or to its spot on the board, on its page. One
   * whose frame or page isn't in this version opens in the panel.
   */
  const pick = useCallback(
    (thread: ThreadView) => {
      if (thread.resolved) setFilter("resolved");
      if (thread.frameKey === null) {
        const on = boardThreadPage(model, thread.page)?.key ?? null;
        if (on === null && thread.page !== null) return changeOpen({ kind: "thread", id: thread.id, where: "panel" });
        changeOpen({ kind: "thread", id: thread.id, where: "board" });
        movedRef.current = true;
        const center = () => {
          // The pin a little left of the middle, so its popup fits beside it; closer in, never further out.
          const zoom = Math.max(flow.current.getZoom(), 1);
          void flow.current.setCenter(thread.x + 150 / zoom, thread.y + 60 / zoom, { zoom, duration: 400 });
        };
        if (on === null || on === page) return center();
        setPage(on);
        requestAnimationFrame(() => requestAnimationFrame(center));
        return;
      }
      const frame = frames.get(thread.frameKey);
      if (!frame) return changeOpen({ kind: "thread", id: thread.id, where: "panel" });
      changeOpen({ kind: "thread", id: thread.id, where: "board" });
      // A component's state shows in its list first.
      showFrame(thread.frameKey);
      const inSpec = frame.node !== frame.nodeId;
      const zoom = () => focus([frame.nodeId], 2.5);
      if (frame.page === page && !inSpec) return zoom();
      // On another page: go there, then zoom once its board has laid out its frames.
      if (frame.page !== page) setPage(frame.page);
      movedRef.current = true;
      requestAnimationFrame(() => requestAnimationFrame(zoom));
    },
    [model, frames, focus, flow, movedRef, page, setPage, changeOpen, showFrame],
  );

  // ?thread= opens a thread once its frame is on the board, or once it's clear it won't be.
  const focused = useRef(false);
  useEffect(() => {
    if (focused.current || !data.comments.focus) return;
    const thread = threads.find((t) => t.id === data.comments.focus);
    if (!thread) return;
    const isStep = thread.frameKey?.split("/").length === 3;
    if (thread.frameKey !== null && !frames.has(thread.frameKey) && isStep && !model.flowsKnown) return;
    // On the next frame, once the board has laid out its nodes.
    const id = requestAnimationFrame(() => {
      focused.current = true;
      pick(thread);
    });
    return () => cancelAnimationFrame(id);
  }, [data.comments.focus, threads, frames, model.flowsKnown, pick]);

  // A comment goes where a click lands: switching tools drops a comment not yet written.
  const changeTool = useCallback((next: Tool) => {
    setTool(next);
    setOpen((o) => (o?.kind === "new" ? null : o));
  }, []);

  // Another page picked by hand: what's open by a pin on this one closes. A thread open in the panel
  // has no pin on any page, so it stays.
  const leavePage = useCallback(() => {
    if (open && !(open.kind === "thread" && open.where === "panel")) changeOpen(null);
  }, [open, changeOpen]);

  const state = useMemo<CommentsState>(
    () => ({
      canvasId: data.id,
      version: shown.status === "draft" ? "draft" : shown.number,
      threads,
      model,
      page,
      byFrame,
      frames,
      flowsKnown: model.flowsKnown,
      tool,
      open,
      setOpen: changeOpen,
      filter,
      me,
      canStart,
      canReply,
    }),
    [data.id, shown.status, shown.number, threads, model, page, byFrame, frames, tool, open, changeOpen, filter, me, canStart, canReply],
  );
  return { state, pick, setTool: changeTool, setFilter, leavePage };
}

// ---- Pages ---------------------------------------------------------------------------------------

/**
 * The page the board shows, kept in the URL as ?page=, so a link or a reload opens the same page. It
 * changes the address in place: no navigation, no refetch. The state is null, as Next's docs have it:
 * passing the router's own state makes Next skip the change, and the board's refresh then puts the
 * old address back.
 */
function usePageParam(initial: string | null): [string | null, (key: string) => void] {
  const [page, setPage] = useState(initial);
  const change = useCallback((key: string) => {
    setPage(key);
    const url = new URL(window.location.href);
    url.searchParams.set("page", key);
    window.history.replaceState(null, "", url);
  }, []);
  return [page, change];
}

/** The icon for a kind of page, in the Pages list and anywhere else a page is named. */
const PAGE_ICONS = { screens: <Browser />, components: <Cube /> } as const;

/** The canvas's pages: the board shows the picked one. */
function BoardPages({ model, page, onPage }: { model: BoardModel; page: PageModel; onPage: (key: string) => void }) {
  return (
    <PageList selectedKey={page.key} onSelectionChange={(key) => onPage(String(key))} meta={model.pages.length}>
      {model.pages.map((p) => (
        <PageListItem key={p.key} id={p.key} icon={PAGE_ICONS[p.kind]} title={p.title} count={p.frames} />
      ))}
    </PageList>
  );
}

// ---- The board ---------------------------------------------------------------------------------

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  const copy = { ...record };
  delete copy[key];
  return copy;
}

/** React Flow's instance, kept steady: v13 hands back a new one on every render. */
function useFlow() {
  const flow = useReactFlow();
  const ref = useRef(flow);
  useEffect(() => {
    ref.current = flow;
  });
  return ref;
}

/** Where something is on the board, in its units: a node, or part of a spec page by its data-board-id. */
function boundsOf(flow: ReturnType<typeof useReactFlow>, id: string) {
  if (flow.getNode(id)) return flow.getNodesBounds([id]);
  const el = document.querySelector(`.canvas-board [data-board-id="${CSS.escape(id)}"]`);
  if (!el) return null;
  const box = el.getBoundingClientRect();
  const zoom = flow.getZoom();
  return { ...flow.screenToFlowPosition({ x: box.x, y: box.y }), width: box.width / zoom, height: box.height / zoom };
}

/**
 * Fits the board to these nodes, or parts of a spec page, and counts as moving it: the board stops
 * fitting itself. One spec page, taller than the window, fits its width and shows its top. It sets
 * the viewport itself: React Flow's fitView waits for the nodes to change, and on this read-only
 * board they don't. The board fills the window.
 */
function useFocus(movedRef: RefObject<boolean>) {
  const flow = useFlow();
  return useCallback(
    (ids: string[], maxZoom = ids.length === 1 ? 5 : 1.5) => {
      if (!ids.length) return;
      movedRef.current = true;
      const boxes = ids.flatMap((id) => boundsOf(flow.current, id) ?? []);
      if (!boxes.length) return;
      const x = Math.min(...boxes.map((b) => b.x));
      const y = Math.min(...boxes.map((b) => b.y));
      const width = Math.max(...boxes.map((b) => b.x + b.width)) - x;
      let height = Math.max(...boxes.map((b) => b.y + b.height)) - y;
      // A spec page and its parts are at their real size, so they don't go past it. The panels take
      // 720px of the window's width between them, and the toolbar and margins 112 of its height.
      const only = ids.length === 1 ? flow.current.getNode(ids[0]) : null;
      const inSpec = only === undefined || only?.type === "spec";
      if (only?.type === "spec") height = Math.min(height, (window.innerHeight - 112) / Math.min(1, Math.max(320, window.innerWidth - 720) / width));
      const viewport = getViewportForBounds({ x, y, width, height }, window.innerWidth, window.innerHeight, ZOOM.min, inSpec ? 1 : maxZoom, VIEW_PADDING);
      void flow.current.setViewport(viewport, { duration: 400 });
    },
    [flow, movedRef],
  );
}

/**
 * Figma's and Paper's zoom keys: Shift+1 fits everything, Shift+2 the selection, Shift+0 and
 * Cmd/Ctrl+0 go to 100%, Cmd/Ctrl with + or - zooms in or out, Esc clears the selection. Keys
 * pressed inside an awake frame stay in the frame.
 */
type BoardKeys = {
  fitAll: () => void;
  fitSelection: () => void;
  /** Esc: closes an open comment, then drops back to the select tool, then clears the selection. */
  escape: () => void;
  onTool: (tool: Tool) => void;
  movedRef: RefObject<boolean>;
};

const TOOL_KEYS: Record<string, Tool> = { v: "select", h: "hand", c: "comment" };

function useBoardKeys({ fitAll, fitSelection, escape, onTool, movedRef }: BoardKeys) {
  const flow = useFlow();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // A prototype full screen hides the board: its keys aren't the board's, and Escape leaves
      // full screen.
      if (document.querySelector("[data-full-screen]")) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      // The tools: V, H and C, as in Paper and Figma.
      const tool = TOOL_KEYS[event.key.toLowerCase()];
      if (tool && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        onTool(tool);
        return;
      }
      if (event.code === "Space") {
        // A button clicked a moment ago keeps the focus, and Space would press it again instead of
        // panning. A button reached by keyboard still takes Space.
        const active = document.activeElement;
        if (active instanceof HTMLButtonElement && !active.matches(":focus-visible")) {
          active.blur();
          event.preventDefault();
        }
        return;
      }
      const mod = event.metaKey || event.ctrlKey;
      const zoom = (to: "in" | "out" | number) => {
        movedRef.current = true;
        if (to === "in") void flow.current.zoomIn({ duration: 200 });
        else if (to === "out") void flow.current.zoomOut({ duration: 200 });
        else void flow.current.zoomTo(to, { duration: 200 });
      };
      if (event.shiftKey && !mod && event.code === "Digit1") fitAll();
      else if (event.shiftKey && !mod && event.code === "Digit2") fitSelection();
      else if (event.shiftKey && !mod && event.code === "Digit0") zoom(1);
      else if (mod && !event.altKey && (event.key === "=" || event.key === "+")) zoom("in");
      else if (mod && !event.altKey && event.key === "-") zoom("out");
      else if (mod && !event.altKey && event.key === "0") zoom(1);
      else if (event.key === "Escape") escape();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [flow, fitAll, fitSelection, escape, onTool, movedRef]);
}

/**
 * Pins keep their size on screen as the board zooms: --pin-scale undoes the zoom, down to 0.6, below
 * which they shrink with the frames. Popups always keep theirs (--popup-scale), to stay readable.
 * Titles, labels and captions zoom with the board, like the frames they name: kept at their size on
 * screen, they grew over the rows below them when zoomed out. --label-scale stays 1.
 * Its own component, so a zoom doesn't render the board.
 */
function PinScale({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const { zoom } = useViewport();
  useEffect(() => {
    box.current?.style.setProperty("--pin-scale", String(1 / Math.max(zoom, 0.6)));
    box.current?.style.setProperty("--popup-scale", String(1 / zoom));
  }, [box, zoom]);
  return null;
}

/**
 * Zooms on Ctrl + wheel in steps a mouse wheel can use. React Flow reads Ctrl + wheel as a
 * trackpad pinch, and on a Mac multiplies its delta by 10 so pinches feel quick: one notch of a
 * mouse wheel with Ctrl then zooms 4x (Firefox's line deltas, 2.8x). The board takes those events
 * first, in the capture phase, and zooms about the pointer with the same maths, capped at a
 * notch's step per event. A pinch's small steps come out as before. Cmd + scroll on a Mac (and
 * Ctrl elsewhere, without the 10) stays React Flow's, which already steps ~1.15x a notch.
 */
function useWheelZoom(box: RefObject<HTMLDivElement | null>, movedRef: RefObject<boolean>) {
  const flow = useFlow();
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const mac = navigator.userAgent.includes("Mac");
    const onWheel = (event: WheelEvent) => {
      // Frames that take the wheel keep it; React Flow stops the browser zooming the page there. A
      // zoom gesture inside an awake frame comes back from it as its own event, and zooms the board.
      const kept = event.target instanceof Element && event.target.closest(".nowheel");
      if (!event.ctrlKey || (kept && !isFrameZoom(event))) return;
      event.preventDefault();
      event.stopPropagation();
      const raw = -event.deltaY * (event.deltaMode === 1 ? 0.05 : event.deltaMode ? 1 : 0.002) * (mac ? 10 : 1);
      const step = Math.max(-NOTCH, Math.min(NOTCH, raw));
      const { x, y, zoom } = flow.current.getViewport();
      const next = Math.max(ZOOM.min, Math.min(ZOOM.max, zoom * 2 ** step));
      if (next === zoom) return;
      // The point under the pointer stays put.
      const rect = element.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      movedRef.current = true;
      void flow.current.setViewport({ x: px - ((px - x) * next) / zoom, y: py - ((py - y) * next) / zoom, zoom: next });
    };
    // A middle-button drag inside an awake frame comes back from it as moves to pan by.
    const onFramePan = (event: Event) => {
      const { dx, dy } = (event as CustomEvent<{ dx: number; dy: number }>).detail;
      const { x, y, zoom } = flow.current.getViewport();
      movedRef.current = true;
      void flow.current.setViewport({ x: x + dx, y: y + dy, zoom });
    };
    element.addEventListener("wheel", onWheel, { capture: true, passive: false });
    element.addEventListener(FRAME_PAN, onFramePan);
    return () => {
      element.removeEventListener("wheel", onWheel, { capture: true });
      element.removeEventListener(FRAME_PAN, onFramePan);
    };
  }, [box, flow, movedRef]);
}

type BoardProps = {
  canvasId: string;
  model: BoardModel;
  /** The page it shows. */
  page: PageModel | null;
  source: BoardState["source"];
  versionLabel: string;
  /** The design system the version renders on, like slash-app: a custom component's base links to its page there. */
  system: string;
  onMessage: (frame: FrameKey, m: FrameMessage) => void;
  /** Someone moved the board, or asked to look at something on it. */
  movedRef: RefObject<boolean>;
  tool: Tool;
  onTool: (tool: Tool) => void;
  open: OpenComment;
  onOpen: (open: OpenComment) => void;
  states: BoardState["states"];
  showState: BoardState["showState"];
};

function Board({ canvasId, model, page, source, versionLabel, system, onMessage, movedRef, tool, onTool, open, onOpen, states, showState }: BoardProps) {
  const flow = useFlow();
  const box = useRef<HTMLDivElement>(null);
  // Spec pages are as tall as what's in them: React Flow measures them. The layout uses the sizes, to
  // put one variant's tree under another, and they go back with the nodes, so fitting and zooming
  // use the real ones.
  const [sizes, setSizes] = useState<SpecSizes>({});
  const { nodes: placed, edges } = useMemo(() => boardElements(model, page, sizes), [model, page, sizes]);
  const nodes = useMemo(() => placed.map((n) => (n.type === "spec" && sizes[n.id] ? { ...n, measured: sizes[n.id] } : n)), [placed, sizes]);

  const boxes = useMemo(() => frameBoxes(nodes), [nodes]);

  const [awake, setAwake] = useState<string | null>(null);
  const [resets, setResets] = useState<Record<string, number>>({});
  const [starts, setStarts] = useState<Record<FrameKey, Start>>({});
  const [current, setCurrent] = useState<BoardState["current"]>({});
  const prototypes = useMemo(() => new Map(model.topics.flatMap((t) => t.prototypes.map((p) => [p.nodeId, p] as const))), [model]);

  const zoomTo = useFocus(movedRef);

  const restart = useCallback((id: string) => setResets((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 })), []);

  /** Back to sleep, from its step again; a Prototype goes back to its own first step. */
  const putToSleep = useCallback(
    (id: string) => {
      restart(id);
      const proto = prototypes.get(id);
      if (proto) {
        setStarts((s) => without(s, proto.frameKey));
        setCurrent((c) => without(c, proto.frameKey));
      }
    },
    [prototypes, restart],
  );

  /** Wakes a frame where it is: the board stays at its zoom, as people left it. */
  const wake = useCallback(
    (id: string) => {
      if (awake && awake !== id) putToSleep(awake);
      setAwake(id);
    },
    [awake, putToSleep],
  );

  const sleep = useCallback(() => {
    if (awake) putToSleep(awake);
    setAwake(null);
  }, [awake, putToSleep]);

  const play = useCallback(
    (proto: PrototypeModel, from?: { flow: string; step: string }) => {
      if (awake && awake !== proto.nodeId) putToSleep(awake);
      if (from) setStarts((s) => ({ ...s, [proto.frameKey]: { flow: from.flow, step: from.step, at: Date.now() } }));
      setAwake(proto.nodeId);
    },
    [awake, putToSleep],
  );

  // A Prototype full screen, over the board. It's a frame of its own: the one awake on the canvas
  // goes to sleep, so only one runs.
  const [presenting, setPresenting] = useState<{ prototype: PrototypeModel; from?: { flow: string; step: string } } | null>(null);
  const presentingTopic = presenting ? model.topics.find((t) => t.prototypes.some((p) => p.nodeId === presenting.prototype.nodeId)) : undefined;
  const present = useCallback(
    (proto: PrototypeModel, from?: { flow: string; step: string }) => {
      if (awake) putToSleep(awake);
      setAwake(null);
      setPresenting({ prototype: proto, from });
    },
    [awake, putToSleep],
  );

  const [settings, setAllSettings] = useState<BoardState["settings"]>({});
  const setSettings = useCallback<BoardState["setSettings"]>((id, values) => setAllSettings((all) => ({ ...all, [id]: values })), []);
  const [views, setViews] = useState<BoardState["views"]>({});
  const setView = useCallback((id: string, view: Partial<FrameView>) => setViews((v) => ({ ...v, [id]: { ...DEFAULT_VIEW, ...v[id], ...view } })), []);

  const onStep = useCallback((proto: FrameKey, flowFile: string, step: string | null) => {
    setCurrent((c) => ({ ...c, [proto]: step ? { flow: flowFile, step } : undefined }));
  }, []);

  const titles = useMemo(() => new Map(model.topics.flatMap((t) => t.sections.flatMap((s) => s.steps.map((st) => [`${s.file}#${st.key}`, st.title] as const)))), [model]);
  const stepTitle = useCallback((flowFile: string, step: string) => titles.get(`${flowFile}#${step}`) ?? step, [titles]);
  const [queue] = useState(() => new BootQueue(3));

  // Until someone moves the board, it fits what's on it, as flows arrive and the layout grows. A
  // components page fits its first component: all of a tree is too small to read. Shift+1 has it all.
  useEffect(() => {
    const first = nodes[0]?.type === "spec" ? { nodes: [{ id: nodes[0].id }] } : {};
    if (!movedRef.current) void flow.current.fitView({ ...first, padding: VIEW_PADDING, maxZoom: 1 });
  }, [flow, movedRef, nodes]);

  // The frame with an open comment.
  const comments = useContext(CommentsContext);
  const openFrame = !open
    ? null
    : open.kind === "new"
      ? open.frameKey
      : open.where === "board"
        ? (comments?.threads.find((t) => t.id === open.id)?.frameKey ?? null)
        : null;
  const commented = openFrame ? nodeIds.step(openFrame) : null;
  // A spec page draws its own pins: with one open it goes on top, so the popup isn't under the next page.
  const holder = openFrame ? (comments?.frames.get(openFrame)?.node ?? commented) : null;
  const raised = holder === commented ? null : holder;

  // A thread on a playing Prototype opens on its first step, where its pins are: it goes back to
  // sleep. Adjusted as it renders, like useRenderReporter's revision.
  if (commented && !raised && awake === commented && prototypes.has(commented)) {
    putToSleep(commented);
    setAwake(null);
  }

  // The select tool: a click picks a frame (and wakes it), a drag on the board draws a marquee,
  // Shift adds to what's picked. React Flow reports picks as changes; only those are kept.
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const shownNodes = useMemo(
    () =>
      selected.size || raised
        ? nodes.map((n) => (n.id === raised ? { ...n, zIndex: 1000 } : selected.has(n.id) ? { ...n, selected: true } : n))
        : nodes,
    [nodes, selected, raised],
  );
  const onNodesChange = useCallback((changes: NodeChangeset<BoardNode>) => {
    const measured = changes.getByType("dimensions").flatMap((c) => (c.dimensions && flow.current.getNode(c.id)?.type === "spec" ? [[c.id, c.dimensions] as const] : []));
    if (measured.length) setSizes((before) => ({ ...before, ...Object.fromEntries(measured) }));
    const picks = changes.getByType("select");
    if (!picks.length) return;
    setSelected((before) => {
      const next = new Set(before);
      for (const pick of picks) {
        if (pick.selected) next.add(pick.id);
        else next.delete(pick.id);
      }
      return next;
    });
  }, [flow]);

  const fitAll = useCallback(() => zoomTo(nodes.map((n) => n.id), 1), [nodes, zoomTo]);
  const fitSelection = useCallback(() => zoomTo(selected.size ? [...selected] : awake ? [awake] : []), [selected, awake, zoomTo]);
  /**
   * A click on the board outside any frame. It closes an open thread or comment first; then, with
   * the comment tool, it starts a comment pinned to the board itself, where the click landed.
   * Buttons on the board (a Prototype's Stop, say) keep their clicks.
   */
  const canStart = comments?.canStart ?? false;
  const commentOnBoard = useCallback(
    (event: ReactMouseEvent) => {
      if (event.target instanceof Element && event.target.closest("button, a, input, textarea, iframe")) return;
      if (open) return onOpen(null);
      if (tool !== "comment" || !canStart) return;
      const at = flow.current.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      onOpen({ kind: "new", frameKey: null, x: Math.round(at.x), y: Math.round(at.y) });
    },
    [open, onOpen, tool, canStart, flow],
  );

  const escape = useCallback(() => {
    if (open) onOpen(null);
    else if (tool !== "select") onTool("select");
    else setSelected(new Set());
  }, [open, onOpen, tool, onTool]);
  useBoardKeys({ fitAll, fitSelection, escape, onTool, movedRef });
  useWheelZoom(box, movedRef);
  const panning = useKeyPress("Space");
  const panMode = panning || tool === "hand";

  const state = useMemo<BoardState>(
    () => ({ source, versionLabel, system, awake, panning: panMode, resets, starts, current, wake, sleep, restart, play, present, views, setView, states, showState, settings, setSettings, zoomTo, onMessage, onStep, stepTitle, queue }),
    [source, versionLabel, system, awake, panMode, resets, starts, current, wake, sleep, restart, play, present, views, setView, states, showState, settings, setSettings, zoomTo, onMessage, onStep, stepTitle, queue],
  );

  return (
    <BoardContext.Provider value={state}>
      <div ref={box} className="canvas-board absolute inset-0" data-canvas={canvasId} data-tool={tool} data-panning={panning || undefined}>
        <PinScale box={box} />
        <ReactFlow
          nodes={shownNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          // Read-only: nothing moves, connects or deletes.
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          deleteKeyCode={null}
          // Controls as in Paper and Figma: the select tool picks (a click, or a marquee dragged on the
          // board, Shift to add); the hand tool, Space + drag or the middle button pans; scrolling
          // pans, either way; pinching or Cmd/Ctrl + scroll zooms (Ctrl + wheel through
          // useWheelZoom). The comment tool pins comments on frames, or on the board itself
          // (comments.tsx).
          elementsSelectable={tool === "select"}
          selectionOnDrag={tool === "select"}
          selectionMode={SelectionMode.Partial}
          selectionKeyCode={null}
          multiSelectionKeyCode="Shift"
          selectNodesOnDrag={false}
          panOnDrag={tool === "hand" ? [0, 1] : [1]}
          onPaneClick={commentOnBoard}
          // Titles, section labels and captions are the board too, for the comment tool.
          onNodeClick={commentOnBoard}
          panActivationKeyCode="Space"
          panOnScroll
          panOnScrollSpeed={1}
          zoomOnDoubleClick={false}
          minZoom={ZOOM.min}
          maxZoom={ZOOM.max}
          fitView
          fitViewOptions={{ ...(nodes[0]?.type === "spec" ? { nodes: [{ id: nodes[0].id }] } : {}), padding: VIEW_PADDING, maxZoom: 1 }}
          onMoveStart={(event) => {
            if (event) movedRef.current = true;
          }}
          // The board sits on the page's own background, in either theme. React Flow picks its own
          // colors from the system's theme, not the page's, so its attribution goes clear too.
          className="[--xy-attribution-background-color:transparent] [--xy-background-color:transparent]"
          aria-label="Canvas"
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="var(--border-color-secondary)" />
          <BoardComments boxes={boxes} playing={awake && prototypes.has(awake) ? awake : null} />
        </ReactFlow>
      </div>
      {presenting && presentingTopic ? (
        <PrototypePlayer
          topic={presentingTopic}
          prototype={presenting.prototype}
          from={presenting.from}
          settings={presentingTopic.spec.controls?.length ? (prototype) => <PlaygroundSettings topic={presentingTopic} prototype={prototype} /> : undefined}
          defaults={presentingTopic.spec.controls?.length ? specDefaults(presentingTopic.spec) : undefined}
          onRestart={presentingTopic.spec.controls?.length ? (prototype) => setSettings(prototype.nodeId, specDefaults(presentingTopic.spec)) : undefined}
          onClose={() => setPresenting(null)}
        />
      ) : null}
    </BoardContext.Provider>
  );
}

// ---- The panels ---------------------------------------------------------------------------------


// ---- Who's here ------------------------------------------------------------------------------

/** Who has the canvas open, and the viewer's own heartbeat, which puts them in everyone else's list. */
function Presence({ data, model, page }: { data: CanvasData; model: BoardModel | null; page: string | null }) {
  useHeartbeat(data.id, page);
  const titles = useMemo(() => new Map(model?.pages.map((p) => [p.key, p.title]) ?? []), [model]);
  // The first page is the one the board opens on when the address names none.
  const fallback = model?.pages[0]?.key ?? null;
  return (
    <AvatarGroup
      label="In this canvas"
      people={data.present.map((p) => {
        const title = titles.get(p.page ?? fallback ?? "");
        // The account's picture when it has one, grey initials otherwise.
        return { id: p.id, name: p.name, src: p.imageUrl ?? undefined, away: p.idle, you: p.you, detail: title ? `Viewing ${title}` : "Viewing" };
      })}
    />
  );
}

/** This tab, for presence: a person's other tabs on the same canvas stay when this one closes. */
let tabId: string | null = null;
const thisTab = () => (tabId ??= crypto.randomUUID());
/** Heartbeats running, by canvas. The board remounts on a version change; that isn't leaving. */
const beating = new Map<string, number>();

/**
 * Says the viewer is here every HEARTBEAT, at once when the page they're on or their tab's visibility
 * changes, and that they've left when the tab closes or they leave the canvas. Others see it at their
 * next refresh.
 */
function useHeartbeat(canvasId: string, page: string | null) {
  const pageRef = useRef(page);
  useEffect(() => {
    const beat = () => {
      heartbeat(canvasId, thisTab(), pageRef.current, document.visibilityState !== "visible").catch(() => {
        // A missed heartbeat only makes the viewer look gone for a moment; the next one puts them back.
      });
    };
    const leave = () => navigator.sendBeacon(`/app-design/${canvasId}/presence?tab=${thisTab()}`);
    beating.set(canvasId, (beating.get(canvasId) ?? 0) + 1);
    beat();
    const timer = setInterval(beat, HEARTBEAT);
    document.addEventListener("visibilitychange", beat);
    window.addEventListener("pageshow", beat);
    window.addEventListener("pagehide", leave);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
      window.removeEventListener("pageshow", beat);
      window.removeEventListener("pagehide", leave);
      beating.set(canvasId, (beating.get(canvasId) ?? 1) - 1);
      // A remount, like a version change, starts the next heartbeat in the same commit. Only when
      // none did is the viewer off to another page of the app, like back to the canvas list.
      queueMicrotask(() => {
        if (!beating.get(canvasId)) leave();
      });
    };
  }, [canvasId]);
  useEffect(() => {
    if (pageRef.current === page) return;
    pageRef.current = page;
    heartbeat(canvasId, thisTab(), page, document.visibilityState !== "visible").catch(() => {});
  }, [canvasId, page]);
}

function Review({ data }: { data: CanvasData }) {
  return <ReviewPanel canvasId={data.id} status={data.status} assignee={data.assignee} people={data.assignable} canEdit={data.canEditLinks ?? false} />;
}

/** What the canvas is: the way back, the version, its name, what it's for, its links. */
function Summary({ data, shown }: { data: CanvasData; shown: ShownVersion | null }) {
  return (
    <CanvasHeader
      back={<CanvasHeaderBack render={<Link href="/app-design" />}>App design</CanvasHeaderBack>}
      version={shown ? <VersionPicker canvasId={data.id} versions={data.versions} shown={shown} /> : null}
      title={data.title}
      description={data.description || null}
      links={data.links?.length || data.canEditLinks ? <CanvasLinks canvasId={data.id} links={data.links ?? []} canEdit={data.canEditLinks ?? false} /> : null}
      notice={
        data.archivedAt ? (
          <>
            Archived <Timestamp date={data.archivedAt} />: it&apos;s out of the canvas list, and its draft takes no more changes.
          </>
        ) : null
      }
      meta={shown ? <span title="The design system version it renders on">{shown.system}@{shown.systemVersion ?? "…"}</span> : null}
    />
  );
}

function VersionPicker({ canvasId, versions, shown }: { canvasId: string; versions: VersionSummary[]; shown: ShownVersion }) {
  const router = useRouter();
  const draft = versions.find((v) => v.status === "draft");
  const published = versions.filter((v) => v.status === "published").reverse();
  const value = shown.status === "draft" ? "draft" : String(shown.number);
  return (
    <Menu>
      <MenuTrigger render={<Button size="xs" variant="ghost" iconEnd={<CaretDown />}>{shown.status === "draft" ? `Draft v${shown.number}` : `v${shown.number}`}</Button>} />
      <MenuPopup className="w-popover">
        <MenuRadioGroup value={value} onValueChange={(next: string) => router.push(`/app-design/${canvasId}?v=${next}`)}>
          {draft ? (
            <MenuRadioItem value="draft" meta={<Timestamp date={draft.at} prefix="changed" noTooltip />}>
              Draft v{draft.number}
            </MenuRadioItem>
          ) : null}
          {draft && published.length ? <MenuSeparator /> : null}
          {published.length ? <MenuGroupLabel>Published</MenuGroupLabel> : null}
          {published.map((v) => (
            <MenuRadioItem key={v.number} value={String(v.number)} meta={<Timestamp date={v.at} noTooltip />}>
              v{v.number}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuPopup>
    </Menu>
  );
}

/** Something about the board that's wrong, in the alerts section: what, then why. */
function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-label-13-medium text-primary">{title}</p>
      <p className="text-body-13 text-secondary">{children}</p>
    </div>
  );
}

function Problems({ problems, missing }: { problems: Problem[]; missing: Record<string, string[]> }) {
  const files = Object.entries(missing);
  if (!problems.length && !files.length) return null;
  // The alerts section is tinted and scrolls when the list runs long.
  return (
    <div className="flex gap-2">
      <Warning className="mt-0.5 size-icon-md shrink-0 text-warning" />
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-label-13-medium text-primary">Problems Claude can see in canvases_get</p>
        <ul className="flex flex-col gap-1.5">
          {files.map(([file, imports]) => (
            <li key={file} className="text-mono-label-12 break-words text-primary">
              {file}: imports {imports.join(", ")}, which {imports.length === 1 ? "isn't" : "aren't"} in the draft
            </li>
          ))}
          {problems.slice(0, 12).map((p) => (
            <li key={problemKey(p)} className="text-mono-label-12 break-words whitespace-pre-wrap text-primary">
              {p.file ? `${p.file}: ` : ""}
              {p.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * The board as a tree: topics, each topic's prototype and flows, each flow's steps. A row zooms the
 * board to what it stands for. Rows are keyed by their node on the board. Everything starts open,
 * and a flow that shows up later does too: the tree is open but for what people fold.
 */
function BoardLayers({ model, page, movedRef, showFrame }: { model: BoardModel; page: PageModel; movedRef: RefObject<boolean>; showFrame: (key: FrameKey) => void }) {
  const focus = useFocus(movedRef);
  const zoom = (layer: { topic: string; direction?: string; section?: string; step?: string; part?: SpecPartKey }) => () => focus(layerNodes(model, layer));
  const [folded, setFolded] = useState<ReadonlySet<Key>>(() => new Set());
  const topics = page.topics;
  const parents = useMemo(
    () =>
      topics.flatMap((t) => [
        t.nodeId,
        ...t.directions.map((d) => d.nodeId),
        ...t.sections.filter((s) => s.steps.length).map((s) => s.nodeId),
      ]),
    [topics],
  );
  if (!topics.length) return null;
  // On a components page a topic is a component's spec page.
  const components = page.kind === "components";
  // The rest of a component's spec page, once it's written.
  const partLayer = (topic: TopicModel, part: SpecPartKey, written: boolean) =>
    components && written ? <Layer key={nodeIds.specPart(topic.key, part)} id={nodeIds.specPart(topic.key, part)} icon={<Rows />} title={SPEC_PARTS[part]} onAction={zoom({ topic: topic.key, part })} /> : null;
  // A row's Prototype, then its flows, each with its steps.
  const rowLayers = (topic: TopicModel, row: RowModel) => [
    ...(row.prototype
      ? [
          <Layer
            key={row.prototype.nodeId}
            id={row.prototype.nodeId}
            icon={components ? <Cube /> : <MonitorPlay />}
            title={components ? SPEC_PARTS.playground : row.prototype.title}
            onAction={zoom({ topic: topic.key, section: row.prototype.key })}
          />,
        ]
      : []),
    ...row.sections.map((section) => (
      <Layer
        key={section.nodeId}
        id={section.nodeId}
        icon={components ? <SquaresFour /> : <FlowArrow />}
        title={section.title}
        count={section.steps.length || undefined}
        onAction={zoom({ topic: topic.key, section: section.key })}
      >
        {section.steps.map((step) => (
          <Layer key={step.nodeId} id={step.nodeId} index={step.index + 1} title={step.title}
            onAction={() => {
              showFrame(step.frameKey);
              zoom({ topic: topic.key, section: section.key, step: step.key })();
            }}
          />
        ))}
      </Layer>
    )),
  ];
  // On a components page's tree, a part's layer sits inside its component's, after its own rows.
  const partsOf = (key: string) => topics.filter((t) => t.parent === key);
  const roots = topics.filter((t) => !t.parent);
  const topicLayer = (topic: TopicModel): ReactNode => (
    <Layer
      key={topic.nodeId}
      id={topic.nodeId}
      icon={topic.variant ? <CanvasDirectionMark size="sm">{topic.variant.mark}</CanvasDirectionMark> : components ? <Cube /> : <Rows />}
      title={topic.variant ? `${topic.title} · ${topic.variant.title}` : topic.title}
      onAction={zoom({ topic: topic.key })}
    >
      {topic.directions.length
        ? topic.rows.map((row) =>
            row.direction ? (
              <Layer
                key={row.direction.nodeId}
                id={row.direction.nodeId}
                icon={<CanvasDirectionMark size="sm">{row.direction.mark}</CanvasDirectionMark>}
                title={row.direction.title}
                count={(row.prototype ? 1 : 0) + row.sections.reduce((n, s) => n + s.steps.length, 0) || undefined}
                onAction={zoom({ topic: topic.key, direction: row.direction.key })}
              >
                {rowLayers(topic, row)}
              </Layer>
            ) : null,
          )
        : rowLayers(topic, topic.rows[0])}
      {partLayer(topic, "parts", Boolean(topic.spec.parts?.length))}
      {partLayer(topic, "anatomy", Boolean(topic.spec.anatomy?.items.length))}
      {partLayer(topic, "behavior", Boolean(topic.spec.behavior?.length))}
      {partsOf(topic.key).map(topicLayer)}
    </Layer>
  );
  return (
    <Layers
        foldable={parents}
        expandedKeys={parents.filter((key) => !folded.has(key))}
        onExpandedChange={(open) => setFolded(new Set(parents.filter((key) => !open.has(key))))}
      >
        {roots.map(topicLayer)}
    </Layers>
  );
}

// ---- What the frames found -----------------------------------------------------------------

/** The same problem whether it came live from a frame or back from the server, which cuts text short. */
function problemKey(p: Problem) {
  return `${p.phase.slice(0, 12)}|${(p.file ?? "").slice(0, 140)}|${p.message.slice(0, 600)}`;
}

/**
 * Collects what a version's frames report, errors and flows. For the draft (a revision to report
 * on), it sends them to the server once things settle, so Claude can read them in canvases_get,
 * when `send` (a Builder's page). Each revision starts clean; once a frame has spoken, the page
 * shows what the frames say, not the saved report.
 */
function useRenderReporter(canvasId: string, revision: string | null, send: boolean) {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [flows, setFlows] = useState<Flows | null>(null);
  const [heard, setHeard] = useState(false);
  /** The flows came from this revision's frames, not an earlier one's. */
  const [fresh, setFresh] = useState(false);
  const [settled, setSettled] = useState(0);
  const sent = useRef<string | null>(null);
  const [tracked, setTracked] = useState(revision);

  if (tracked !== revision) {
    // The flows stay until the frames say what they are now, so the board doesn't empty out and
    // fill again on every write.
    setTracked(revision);
    setProblems([]);
    setHeard(false);
    setFresh(false);
  }

  const onMessage = useCallback((_frame: FrameKey, m: FrameMessage) => {
    if (m.type === "error") {
      // Several frames, or a frame started over, report the same error: keep one.
      // Cut as the server cuts it, so a saved report and a live one read the same.
      const problem = { phase: String(m.phase).slice(0, 12), file: m.file ? String(m.file).slice(0, 140) : null, message: String(m.message).slice(0, 600) };
      setProblems((list) => (list.length >= 30 || list.some((p) => problemKey(p) === problemKey(problem)) ? list : [...list, problem]));
      setHeard(true);
      setSettled((n) => n + 1);
    } else if (m.type === "flows") {
      setFlows(m.flows.map((f) => ({ file: f.file, title: f.title, steps: f.steps.map((s) => ({ key: s.key, title: s.title, route: s.route, ...(s.note ? { note: String(s.note).slice(0, 500) } : {}) })) })));
      setFresh(true);
    } else if (m.type === "ready") {
      setHeard(true);
      setSettled((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    if (!send || !revision || !settled) return;
    const timer = setTimeout(() => {
      const payload = { errors: problems, flows: fresh && flows ? flows : [] };
      const key = `${revision}:${JSON.stringify(payload)}`;
      if (sent.current === key) return;
      sent.current = key;
      reportRender(canvasId, revision, payload).catch(() => {
        sent.current = null;
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, [canvasId, revision, send, settled, problems, flows, fresh]);

  return { problems, flows, fresh, heard, onMessage };
}
