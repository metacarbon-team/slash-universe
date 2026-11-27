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

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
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
  type EdgeTypes,
  type NodeChangeset,
  type NodeTypes,
} from "@xyflow/react";
import { Browser, CaretDown, FlowArrow, MonitorPlay, Rows, Warning } from "@phosphor-icons/react";
import {
  Breadcrumb,
  Breadcrumbs,
  Button,
  cn,
  EmptyState,
  Menu,
  MenuGroupLabel,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  NavItem,
  TooltipProvider,
} from "@slash-universe/internal-app";
import type { RenderReport, Structure } from "@/db/schema";
import type { FrameKey } from "@/lib/frame-keys";
import type { FrameMessage } from "@/components/frames/prototype-frame";
import { useFrameSource } from "@/components/frames/use-frame-source";
import { reportRender } from "./actions";
import { boardElements, boardModel, FRAME, layerNodes, type BoardModel, type BoardNode, type Flows, type PrototypeModel } from "./board-layout";
import {
  BoardContext,
  BootQueue,
  ConnectorEdgeView,
  PrototypeNodeView,
  SectionNodeView,
  StepNodeView,
  TopicNodeView,
  WaitingNodeView,
  type BoardState,
  type Start,
} from "./board-nodes";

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

export type CanvasData = {
  id: string;
  title: string;
  description: string;
  /** Archived canvases still open from a link; their draft takes no more writes. */
  archivedAt: string | null;
  /**
   * The page tells the server what the draft's frames found. Only for a Builder or up, on a canvas
   * that isn't archived: Claude reads the report, and its flows decide the draft's step frames.
   */
  reportsRenders: boolean;
  shown: ShownVersion | null;
  versions: VersionSummary[];
};

type Problem = RenderReport["errors"][number];

const REFRESH = 3000;
/** The summary panel covers the board's left edge; fitting the view keeps clear of it. */
const VIEW_PADDING = { top: "40px", right: "40px", bottom: "40px", left: "360px" } as const;
const PANEL_WIDTH = 332;
const ZOOM = { min: 0.1, max: 6 } as const;
/** The most one wheel event zooms with Ctrl, in powers of two: a mouse wheel notch, about 1.15x. */
const NOTCH = 0.2;

const nodeTypes: NodeTypes = {
  topic: TopicNodeView,
  prototype: PrototypeNodeView,
  section: SectionNodeView,
  step: StepNodeView,
  waiting: WaitingNodeView,
};
const edgeTypes: EdgeTypes = { connector: ConnectorEdgeView };

export function CanvasView({ data }: { data: CanvasData }) {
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
            <Canvas key={`${shown.status}:${shown.number}`} data={data} shown={shown} />
          ) : (
            <>
              <Empty />
              <aside data-theme="dark" className="absolute top-1.5 left-1.5 z-10 flex w-panel flex-col gap-1.5">
                <Summary data={data} shown={null} />
              </aside>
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

function Canvas({ data, shown }: { data: CanvasData; shown: ShownVersion }) {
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

  return (
    <>
      {shown.files.length ? (
        <Board canvasId={data.id} model={model} source={notice ? null : source} versionLabel={versionLabel} onMessage={reporter.onMessage} movedRef={movedRef} />
      ) : (
        <Empty />
      )}
      <aside data-theme="dark" className="pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 z-10 flex w-panel flex-col gap-1.5">
        <Summary data={data} shown={shown} />
        {notice ? (
          <Panel>
            <p className="text-label-14-medium text-primary">{shown.problem ? "Prototypes can't render here yet" : "Couldn't load the prototype"}</p>
            <p className="text-body-13 text-secondary">{notice}</p>
          </Panel>
        ) : null}
        <Problems problems={problems} missing={shown.missingImports} />
        {shown.files.length ? <Layers model={model} movedRef={movedRef} /> : null}
      </aside>
    </>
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

/**
 * Fits the board to these nodes, and counts as moving it: the board stops fitting itself. It sets
 * the viewport itself: React Flow's fitView waits for the nodes to change, and on this read-only
 * board they don't. The board fills the window.
 */
function useFocus(movedRef: RefObject<boolean>) {
  const flow = useFlow();
  return useCallback(
    (ids: string[], maxZoom = ids.length === 1 ? 5 : 1.5) => {
      if (!ids.length) return;
      movedRef.current = true;
      const bounds = flow.current.getNodesBounds(ids);
      const viewport = getViewportForBounds(bounds, window.innerWidth, window.innerHeight, 0.1, maxZoom, VIEW_PADDING);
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
function useBoardKeys({ fitAll, fitSelection, clearSelection, movedRef }: { fitAll: () => void; fitSelection: () => void; clearSelection: () => void; movedRef: RefObject<boolean> }) {
  const flow = useFlow();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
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
      else if (event.key === "Escape") clearSelection();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [flow, fitAll, fitSelection, clearSelection, movedRef]);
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
      // Frames that take the wheel keep it; React Flow stops the browser zooming the page there.
      if (!event.ctrlKey || (event.target instanceof Element && event.target.closest(".nowheel"))) return;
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
    element.addEventListener("wheel", onWheel, { capture: true, passive: false });
    return () => element.removeEventListener("wheel", onWheel, { capture: true });
  }, [box, flow, movedRef]);
}

type BoardProps = {
  canvasId: string;
  model: BoardModel;
  source: BoardState["source"];
  versionLabel: string;
  onMessage: (frame: FrameKey, m: FrameMessage) => void;
  /** Someone moved the board, or asked to look at something on it. */
  movedRef: RefObject<boolean>;
};

function Board({ canvasId, model, source, versionLabel, onMessage, movedRef }: BoardProps) {
  const flow = useFlow();
  const box = useRef<HTMLDivElement>(null);
  const { nodes, edges } = useMemo(() => boardElements(model), [model]);

  const [awake, setAwake] = useState<string | null>(null);
  const [resets, setResets] = useState<Record<string, number>>({});
  const [starts, setStarts] = useState<Record<FrameKey, Start>>({});
  const [current, setCurrent] = useState<BoardState["current"]>({});
  const prototypes = useMemo(() => new Map(model.topics.flatMap((t) => (t.prototype ? [[t.prototype.nodeId, t.prototype] as const] : []))), [model]);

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

  /** A frame small on screen is hard to use: bring it up close as it wakes. */
  const zoomIfSmall = useCallback(
    (id: string) => {
      const visible = (box.current?.clientWidth ?? 0) - PANEL_WIDTH;
      if (FRAME.width * flow.current.getZoom() < visible * 0.45) zoomTo([id]);
    },
    [flow, zoomTo],
  );

  const wake = useCallback(
    (id: string) => {
      if (awake && awake !== id) putToSleep(awake);
      setAwake(id);
      zoomIfSmall(id);
    },
    [awake, putToSleep, zoomIfSmall],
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
      zoomIfSmall(proto.nodeId);
    },
    [awake, putToSleep, zoomIfSmall],
  );

  const onStep = useCallback((proto: FrameKey, flowFile: string, step: string | null) => {
    setCurrent((c) => ({ ...c, [proto]: step ? { flow: flowFile, step } : undefined }));
  }, []);

  const titles = useMemo(() => new Map(model.topics.flatMap((t) => t.sections.flatMap((s) => s.steps.map((st) => [`${s.file}#${st.key}`, st.title] as const)))), [model]);
  const stepTitle = useCallback((flowFile: string, step: string) => titles.get(`${flowFile}#${step}`) ?? step, [titles]);
  const [queue] = useState(() => new BootQueue(3));

  // Until someone moves the board, it fits what's on it, as flows arrive and the layout grows.
  useEffect(() => {
    if (!movedRef.current) void flow.current.fitView({ padding: VIEW_PADDING, maxZoom: 1 });
  }, [flow, movedRef, nodes]);

  // The select tool: a click picks a frame (and wakes it), a drag on the board draws a marquee,
  // Shift adds to what's picked. React Flow reports picks as changes; only those are kept.
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const shownNodes = useMemo(() => (selected.size ? nodes.map((n) => (selected.has(n.id) ? { ...n, selected: true } : n)) : nodes), [nodes, selected]);
  const onNodesChange = useCallback((changes: NodeChangeset<BoardNode>) => {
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
  }, []);

  const fitAll = useCallback(() => zoomTo(nodes.map((n) => n.id), 1), [nodes, zoomTo]);
  const fitSelection = useCallback(() => zoomTo(selected.size ? [...selected] : awake ? [awake] : []), [selected, awake, zoomTo]);
  const clearSelection = useCallback(() => setSelected(new Set()), []);
  useBoardKeys({ fitAll, fitSelection, clearSelection, movedRef });
  useWheelZoom(box, movedRef);
  const panning = useKeyPress("Space");

  const state = useMemo<BoardState>(
    () => ({ source, versionLabel, awake, resets, starts, current, wake, sleep, restart, play, zoomTo, onMessage, onStep, stepTitle, queue }),
    [source, versionLabel, awake, resets, starts, current, wake, sleep, restart, play, zoomTo, onMessage, onStep, stepTitle, queue],
  );

  return (
    <BoardContext.Provider value={state}>
      <div ref={box} className="canvas-board absolute inset-0" data-canvas={canvasId} data-panning={panning || undefined}>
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
          // Controls as in Paper and Figma: the pointer selects (a click, or a marquee dragged on the
          // board, Shift to add); Space + drag or the middle button pans; scrolling pans, either way;
          // pinching or Cmd/Ctrl + scroll zooms (Ctrl + wheel through useWheelZoom).
          elementsSelectable
          selectionOnDrag
          selectionMode={SelectionMode.Partial}
          selectionKeyCode={null}
          multiSelectionKeyCode="Shift"
          selectNodesOnDrag={false}
          panOnDrag={[1]}
          panActivationKeyCode="Space"
          panOnScroll
          panOnScrollSpeed={1}
          zoomOnDoubleClick={false}
          minZoom={ZOOM.min}
          maxZoom={ZOOM.max}
          fitView
          fitViewOptions={{ padding: VIEW_PADDING, maxZoom: 1 }}
          onMoveStart={(event) => {
            if (event) movedRef.current = true;
          }}
          // The board sits on the page's own background, in either theme.
          className="[--xy-background-color:transparent]"
          aria-label="Canvas"
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="var(--border-color-secondary)" />
        </ReactFlow>
      </div>
    </BoardContext.Provider>
  );
}

// ---- The panel ---------------------------------------------------------------------------------

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("pointer-events-auto flex flex-col gap-1 rounded-md bg-primary p-3 text-primary material-medium", className)}>{children}</section>;
}

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function Summary({ data, shown }: { data: CanvasData; shown: ShownVersion | null }) {
  return (
    <Panel className="gap-3">
      <Breadcrumbs>
        <Breadcrumb render={<Link href="/app-design" />}>App design</Breadcrumb>
        <Breadcrumb render={<h1 />}>{data.title}</Breadcrumb>
      </Breadcrumbs>
      {data.description ? <p className="line-clamp-3 text-body-13 text-secondary">{data.description}</p> : null}
      {data.archivedAt ? (
        <p className="text-body-13 text-secondary">
          Archived {date.format(new Date(data.archivedAt))}: it&apos;s out of the canvas list, and its draft takes no more changes.
        </p>
      ) : null}
      {shown ? (
        <div className="flex items-center gap-2 border-t border-divider-secondary pt-3">
          <VersionPicker canvasId={data.id} versions={data.versions} shown={shown} />
          <span className="min-w-0 flex-1 truncate text-mono-label-12 text-secondary" title="The design system version it renders on">
            {shown.system}@{shown.systemVersion ?? "…"}
          </span>
        </div>
      ) : null}
    </Panel>
  );
}

function VersionPicker({ canvasId, versions, shown }: { canvasId: string; versions: VersionSummary[]; shown: ShownVersion }) {
  const router = useRouter();
  const draft = versions.find((v) => v.status === "draft");
  const published = versions.filter((v) => v.status === "published").reverse();
  const value = shown.status === "draft" ? "draft" : String(shown.number);
  return (
    <Menu>
      <MenuTrigger render={<Button size="sm" iconEnd={<CaretDown />}>{shown.status === "draft" ? `Draft v${shown.number}` : `v${shown.number}`}</Button>} />
      <MenuPopup className="w-popover">
        <MenuRadioGroup value={value} onValueChange={(next: string) => router.push(`/app-design/${canvasId}?v=${next}`)}>
          {draft ? (
            <MenuRadioItem value="draft" meta={`changed ${date.format(new Date(draft.at))}`}>
              Draft v{draft.number}
            </MenuRadioItem>
          ) : null}
          {draft && published.length ? <MenuSeparator /> : null}
          {published.length ? <MenuGroupLabel>Published</MenuGroupLabel> : null}
          {published.map((v) => (
            <MenuRadioItem key={v.number} value={String(v.number)} meta={date.format(new Date(v.at))}>
              v{v.number}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuPopup>
    </Menu>
  );
}

function Problems({ problems, missing }: { problems: Problem[]; missing: Record<string, string[]> }) {
  const files = Object.entries(missing);
  if (!problems.length && !files.length) return null;
  return (
    <section aria-label="Problems" className="pointer-events-auto flex max-h-64 flex-col gap-2 overflow-y-auto rounded-md bg-warning p-3 material-medium material-warning">
      <span className="flex items-center gap-2 text-label-13-medium text-warning">
        <Warning className="size-icon-md shrink-0" /> Problems Claude can see in canvases_get
      </span>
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
    </section>
  );
}

/** One row of the layers: a NavItem as a button that zooms the board to what it stands for. */
function Layer({ onClick, icon, count, depth = 0, children }: { onClick: () => void; icon: ReactNode; count?: number; depth?: 0 | 1 | 2; children: ReactNode }) {
  return (
    <NavItem render={<button type="button" onClick={onClick} />} icon={icon} count={count} className={cn("w-full text-left", depth === 1 && "pl-6", depth === 2 && "pl-10")}>
      {children}
    </NavItem>
  );
}

function Layers({ model, movedRef }: { model: BoardModel; movedRef: RefObject<boolean> }) {
  const focus = useFocus(movedRef);
  const zoom = (layer: { topic: string; section?: string; step?: string }) => focus(layerNodes(model, layer));
  if (!model.topics.length) return null;
  return (
    <Panel className="min-h-0 shrink gap-0.5 overflow-y-auto">
      <p className="flex items-center justify-between px-2 pb-1 text-label-12-medium text-tertiary">
        <span>Layers</span>
        <span className="tabular-nums">
          {model.topics.length} {model.topics.length === 1 ? "topic" : "topics"}
        </span>
      </p>
      <nav aria-label="Layers" className="flex flex-col gap-0.5">
        {model.topics.map((topic) => (
          <div key={topic.key} className="flex flex-col gap-0.5">
            <Layer onClick={() => zoom({ topic: topic.key })} icon={<Rows />}>
              <span className="text-label-14-medium text-primary">{topic.title}</span>
            </Layer>
            {topic.prototype ? (
              <Layer onClick={() => zoom({ topic: topic.key, section: topic.prototype!.key })} icon={<MonitorPlay />} depth={1}>
                {topic.prototype.title}
              </Layer>
            ) : null}
            {topic.sections.map((section) => (
              <div key={section.key} className="flex flex-col gap-0.5">
                <Layer onClick={() => zoom({ topic: topic.key, section: section.key })} icon={<FlowArrow />} count={section.steps.length || undefined} depth={1}>
                  {section.title}
                </Layer>
                {section.steps.map((step) => (
                  <Layer
                    key={step.key}
                    onClick={() => zoom({ topic: topic.key, section: section.key, step: step.key })}
                    icon={<span className="text-label-12-medium tabular-nums">{step.index + 1}</span>}
                    depth={2}
                  >
                    {step.title}
                  </Layer>
                ))}
              </div>
            ))}
          </div>
        ))}
      </nav>
    </Panel>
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
      setFlows(m.flows.map((f) => ({ file: f.file, title: f.title, steps: f.steps.map((s) => ({ key: s.key, title: s.title, route: s.route })) })));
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
