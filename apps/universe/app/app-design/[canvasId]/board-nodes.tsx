"use client";

// What sits on a canvas's board: topic titles, the Prototype, section labels, a frame per flow step,
// and the connectors from the Prototype to each flow. Nodes get their place and keys from
// board-layout.ts and everything that changes (which frame is awake, where the Prototype has got
// to) from the board's context, so the 3-second refresh never rebuilds them.

import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { getSmoothStepPath, Handle, Position, type EdgeProps, type NodeProps } from "@xyflow/react";
import { ArrowCounterClockwise, CaretDown, CornersOut, Cube, FlowArrow, MonitorPlay, Moon, Play, SquaresFour, Stop } from "@phosphor-icons/react";
import {
  Button,
  cn,
  CanvasFrame,
  CanvasFrameCaption,
  CanvasFrameFullScreen,
  CanvasFrameLabel,
  CanvasFrameScreen,
  IconButton,
  Menu,
  MenuGroupLabel,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@slash-universe/internal-app";
import type { FrameKey } from "@/lib/frame-keys";
import { DEFAULT_WIDTH, PrototypeFrame, WIDTHS, type FrameMessage, type FrameSource, type FrameWidth } from "@/components/frames/prototype-frame";
import { HANDLE_TOP, SIZES, type ConnectorEdge, type PrototypeModel, type PrototypeNode, type SectionNode, type StepNode, type TopicNode, type WaitingNode } from "./board-layout";
import { FrameComments } from "./comments";

// ---- The board's state -------------------------------------------------------------------

/** Where a Prototype starts: its own flow from the top, or a step it was asked to play from. */
export type Start = { flow: string; step?: string; at: number };

/** A frame's width and theme, to test it at. */
export type FrameView = { width: FrameWidth; dark: boolean };
export const DEFAULT_VIEW: FrameView = { width: DEFAULT_WIDTH, dark: false };

export type BoardState = {
  source: FrameSource | null;
  /** "v1", or "draft v2". */
  versionLabel: string;
  /** The awake frame's node id: the playing Prototype, or one step's frame. */
  awake: string | null;
  /** The hand tool, or Space held: a drag pans the board, over an awake frame too. */
  panning: boolean;
  resets: Record<string, number>;
  starts: Record<FrameKey, Start>;
  /** Where each playing Prototype has got to, from its frame. */
  current: Record<FrameKey, { flow: string; step: string } | undefined>;
  wake: (nodeId: string) => void;
  sleep: () => void;
  restart: (nodeId: string) => void;
  play: (prototype: PrototypeModel, from?: { flow: string; step: string }) => void;
  /** Plays a Prototype full screen, from its start or a step. The frame awake on the canvas sleeps. */
  present: (prototype: PrototypeModel, from?: { flow: string; step: string }) => void;
  /** How each frame runs while it's awake, by node id: its width on the canvas, and its theme there and full screen, where the window is its width. Asleep, every frame is 1440 and light. */
  views: Record<string, FrameView>;
  setView: (nodeId: string, view: Partial<FrameView>) => void;
  zoomTo: (nodeIds: string[]) => void;
  onMessage: (frame: FrameKey, message: FrameMessage) => void;
  onStep: (prototype: FrameKey, flow: string, step: string | null) => void;
  stepTitle: (flow: string, step: string) => string;
  queue: BootQueue;
};

export const BoardContext = createContext<BoardState | null>(null);

function useBoard() {
  const board = useContext(BoardContext);
  if (!board) throw new Error("Board nodes render inside a BoardContext.");
  return board;
}

// ---- Pieces --------------------------------------------------------------------------------

/**
 * Frames boot a few at a time. Each is its own document that parses and starts React, the system's
 * runtime and the kit; fifty at once freeze the page for seconds. A frame asks for a turn when it
 * comes near the screen and gives it back once it's ready. Prototypes go first, since their flows
 * lay out the steps; a frame someone woke goes straight in.
 */
export class BootQueue {
  private loading = new Set<string>();
  private waiting: string[] = [];
  private grants = new Map<string, () => void>();
  constructor(private readonly max: number) {}

  want(id: string, grant: () => void, { first = false, now = false } = {}) {
    this.grants.set(id, grant);
    if (this.loading.has(id)) return;
    this.waiting = this.waiting.filter((w) => w !== id);
    if (now || this.loading.size < this.max) this.start(id);
    else if (first) this.waiting.unshift(id);
    else this.waiting.push(id);
  }

  /** Ready, failed, or gone: its turn goes to the next. */
  done(id: string) {
    if (this.loading.delete(id)) this.next();
  }

  cancel(id: string) {
    this.grants.delete(id);
    this.waiting = this.waiting.filter((w) => w !== id);
    this.done(id);
  }

  private turns = new Map<string, number>();

  private start(id: string) {
    this.loading.add(id);
    const turn = (this.turns.get(id) ?? 0) + 1;
    this.turns.set(id, turn);
    this.grants.get(id)?.();
    // A frame that never says it's ready doesn't hold its turn for long.
    setTimeout(() => {
      if (this.turns.get(id) === turn) this.done(id);
    }, 8000);
  }

  private next() {
    while (this.loading.size < this.max && this.waiting.length) this.start(this.waiting.shift()!);
  }
}

const FAR_AWAY_FOR = 20_000;

type FrameSlotProps = {
  id: string;
  awake: boolean;
  selected: boolean;
  first?: boolean;
  onWake: () => void;
  /** Over the screen and not clipped to it: the frame's comments. */
  overlay: ReactNode;
  /** A component's window: the screen takes its shape. */
  size?: { width: number; height: number } | null;
  children: ReactNode;
};

/**
 * Where a frame's page goes, as the frame's screen: it mounts when it comes near the screen and its
 * turn comes, and unmounts after a while far away, so a big canvas doesn't keep every app it has
 * shown running. An awake frame stays.
 */
function FrameSlot({ id, awake, selected, first, onWake, overlay, size, children }: FrameSlotProps) {
  const { queue, source, panning } = useBoard();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "300px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // No turn until there are files to load.
    if (mounted || !source || !(near || awake)) return;
    let granted = false;
    queue.want(
      id,
      () => {
        granted = true;
        setMounted(true);
      },
      { first, now: awake },
    );
    // Gone from view before its turn: out of the line. Once it has its turn, it keeps it until ready.
    return () => {
      if (!granted) queue.cancel(id);
    };
  }, [id, near, awake, first, mounted, queue, source]);

  useEffect(() => {
    if (!mounted || near || awake) return;
    const timer = setTimeout(() => {
      setMounted(false);
      queue.cancel(id);
    }, FAR_AWAY_FOR);
    return () => clearTimeout(timer);
  }, [id, mounted, near, awake, queue]);

  useEffect(() => () => queue.cancel(id), [id, queue]);

  return (
    <CanvasFrameScreen
      ref={ref}
      awake={awake}
      selected={selected}
      size={size ?? undefined}
      // Waiting its turn: a click wakes it, and a woken frame goes straight in.
      loading={!mounted}
      onClick={mounted ? undefined : onWake}
      overlay={overlay}
      // Awake, it takes the pointer and the wheel: the board doesn't pan or zoom under it. While the
      // board pans, with the hand tool or Space, a drag goes through it to the board.
      className={cn(awake && (panning ? "[&_iframe]:pointer-events-none" : "nodrag nopan nowheel"))}
    >
      {children}
    </CanvasFrameScreen>
  );
}

const hidden = { opacity: 0 } as const;

/** What each width stands for, beside it in the menu. */
const WIDTH_NAMES: Record<FrameWidth, string> = { 1280: "Laptop", 1440: "Desktop", 1920: "Wide screen" };

/**
 * A frame's width and theme on the board, in its chip: a menu of widths and a dark theme toggle. A
 * component's frame keeps the size its section set, so it has the theme only.
 */
function ViewControls({ id, component = false }: { id: string; component?: boolean }) {
  const { views, setView } = useBoard();
  const view = views[id] ?? DEFAULT_VIEW;
  if (component) return <IconButton size="xs" icon={<Moon />} label="Dark theme" pressed={view.dark} onPressedChange={(dark) => setView(id, { dark })} />;
  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <Button size="xs" variant="ghost" iconEnd={<CaretDown />} aria-label={`Width ${view.width}`} className="tabular-nums">
              {view.width}
            </Button>
          }
        />
        <MenuPopup>
          <MenuRadioGroup value={String(view.width)} onValueChange={(next: string) => setView(id, { width: Number(next) as FrameWidth })}>
            <MenuGroupLabel>Width</MenuGroupLabel>
            {WIDTHS.map((w) => (
              <MenuRadioItem key={w} value={String(w)} meta={WIDTH_NAMES[w]}>
                {w}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuPopup>
      </Menu>
      <IconButton size="xs" icon={<Moon />} label="Dark theme" pressed={view.dark} onPressedChange={(dark) => setView(id, { dark })} />
    </>
  );
}

/**
 * How to play: full screen is the main way, the canvas the quieter one. Over a Prototype asleep, in
 * its middle; over a step, at its bottom right on hover.
 */
function PlayButtons({ label, onFullScreen, onCanvas, className }: { label: string; onFullScreen: () => void; onCanvas: () => void; className?: string }) {
  // The cover under them plays on the canvas too; these keep their own clicks.
  const press = (action: () => void) => (event: ReactMouseEvent) => {
    event.stopPropagation();
    action();
  };
  return (
    <span className={cn("nodrag nopan flex flex-col gap-1.5", className)}>
      <Button size="sm" variant="cta" icon={<Play weight="fill" />} onClick={press(onFullScreen)}>
        {label}
      </Button>
      <Button size="sm" onClick={press(onCanvas)}>
        Play on canvas
      </Button>
    </span>
  );
}

/**
 * A Prototype full screen: a frame of its own, over everything, from its start or a step. It fills
 * the window at its real size, as it runs in a browser, so the window is its width. Its theme is
 * the Prototype's on the canvas too; Restart starts it over from where it began.
 */
export function PrototypePlayer({ prototype, from, onClose }: { prototype: PrototypeModel; from?: { flow: string; step: string }; onClose: () => void }) {
  const { source, views, setView, onMessage } = useBoard();
  const view = views[prototype.nodeId] ?? DEFAULT_VIEW;
  const [resets, setResets] = useState(0);
  const startFlow = from?.flow ?? prototype.flow;
  const handle = useCallback((m: FrameMessage) => onMessage(prototype.frameKey, m), [onMessage, prototype.frameKey]);

  if (!source) return null;
  return (
    <CanvasFrameFullScreen
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`${prototype.title}, full screen`}
      actions={
        <>
          <IconButton size="sm" icon={<Moon />} label="Dark theme" pressed={view.dark} onPressedChange={(dark) => setView(prototype.nodeId, { dark })} />
          <IconButton size="sm" icon={<ArrowCounterClockwise />} label="Restart" onClick={() => setResets((r) => r + 1)} />
        </>
      }
    >
      <PrototypeFrame
        source={source}
        boot={{ mode: "prototype", flow: startFlow, ...(from?.step ? { step: from.step } : {}) }}
        interactive
        resetKey={resets}
        title={`${prototype.title}, the prototype`}
        onMessage={handle}
        width="fill"
        // A component full screen sits in the middle of the window, at its real size.
        stage={prototype.frame ?? undefined}
        theme={view.dark ? "dark" : "light"}
        className="h-full"
      />
    </CanvasFrameFullScreen>
  );
}

// ---- Nodes ---------------------------------------------------------------------------------

export function TopicNodeView({ data }: NodeProps<TopicNode>) {
  return (
    <div className="board-label-above flex h-full items-end [--label-gap:20px] [--label-size:1.25]">
      <div className="flex items-baseline gap-2 whitespace-nowrap">
        <h2 className="text-heading-16-semibold text-primary">{data.title}</h2>
        {data.note ? <p className="max-w-170 truncate text-label-14 text-tertiary">{data.note}</p> : null}
      </div>
    </div>
  );
}

export function PrototypeNodeView({ data, selected }: NodeProps<PrototypeNode>) {
  const board = useBoard();
  const { prototype, box } = data;
  const id = prototype.nodeId;
  const playing = board.awake === id;
  // On a components page it's the component's playground: the component on its own, to try.
  const component = prototype.frame !== null;
  const start = board.starts[prototype.frameKey] ?? { flow: prototype.flow, at: 0 };
  const here = board.current[prototype.frameKey];

  const { onMessage, onStep, queue } = board;
  const handle = useCallback(
    (m: FrameMessage) => {
      if (m.type === "ready" || m.type === "error") queue.done(id);
      if (m.type === "ready") onStep(prototype.frameKey, m.flow ?? start.flow, m.step);
      if (m.type === "step") onStep(prototype.frameKey, m.flow, m.step);
      onMessage(prototype.frameKey, m);
    },
    [onMessage, onStep, queue, id, prototype.frameKey, start.flow],
  );

  // Its width and theme while it plays. Asleep, it's back at 1440 and light, like the step frames
  // beside it and the comments pinned to it; the choice waits for the next play.
  const view = board.views[id] ?? DEFAULT_VIEW;

  return (
    // React Flow lets pointers through nodes that can't be selected or dragged; frames take them back.
    <CanvasFrame className="pointer-events-auto" style={{ width: box.width }}>
      <Handle type="source" position={Position.Right} id="out" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.prototype(box) }} />
      <CanvasFrameLabel
        icon={component ? <Cube /> : <MonitorPlay />}
        title={prototype.title}
        // Playing, a row as wide as the frame with its buttons; asleep, a tag no wider than it.
        className={cn("board-label-above", playing ? "board-label-span" : "board-label-fit")}
        actions={
          playing ? (
            <span className="board-actions nodrag nopan contents">
              <ViewControls id={id} component={component} />
              <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Restart" onClick={() => board.restart(id)} />
              {/* Full screen goes on from the step it's on. */}
              <IconButton size="xs" icon={<CornersOut />} label="Full screen" onClick={() => board.present(prototype, here)} />
              <IconButton size="xs" icon={<Stop weight="fill" />} label="Stop" onClick={board.sleep} />
            </span>
          ) : null
        }
      />
      <FrameSlot
        id={id}
        awake={playing}
        selected={selected}
        first
        onWake={() => board.play(prototype)}
        // Pins go on the Prototype only while it's asleep, showing its first step.
        overlay={<FrameComments frameKey={prototype.frameKey} takesPins={!playing} hidden={playing} />}
        size={prototype.frame}
      >
        {board.source ? (
          <PrototypeFrame
            source={board.source}
            boot={{ mode: "prototype", flow: start.flow, ...(start.step ? { step: start.step } : {}) }}
            interactive={playing}
            resetKey={(board.resets[id] ?? 0) + start.at}
            title={`${prototype.title}, the prototype`}
            onMessage={handle}
            onWake={() => board.play(prototype)}
            width={playing ? view.width : DEFAULT_WIDTH}
            stage={prototype.frame ?? undefined}
            theme={playing && view.dark ? "dark" : "light"}
            cover={
              // A click on the cover around the buttons plays it on the canvas, as it always has. A
              // component is tried where it is: a click on it wakes it.
              component ? null : (
                <PlayButtons label="Play" onFullScreen={() => board.present(prototype)} onCanvas={() => board.play(prototype)} className="items-stretch" />
              )
            }
          />
        ) : null}
      </FrameSlot>
      {playing ? (
        <CanvasFrameCaption live meta={here ? board.stepTitle(here.flow, here.step) : null} className="board-label-below board-label-span h-4 [--label-size:1.1]">
          Playing
        </CanvasFrameCaption>
      ) : (
        <CanvasFrameCaption meta={component ? `Click to try it · ${board.versionLabel}` : `Live build · ${board.versionLabel}`} className="board-label-below board-label-span h-4" />
      )}
    </CanvasFrame>
  );
}

export function SectionNodeView({ data }: NodeProps<SectionNode>) {
  const { section } = data;
  // A component's row is its states, side by side; a page's is a flow, one step after another.
  const component = section.frame !== null;
  const [one, many] = component ? ["state", "states"] : ["step", "steps"];
  const count = section.flow ? `${section.flow.steps.length} ${section.flow.steps.length === 1 ? one : many}` : section.file;
  return (
    <div className="board-label-above flex items-center gap-2 whitespace-nowrap">
      <CanvasFrameLabel icon={component ? <SquaresFour /> : <FlowArrow />} title={section.title} meta={count} />
      {section.note ? <span className="min-w-0 truncate text-label-12 text-tertiary">{section.note}</span> : null}
    </div>
  );
}

export function StepNodeView({ data, selected }: NodeProps<StepNode>) {
  const board = useBoard();
  const { step, section, prototype, box } = data;
  const id = step.nodeId;
  const awake = board.awake === id;
  // One state of a component: no arrow from the one before, and nothing to play on from it.
  const component = section.frame !== null;
  const here = prototype ? board.current[prototype.frameKey] : undefined;
  const marked = Boolean(prototype && board.awake === prototype.nodeId && here?.flow === section.file && here.step === step.key);
  const [blocked, setBlocked] = useState(false);
  // Awake, at its own width and theme; asleep, 1440 and light, where its comments were pinned.
  const view = board.views[id] ?? DEFAULT_VIEW;

  useEffect(() => {
    if (!blocked) return;
    const timer = setTimeout(() => setBlocked(false), 4000);
    return () => clearTimeout(timer);
  }, [blocked]);

  const { onMessage, queue } = board;
  const handle = useCallback(
    (m: FrameMessage) => {
      if (m.type === "ready" || m.type === "error") queue.done(id);
      if (m.type === "blocked") setBlocked(true);
      onMessage(step.frameKey, m);
    },
    [onMessage, queue, id, step.frameKey],
  );

  return (
    <CanvasFrame className="group pointer-events-auto relative" style={{ width: box.width, gap: SIZES.captionGap, ["--label-gap" as string]: `${SIZES.captionGap}px` }}>
      {step.index > 0 && !component ? (
        <span aria-hidden className="absolute top-0 flex items-center justify-center text-disabled" style={{ left: -SIZES.stepGap, width: SIZES.stepGap, height: box.height }}>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className="stroke-current">
            <path d="M0 4H10.5M7.5 1L10.5 4L7.5 7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : null}
      <Handle type="target" position={Position.Left} id="in" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.step(box) }} />
      <FrameSlot id={id} awake={awake} selected={selected} onWake={() => board.wake(id)} overlay={<FrameComments frameKey={step.frameKey} takesPins />} size={section.frame}>
        {board.source ? (
          <PrototypeFrame
            source={board.source}
            boot={{ mode: "step", flow: section.file, step: step.key }}
            interactive={awake}
            resetKey={board.resets[id] ?? 0}
            title={`${section.title}, step ${step.index + 1}: ${step.title}`}
            onWake={() => board.wake(id)}
            onMessage={handle}
            width={awake ? view.width : DEFAULT_WIDTH}
            stage={section.frame ?? undefined}
            theme={awake && view.dark ? "dark" : "light"}
            cover={
              prototype && !component ? (
                <PlayButtons
                  label="Play from here"
                  onFullScreen={() => board.present(prototype, { flow: section.file, step: step.key })}
                  onCanvas={() => board.play(prototype, { flow: section.file, step: step.key })}
                  className="absolute right-2 bottom-2 items-stretch opacity-0 transition group-hover:opacity-100 has-focus-visible:opacity-100"
                />
              ) : null
            }
          />
        ) : null}
      </FrameSlot>
      <CanvasFrameCaption
        index={step.index + 1}
        current={marked}
        title={step.route}
        className="board-label-below board-label-span"
        style={{ height: SIZES.caption }}
        actions={
          awake ? (
            <span className="board-actions nodrag nopan contents">
              <ViewControls id={id} component={component} />
              <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Reset" onClick={() => board.restart(id)} />
            </span>
          ) : null
        }
      >
        {blocked ? "Leaving the screen is blocked here; Play from here goes on" : step.title}
      </CanvasFrameCaption>
    </CanvasFrame>
  );
}

export function WaitingNodeView({ data }: NodeProps<WaitingNode>) {
  return (
    <div className="flex h-6 items-center">
      <Handle type="target" position={Position.Left} id="in" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.waiting }} />
      <p className="board-label-beside text-label-13 whitespace-nowrap text-tertiary">{data.text}</p>
    </div>
  );
}

// ---- Connectors ------------------------------------------------------------------------------

/** From the Prototype to a flow section: darker for the flow the Prototype plays. */
export function ConnectorEdgeView({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: EdgeProps<ConnectorEdge>) {
  const board = useBoard();
  const start = data ? board.starts[data.prototype] : undefined;
  const strong = data ? (start?.flow ?? data.home) === data.flow : false;
  const tx = targetX - 2;
  const [path] = getSmoothStepPath({ sourceX: sourceX + 5, sourceY, sourcePosition, targetX: tx, targetY, targetPosition, borderRadius: 8 });
  return (
    <g className={cn("fill-none stroke-current", strong ? "text-primary" : "text-disabled")}>
      <path d={path} strokeWidth={1.25} />
      <path d={`M ${tx - 4} ${targetY - 3} L ${tx} ${targetY} L ${tx - 4} ${targetY + 3}`} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sourceX + 2.5} cy={sourceY} r={2.5} strokeWidth={1.25} style={{ fill: "var(--background-color-primary)" }} />
    </g>
  );
}
