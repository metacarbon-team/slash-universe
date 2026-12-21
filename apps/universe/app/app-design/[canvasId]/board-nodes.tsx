"use client";

// What sits on a canvas's board: topic titles, the Prototype, section labels, a frame per flow step,
// and the connectors from the Prototype to each flow. Nodes get their place and keys from
// board-layout.ts and everything that changes (which frame is awake, where the Prototype has got
// to) from the board's context, so the 3-second refresh never rebuilds them.

import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { getSmoothStepPath, Handle, Position, type EdgeProps, type NodeProps } from "@xyflow/react";
import {
  ArrowCounterClockwise,
  ArrowsHorizontal,
  CaretDown,
  CaretLeft,
  CaretRight,
  CornersOut,
  Cube,
  DeviceMobile,
  DeviceTablet,
  FlowArrow,
  Laptop,
  Monitor,
  MonitorPlay,
  Moon,
  Play,
  SquaresFour,
  Stop,
} from "@phosphor-icons/react";
import {
  Button,
  cn,
  CanvasDirection,
  CanvasDirectionMark,
  CanvasGroup,
  CanvasTopic,
  CanvasFrame,
  CanvasFrameCaption,
  CanvasFrameFullScreen,
  CanvasFrameFullScreenDivider,
  CanvasFrameLabel,
  CanvasFrameScreen,
  IconButton,
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  type CanvasFrameFullScreenPlacement,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@slash-universe/internal-app";
import type { FrameKey } from "@/lib/frame-keys";
import { DEFAULT_WIDTH, PrototypeFrame, WIDTHS, type FrameMessage, type FrameSource, type FrameWidth } from "@/components/frames/prototype-frame";
import { rowOf } from "@/lib/board-model";
import { HANDLE_TOP, SIZES, type BranchEdge, type ConnectorEdge, type DirectionNode, type GroupNode, type TopicModel, type PrototypeModel, type PrototypeNode, type SectionNode, type StepNode, type TopicNode, type WaitingNode } from "./board-layout";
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
      className={cn("board-frame-ring", awake && (panning ? "[&_iframe]:pointer-events-none" : "nodrag nopan nowheel"))}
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

/** The screen sizes full screen offers: the window itself, or a device's width inside it. */
const SCREENS = [
  { key: "fill", title: "Fit the window", width: undefined, icon: <CornersOut /> },
  { key: "1440", title: "Desktop", width: 1440, icon: <Monitor /> },
  { key: "1280", title: "Laptop", width: 1280, icon: <Laptop /> },
  { key: "768", title: "Tablet", width: 768, icon: <DeviceTablet /> },
  { key: "375", title: "Mobile", width: 375, icon: <DeviceMobile /> },
] as const;

/** The widths a component full screen offers, beside its own and any it's dragged to. */
const COMPONENT_WIDTHS = [320, 480, 640, 960, 1280];

/** Where people last left the full-screen toolbar, top or bottom, on this computer. */
const PLACEMENT_KEY = "universe:full-screen-toolbar";

function usePlacement() {
  const [placement, setPlacement] = useState<CanvasFrameFullScreenPlacement>(() =>
    typeof localStorage !== "undefined" && localStorage.getItem(PLACEMENT_KEY) === "top" ? "top" : "bottom",
  );
  const set = useCallback((next: CanvasFrameFullScreenPlacement) => {
    setPlacement(next);
    try {
      localStorage.setItem(PLACEMENT_KEY, next);
    } catch {
      // Storage off: it still moves, for now.
    }
  }, []);
  return [placement, set] as const;
}

/**
 * A topic's Prototype full screen: a frame of its own, over everything, from its start or a step,
 * filling the window as it runs in a browser. Its theme is the Prototype's on the canvas too. A
 * floating toolbar, which people move to the top or bottom, has the
 * direction, when the topic has several; the flow and step, to jump to any step or step through;
 * the screen size; the theme; Restart; and Exit. Switching direction keeps the step when the other
 * direction has one with the same key.
 */
export function PrototypePlayer({ topic, prototype: first, from, onClose }: { topic: TopicModel; prototype: PrototypeModel; from?: { flow: string; step: string }; onClose: () => void }) {
  const { source, views, setView, onMessage } = useBoard();
  const [shown, setShown] = useState<{ prototype: PrototypeModel; flow: string; step?: string }>({ prototype: first, flow: from?.flow ?? first.flow, step: from?.step });
  const prototype = shown.prototype;
  const view = views[prototype.nodeId] ?? DEFAULT_VIEW;
  const [resets, setResets] = useState(0);
  const [at, setAt] = useState<{ flow: string; step: string } | null>(from ?? null);
  const [screen, setScreen] = useState<number | undefined>(undefined);
  // A component's width, by its Prototype: its own until people pick or drag another.
  const [widths, setWidths] = useState<Record<string, number>>({});
  const componentWidth = widths[prototype.nodeId] ?? prototype.frame?.width ?? 0;
  const setComponentWidth = (width: number) => setWidths((all) => ({ ...all, [prototype.nodeId]: width }));
  const [placement, setPlacement] = usePlacement();
  const handle = useCallback(
    (m: FrameMessage) => {
      if (m.type === "ready") setAt(m.flow && m.step ? { flow: m.flow, step: m.step } : null);
      if (m.type === "step") setAt({ flow: m.flow, step: m.step });
      onMessage(prototype.frameKey, m);
    },
    [onMessage, prototype.frameKey],
  );

  const row = rowOf(topic, prototype.key) ?? topic.rows[0];
  const ways = topic.rows.filter((r) => r.direction && r.prototype);
  const flows = row.sections.filter((s) => s.steps.length);
  const section = flows.find((s) => s.file === at?.flow) ?? null;
  const index = section && at ? section.steps.findIndex((s) => s.key === at.step) : -1;
  const step = section && index >= 0 ? section.steps[index] : null;
  // Through the flow it's on; from the start, Next goes to the first flow's first step.
  const prev = section && index > 0 ? { flow: section.file, step: section.steps[index - 1].key } : null;
  const next = section ? (index < section.steps.length - 1 ? { flow: section.file, step: section.steps[index + 1].key } : null) : flows[0] ? { flow: flows[0].file, step: flows[0].steps[0].key } : null;
  // Menus open away from the edge the toolbar is on.
  const side = placement === "bottom" ? "top" : "bottom";

  const go = (to: { prototype?: PrototypeModel; flow: string; step?: string }) => {
    setShown({ prototype: to.prototype ?? prototype, flow: to.flow, step: to.step });
    setAt(to.step ? { flow: to.flow, step: to.step } : null);
    setResets((r) => r + 1);
  };
  const switchTo = (key: string) => {
    const target = ways.find((r) => r.direction?.key === key);
    if (!target?.prototype || target === row) return;
    const same = at ? target.sections.find((s) => s.steps.some((st) => st.key === at.step)) : undefined;
    go(same && at ? { prototype: target.prototype, flow: same.file, step: at.step } : { prototype: target.prototype, flow: target.prototype.flow });
  };

  const stepMenu = (
    <MenuPopup side={side} className="w-72">
      <MenuItem icon={<Play />} onClick={() => go({ flow: prototype.flow })}>
        Play from the start
      </MenuItem>
      {flows.map((s) => (
        <MenuGroup key={s.nodeId}>
          <MenuSeparator />
          <MenuGroupLabel>{s.title}</MenuGroupLabel>
          <MenuRadioGroup value={at?.flow === s.file ? at.step : null} onValueChange={(key: string) => go({ flow: s.file, step: key })}>
            {s.steps.map((st) => (
              <MenuRadioItem key={st.key} value={st.key} icon={<span className="w-3 text-label-14 tabular-nums">{st.index + 1}</span>}>
                {st.title}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
      ))}
    </MenuPopup>
  );
  const size = SCREENS.find((s) => s.width === screen) ?? SCREENS[0];

  if (!source) return null;
  return (
    <CanvasFrameFullScreen
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`${prototype.title}, full screen`}
      placement={placement}
      onPlacementChange={setPlacement}
      actions={
        <>
          {ways.length > 1 && row.direction ? (
            <>
              <Menu>
                <MenuTrigger
                  render={
                    <Button variant="ghost" size="sm" aria-label={`Direction ${row.direction.mark}, ${row.direction.title}`} iconEnd={<CaretDown />}>
                      <CanvasDirectionMark size="sm">{row.direction.mark}</CanvasDirectionMark>
                    </Button>
                  }
                />
                <MenuPopup side={side}>
                  <MenuRadioGroup value={row.direction.key} onValueChange={(key: string) => switchTo(key)}>
                    {ways.map((r) =>
                      r.direction ? (
                        <MenuRadioItem key={r.direction.key} value={r.direction.key} icon={<CanvasDirectionMark size="sm">{r.direction.mark}</CanvasDirectionMark>}>
                          {r.direction.title}
                        </MenuRadioItem>
                      ) : null,
                    )}
                  </MenuRadioGroup>
                </MenuPopup>
              </Menu>
              <CanvasFrameFullScreenDivider />
            </>
          ) : null}
          {flows.length ? (
            <>
              <Menu>
                <MenuTrigger
                  render={
                    <Button variant="ghost" size="sm" icon={<FlowArrow />} iconEnd={<CaretDown />}>
                      {section?.title ?? "Flows"}
                    </Button>
                  }
                />
                {stepMenu}
              </Menu>
              <IconButton size="sm" icon={<CaretLeft />} label="Previous step" disabled={!prev} onClick={() => prev && go(prev)} />
              <Menu>
                <MenuTrigger
                  render={
                    <Button variant="ghost" size="sm" className="min-w-28">
                      {step && section ? (
                        <>
                          <span className="text-tertiary tabular-nums">
                            {index + 1}/{section.steps.length}
                          </span>
                          {step.title}
                        </>
                      ) : (
                        "From the start"
                      )}
                    </Button>
                  }
                />
                {stepMenu}
              </Menu>
              <IconButton size="sm" icon={<CaretRight />} label="Next step" disabled={!next} onClick={() => next && go(next)} />
              <CanvasFrameFullScreenDivider />
            </>
          ) : null}
          {prototype.frame ? (
            <Menu>
              <MenuTrigger
                render={
                  <Button variant="ghost" size="sm" icon={<ArrowsHorizontal />} iconEnd={<CaretDown />} aria-label={`Width, ${componentWidth}`}>
                    <span className="tabular-nums">{componentWidth}</span>
                  </Button>
                }
              />
              <MenuPopup side={side} align="end" className="w-60">
                <MenuRadioGroup
                  value={componentWidth === prototype.frame.width ? "own" : String(componentWidth)}
                  onValueChange={(key: string) => setComponentWidth(key === "own" ? prototype.frame!.width : Number(key))}
                >
                  <MenuRadioItem value="own" meta={prototype.frame.width}>
                    Its own width
                  </MenuRadioItem>
                  <MenuSeparator />
                  {COMPONENT_WIDTHS.filter((w) => w !== prototype.frame!.width).map((w) => (
                    <MenuRadioItem key={w} value={String(w)} meta={w}>
                      {w}px
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuPopup>
            </Menu>
          ) : (
            <Menu>
              <MenuTrigger
                render={
                  <Button variant="ghost" size="sm" icon={size.icon} iconEnd={<CaretDown />} aria-label={`Screen size, ${size.title}`}>
                    {size.width ?? "Fit"}
                  </Button>
                }
              />
              <MenuPopup side={side} align="end" className="w-60">
                <MenuRadioGroup value={size.key} onValueChange={(key: string) => setScreen(SCREENS.find((s) => s.key === key)?.width)}>
                  {SCREENS.map((s) => (
                    <MenuRadioItem key={s.key} value={s.key} meta={s.width}>
                      {s.title}
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuPopup>
            </Menu>
          )}
          <IconButton size="sm" icon={<Moon />} label="Dark theme" pressed={view.dark} onPressedChange={(dark) => setView(prototype.nodeId, { dark })} />
          <IconButton size="sm" icon={<ArrowCounterClockwise />} label="Restart" onClick={() => go({ flow: shown.flow, step: shown.step })} />
        </>
      }
    >
      <PrototypeFrame
        source={source}
        boot={{ mode: "prototype", flow: shown.flow, ...(shown.step ? { step: shown.step } : {}) }}
        interactive
        resetKey={resets}
        title={`${prototype.title}, the prototype`}
        onMessage={handle}
        width="fill"
        // A component full screen sits in the middle of a window as tall as the screen, at its own
        // width or one people drag its edges to.
        screen={prototype.frame ? componentWidth : screen}
        stage={prototype.frame ?? undefined}
        onScreenChange={prototype.frame ? setComponentWidth : undefined}
        onScreenReset={prototype.frame ? () => setComponentWidth(prototype.frame!.width) : undefined}
        theme={view.dark ? "dark" : "light"}
        className="h-full"
      />
    </CanvasFrameFullScreen>
  );
}

// ---- Nodes ---------------------------------------------------------------------------------

export function TopicNodeView({ data }: NodeProps<TopicNode>) {
  // On a components page's tree the heading sits inside its part's panel, 24px from its edge: zoomed
  // in, it stays there; zoomed out, it rises as the frame labels under it grow, and the panel with it.
  // Elsewhere it rises as the labels grow, and falls as they shrink.
  return (
    <div className={cn("flex h-full", data.path ? "board-part-heading items-start" : "board-above-labels items-end")}>
      <CanvasTopic title={data.title} note={data.note} path={data.path} />
    </div>
  );
}

/**
 * A part's panel on a components page's tree, under its heading and frames. Zoomed out, it grows up
 * with its heading and down with the captions, which keep their size on screen, so they stay inside.
 */
export function GroupNodeView({ data }: NodeProps<GroupNode>) {
  return (
    <div className="relative size-full">
      <Handle type="target" position={Position.Left} id="in" isConnectable={false} style={{ ...hidden, top: data.handle }} />
      <CanvasGroup className="board-part-panel absolute inset-0" />
      <Handle type="source" position={Position.Right} id="out" isConnectable={false} style={{ ...hidden, top: data.handle }} />
    </div>
  );
}

/**
 * A direction's lane: its letter, title and what's different, at the start of its row, and a rail
 * down to the next direction's letter. It zooms with the board, like the frames beside it.
 */
export function DirectionNodeView({ data }: NodeProps<DirectionNode>) {
  const { direction, rail } = data;
  const { mark, railInset } = SIZES;
  return (
    <div className="board-above-labels relative h-full">
      {rail !== null ? (
        <div
          aria-hidden
          className="absolute w-0 border-l border-divider-primary"
          style={{ left: mark / 2 - 0.5, top: mark + railInset, height: rail - mark - railInset * 2 }}
        />
      ) : null}
      <CanvasDirection mark={direction.mark} title={direction.title} note={direction.note} />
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

/** On a components page's tree: from a part's panel to the panel of a part inside it. */
export function BranchEdgeView({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition }: EdgeProps<BranchEdge>) {
  // The same arrow as a Prototype's to its flows: a dot at the source, a head at the target.
  const tx = targetX - 2;
  const [path] = getSmoothStepPath({ sourceX: sourceX + 5, sourceY, sourcePosition, targetX: tx, targetY, targetPosition, borderRadius: 8 });
  return (
    <g className="fill-none stroke-current text-primary">
      <path d={path} strokeWidth={1.25} />
      <path d={`M ${tx - 4} ${targetY - 3} L ${tx} ${targetY} L ${tx - 4} ${targetY + 3}`} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sourceX + 2.5} cy={sourceY} r={2.5} strokeWidth={1.25} style={{ fill: "var(--background-color-primary)" }} />
    </g>
  );
}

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
