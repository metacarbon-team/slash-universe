"use client";

// What sits on a canvas's board: topic titles, the Prototype, section labels, a frame per flow step,
// and the connectors from the Prototype to each flow. Nodes get their place and keys from
// board-layout.ts and everything that changes (which frame is awake, where the Prototype has got
// to) from the board's context, so the 3-second refresh never rebuilds them.

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getSmoothStepPath, Handle, Position, type EdgeProps, type NodeProps } from "@xyflow/react";
import { ArrowCounterClockwise, ArrowsOut, FlowArrow, MonitorPlay, Play, Stop } from "@phosphor-icons/react";
import { Button, cn, IconButton } from "@slash-universe/internal-app";
import type { FrameKey } from "@/lib/frame-keys";
import { PrototypeFrame, type FrameMessage, type FrameSource } from "@/components/frames/prototype-frame";
import { FRAME, HANDLE_TOP, SIZES, type ConnectorEdge, type PrototypeModel, type PrototypeNode, type SectionNode, type StepNode, type TopicNode, type WaitingNode } from "./board-layout";
import { FrameComments } from "./comments";

// ---- The board's state -------------------------------------------------------------------

/** Where a Prototype starts: its own flow from the top, or a step it was asked to play from. */
export type Start = { flow: string; step?: string; at: number };

export type BoardState = {
  source: FrameSource | null;
  /** "v1", or "draft v2". */
  versionLabel: string;
  /** The awake frame's node id: the playing Prototype, or one step's frame. */
  awake: string | null;
  resets: Record<string, number>;
  starts: Record<FrameKey, Start>;
  /** Where each playing Prototype has got to, from its frame. */
  current: Record<FrameKey, { flow: string; step: string } | undefined>;
  wake: (nodeId: string) => void;
  sleep: () => void;
  restart: (nodeId: string) => void;
  play: (prototype: PrototypeModel, from?: { flow: string; step: string }) => void;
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

/** A section's label: what kind of section, its title, and a quiet count. */
function Chip({ icon, title, meta }: { icon: ReactNode; title: string; meta?: ReactNode }) {
  return (
    <div className="flex h-6 max-w-full items-center gap-1.5 self-start rounded-sm bg-primary px-2 material-small">
      <span className="flex shrink-0 text-secondary [&>svg]:size-icon-sm">{icon}</span>
      <span className="truncate text-label-12-medium text-primary">{title}</span>
      {meta ? <span className="shrink-0 text-label-12 text-tertiary">{meta}</span> : null}
    </div>
  );
}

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

/**
 * Where a frame goes: it mounts when it comes near the screen and its turn comes, and unmounts
 * after a while far away, so a big canvas doesn't keep every app it has shown running. An awake
 * frame stays.
 */
function FrameSlot({ id, awake, first, onWake, children }: { id: string; awake: boolean; first?: boolean; onWake: () => void; children: ReactNode }) {
  const { queue, source } = useBoard();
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
    <div ref={ref} className="rounded-sm bg-primary material-small" style={{ width: FRAME.width, height: FRAME.height }}>
      {mounted ? (
        children
      ) : (
        // Waiting its turn: a click wakes it, and a woken frame goes straight in.
        <div className="size-full animate-pulse rounded-sm bg-secondary" onClick={onWake} aria-hidden />
      )}
    </div>
  );
}

const hidden = { opacity: 0 } as const;

// ---- Nodes ---------------------------------------------------------------------------------

export function TopicNodeView({ data }: NodeProps<TopicNode>) {
  return (
    <div className="flex items-baseline gap-2 whitespace-nowrap">
      <h2 className="text-heading-16-semibold text-primary">{data.title}</h2>
      {data.note ? <p className="max-w-170 truncate text-label-14 text-tertiary">{data.note}</p> : null}
    </div>
  );
}

export function PrototypeNodeView({ data, selected }: NodeProps<PrototypeNode>) {
  const board = useBoard();
  const { prototype } = data;
  const id = prototype.nodeId;
  const playing = board.awake === id;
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

  return (
    // React Flow lets pointers through nodes that can't be selected or dragged; frames take them back.
    <div className="pointer-events-auto flex flex-col gap-2" style={{ width: FRAME.width }}>
      <Chip icon={<MonitorPlay />} title={prototype.title} />
      <div className="relative">
      <div className={cn(playing && "nodrag nopan nowheel")}>
        <FrameSlot id={id} awake={playing} first onWake={() => board.play(prototype)}>
          {board.source ? (
            <PrototypeFrame
              source={board.source}
              boot={{ mode: "prototype", flow: start.flow, ...(start.step ? { step: start.step } : {}) }}
              interactive={playing}
              resetKey={(board.resets[id] ?? 0) + start.at}
              title={`${prototype.title}, the prototype`}
              onMessage={handle}
              onWake={() => board.play(prototype)}
              cover={
                // The cover plays it when clicked; the button is there to see and to reach by keyboard.
                <Button size="sm" variant="cta" icon={<Play weight="fill" />} className="nodrag nopan">
                  Play
                </Button>
              }
              className={cn("rounded-sm", playing || selected ? "material-medium material-info" : "material-small")}
            />
          ) : null}
        </FrameSlot>
      </div>
      {/* Pins go on the Prototype only while it's asleep, showing its first step. */}
      <FrameComments frameKey={prototype.frameKey} takesPins={!playing} hidden={playing} />
      </div>
      <div className="flex h-6 items-center gap-1.5">
        {playing ? (
          <>
            <span className="size-1.5 shrink-0 rounded-full bg-success-solid" aria-hidden />
            <span className="shrink-0 text-label-12-medium text-primary">Playing</span>
            <span className="min-w-0 flex-1 truncate text-label-12 text-tertiary">{here ? board.stepTitle(here.flow, here.step) : null}</span>
            <span className="nodrag nopan flex shrink-0 items-center">
              <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Restart" onClick={() => board.restart(id)} />
              <IconButton size="xs" icon={<ArrowsOut />} label="Zoom to the prototype" onClick={() => board.zoomTo([id])} />
              <IconButton size="xs" icon={<Stop weight="fill" />} label="Stop" onClick={board.sleep} />
            </span>
          </>
        ) : (
          <span className="truncate text-label-12 text-tertiary">Live build · {board.versionLabel}</span>
        )}
      </div>
      <Handle type="source" position={Position.Right} id="out" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.prototype }} />
    </div>
  );
}

export function SectionNodeView({ data }: NodeProps<SectionNode>) {
  const { section } = data;
  const count = section.flow ? `${section.flow.steps.length} ${section.flow.steps.length === 1 ? "step" : "steps"}` : section.file;
  return (
    <div className="flex items-center gap-2">
      <Chip icon={<FlowArrow />} title={section.title} meta={count} />
      {section.note ? <span className="min-w-0 truncate text-label-12 text-tertiary">{section.note}</span> : null}
    </div>
  );
}

export function StepNodeView({ data, selected }: NodeProps<StepNode>) {
  const board = useBoard();
  const { step, section, prototype } = data;
  const id = step.nodeId;
  const awake = board.awake === id;
  const here = prototype ? board.current[prototype.frameKey] : undefined;
  const marked = Boolean(prototype && board.awake === prototype.nodeId && here?.flow === section.file && here.step === step.key);
  const [blocked, setBlocked] = useState(false);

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
    <div className="group pointer-events-auto relative flex flex-col" style={{ width: FRAME.width, gap: SIZES.captionGap }}>
      {step.index > 0 ? (
        <span aria-hidden className="absolute top-0 flex items-center justify-center text-disabled" style={{ left: -SIZES.stepGap, width: SIZES.stepGap, height: FRAME.height }}>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className="stroke-current">
            <path d="M0 4H10.5M7.5 1L10.5 4L7.5 7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : null}
      <Handle type="target" position={Position.Left} id="in" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.step }} />
      <div className="relative">
      <div className={cn(awake && "nodrag nopan nowheel")}>
        <FrameSlot id={id} awake={awake} onWake={() => board.wake(id)}>
          {board.source ? (
            <PrototypeFrame
              source={board.source}
              boot={{ mode: "step", flow: section.file, step: step.key }}
              interactive={awake}
              resetKey={board.resets[id] ?? 0}
              title={`${section.title}, step ${step.index + 1}: ${step.title}`}
              onWake={() => board.wake(id)}
              onMessage={handle}
              cover={
                prototype ? (
                  <span className="absolute right-2 bottom-2 opacity-0 transition group-hover:opacity-100 has-focus-visible:opacity-100">
                    <Button
                      size="sm"
                      variant="cta"
                      icon={<Play weight="fill" />}
                      className="nodrag nopan"
                      onClick={(event) => {
                        event.stopPropagation();
                        board.play(prototype, { flow: section.file, step: step.key });
                      }}
                    >
                      Play from here
                    </Button>
                  </span>
                ) : null
              }
              className={cn("rounded-sm", awake || selected ? "material-medium material-info" : "material-small")}
            />
          ) : null}
        </FrameSlot>
      </div>
      <FrameComments frameKey={step.frameKey} takesPins />
      </div>
      <div className="flex items-center gap-1.5" style={{ height: SIZES.caption }} title={step.route}>
        <span className="flex w-2.5 shrink-0 items-center justify-center text-label-12-medium text-tertiary tabular-nums">
          {marked ? <Play weight="fill" className="size-2 text-primary" aria-label="The Prototype is here" /> : step.index + 1}
        </span>
        <span className={cn("min-w-0 flex-1 truncate", marked ? "text-label-12-medium text-primary" : "text-label-12 text-secondary")}>
          {blocked ? "Leaving the screen is blocked here; Play from here goes on" : step.title}
        </span>
        {awake ? (
          <span className="nodrag nopan flex shrink-0">
            <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Reset" onClick={() => board.restart(id)} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function WaitingNodeView({ data }: NodeProps<WaitingNode>) {
  return (
    <div className="flex h-6 items-center">
      <Handle type="target" position={Position.Left} id="in" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.waiting }} />
      <p className="text-label-13 text-tertiary">{data.text}</p>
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
