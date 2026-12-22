"use client";

// What sits on a canvas's board: topic titles, the Prototype, section labels, a frame per flow step,
// and the connectors from the Prototype to each flow. A components page's spec pages are in
// spec-node.tsx. Nodes get their place and keys from
// board-layout.ts and everything that changes (which frame is awake, where the Prototype has got
// to) from the board's context, so the 3-second refresh never rebuilds them.

import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { Handle, Position, type EdgeProps, type NodeProps } from "@xyflow/react";
import {
  ArrowCounterClockwise,
  ArrowsHorizontal,
  CaretDown,
  CaretLeft,
  CaretRight,
  CornersOut,
  DeviceMobile,
  DeviceTablet,
  FlowArrow,
  Laptop,
  Monitor,
  MonitorPlay,
  Moon,
  Play,
  Stop,
} from "@phosphor-icons/react";
import {
  Button,
  cn,
  CanvasConnector,
  CanvasDirection,
  CanvasDirectionMark,
  CanvasTopic,
  CanvasFrame,
  CanvasFrameCaption,
  CanvasFrameFullScreen,
  CanvasFrameFullScreenDivider,
  CanvasFrameLabel,
  CanvasFrameScreen,
  IconButton,
  Spinner,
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
import type { ControlValues } from "@/components/frames/frame-document";
import { usePageTheme } from "@/components/frames/page-theme";
import { DEFAULT_WIDTH, PrototypeFrame, WIDTHS, type FrameMessage, type FrameSource, type FrameWidth } from "@/components/frames/prototype-frame";
import { rowOf } from "@/lib/board-model";
import { FRAME, HANDLE_TOP, SIZES, type ConnectorEdge, type DirectionNode, type TopicModel, type PrototypeModel, type PrototypeNode, type SectionNode, type StepNode, type TopicNode, type WaitingNode } from "./board-layout";
import { FrameCommentTool } from "./comments";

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
  /** The design system it renders on, like slash-app. */
  system: string;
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
  /** The state each spec page's list shows, by the list (statesId); its first when it isn't here. */
  states: Record<string, FrameKey>;
  showState: (list: string, key: FrameKey) => void;
  /** What people set in each component's playground, by its Prototype's node id. Full screen has them too. */
  settings: Record<string, ControlValues>;
  setSettings: (nodeId: string, values: ControlValues) => void;
  zoomTo: (nodeIds: string[]) => void;
  onMessage: (frame: FrameKey, message: FrameMessage) => void;
  onStep: (prototype: FrameKey, flow: string, step: string | null) => void;
  stepTitle: (flow: string, step: string) => string;
  queue: BootQueue;
};

export const BoardContext = createContext<BoardState | null>(null);

export function useBoard() {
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
  /** Over the screen and not clipped to it: the comment tool's layer. */
  overlay: ReactNode;
  /** A component's window: the screen takes its shape. */
  size?: { width: number; height: number } | null;
  /** On a spec page's stage: no ground or ring of its own until it's awake. */
  clear?: boolean;
  children: ReactNode;
};

/**
 * Where a frame's page goes, as the frame's screen: it mounts when it comes near the screen and its
 * turn comes, and unmounts after a while far away, so a big canvas doesn't keep every app it has
 * shown running. An awake frame stays.
 */
export function FrameSlot({ id, awake, selected, first, onWake, overlay, size, clear = false, children }: FrameSlotProps) {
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
      loading={!mounted && !clear}
      aria-busy={!mounted || undefined}
      style={clear && !awake ? { boxShadow: "none" } : undefined}
      onClick={mounted ? undefined : onWake}
      overlay={overlay}
      // Awake, it takes the pointer and the wheel: the board doesn't pan or zoom under it. While the
      // board pans, with the hand tool or Space, a drag goes through it to the board.
      className={cn("board-frame-ring", clear && "bg-transparent", awake && (panning ? "[&_iframe]:pointer-events-none" : "nodrag nopan nowheel"))}
    >
      {mounted ? children : clear ? <Spinner aria-hidden className="absolute inset-0 m-auto text-tertiary" /> : null}
    </CanvasFrameScreen>
  );
}

const hidden = { opacity: 0 } as const;

/** What each width stands for, beside it in the menu. */
const WIDTH_NAMES: Record<FrameWidth, string> = { 1280: "Laptop", 1440: "Desktop", 1920: "Wide screen" };

/** A frame's width and theme on the board, in its chip: a menu of widths and a dark theme toggle. */
function ViewControls({ id }: { id: string }) {
  const { views, setView } = useBoard();
  const view = views[id] ?? DEFAULT_VIEW;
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

/** Kept clear for full screen's toolbar, on the edge it's on. */
const TOOLBAR = 64;

/** Kept clear on each side of a component in its frame, as the guide has it: a 400px one is 480 wide. */
const SLOT_ROOM = 40;

/**
 * How wide a playground's slot is: its `width` setting, when the component has one, or its frame's
 * width less the room around it. Dragging the slot sets the same setting, so they never disagree.
 */
export function slotWidthOf(frame: { width: number; fill?: boolean }, values?: ControlValues) {
  const set = Number(values?.width);
  return set > 0 ? set : frame.fill ? frame.width : frame.width - SLOT_ROOM * 2;
}

/** The dots a component stands on full screen, in the component's own theme, whatever the page's is. */
const dotsIn = (dark: boolean) => {
  const gray = dark ? "--palette-gray-dark" : "--palette-gray";
  return {
    backgroundColor: `var(${gray}-1)`,
    backgroundImage: `radial-gradient(var(${gray}-7) 1px, transparent 1px)`,
    backgroundSize: "16px 16px",
  };
};

export type PrototypePlayerProps = {
  topic: TopicModel;
  prototype: PrototypeModel;
  from?: { flow: string; step: string };
  /** A component's playground: the settings of the one that's shown, in a panel beside it. They build every state, so there are no flows to step through. */
  settings?: (prototype: PrototypeModel) => ReactNode;
  /** What those settings start as. */
  defaults?: ControlValues;
  /** Restart, on top of starting the one that's shown over, like putting its settings back. */
  onRestart?: (prototype: PrototypeModel) => void;
  onClose: () => void;
};

/**
 * A topic's Prototype full screen: a frame of its own, over everything, from its start or a step,
 * filling the window as it runs in a browser. Its theme is the Prototype's on the canvas too. A
 * floating toolbar, which people move to the top or bottom, has the
 * direction, when the topic has several; the flow and step, to jump to any step or step through;
 * the screen size; the theme; Restart; and Exit. Switching direction keeps the step when the other
 * direction has one with the same key. A component stands on dots, in a slot people drag to any
 * width; it fills the slot.
 */
export function PrototypePlayer({ topic, prototype: first, from, settings: settingsOf, defaults, onRestart, onClose }: PrototypePlayerProps) {
  const { source, views, setView, settings, setSettings, onMessage } = useBoard();
  const pageDark = usePageTheme() === "dark";
  const [shown, setShown] = useState<{ prototype: PrototypeModel; flow: string; step?: string }>({ prototype: first, flow: from?.flow ?? first.flow, step: from?.step });
  const prototype = shown.prototype;
  const panel = settingsOf?.(prototype);
  // A component starts in the page's theme, as on its spec page.
  const view = views[prototype.nodeId] ?? { ...DEFAULT_VIEW, dark: Boolean(prototype.frame) && pageDark };
  const [resets, setResets] = useState(0);
  const [at, setAt] = useState<{ flow: string; step: string } | null>(from ?? null);
  const [screen, setScreen] = useState<number | undefined>(undefined);
  // A component's width: its own until people pick or drag another. With a width setting, that's
  // where it's kept, so the panel and the spec page follow; without, by its Prototype.
  const values = defaults || settings[prototype.nodeId] ? { ...defaults, ...settings[prototype.nodeId] } : undefined;
  const [widths, setWidths] = useState<Record<string, number>>({});
  const widthIsSetting = Number(defaults?.width) > 0;
  const ownWidth = prototype.frame ? slotWidthOf(prototype.frame, defaults) : 0;
  const componentWidth = prototype.frame ? (widthIsSetting ? slotWidthOf(prototype.frame, values) : (widths[prototype.nodeId] ?? ownWidth)) : 0;
  const setComponentWidth = (width: number) => {
    if (widthIsSetting) setSettings(prototype.nodeId, { ...values, width: String(width) });
    else setWidths((all) => ({ ...all, [prototype.nodeId]: width }));
  };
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
  const flows = panel ? [] : row.sections.filter((s) => s.steps.length);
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
      panel={panel}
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
                  value={componentWidth === ownWidth ? "own" : String(componentWidth)}
                  onValueChange={(key: string) => setComponentWidth(key === "own" ? ownWidth : Number(key))}
                >
                  <MenuRadioItem value="own" meta={ownWidth}>
                    Its own width
                  </MenuRadioItem>
                  <MenuSeparator />
                  {COMPONENT_WIDTHS.filter((w) => w !== ownWidth).map((w) => (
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
          <IconButton size="sm" icon={<ArrowCounterClockwise />} label={panel ? "Reset" : "Restart"}
            onClick={() => {
              onRestart?.(prototype);
              if (panel) setWidths({});
              go({ flow: shown.flow, step: shown.step });
            }}
          />
        </>
      }
    >
      {/* A component ends clear of the toolbar, which would cover its edge, like a chat's composer. Its
          frame still runs behind the toolbar, so its shadow isn't cut off; a whole page's window ends there. */}
      <div
        className={cn("size-full", !prototype.frame && "bg-secondary", prototype.frame?.fill && (placement === "bottom" ? "pb-16" : "pt-16"))}
        style={prototype.frame ? dotsIn(view.dark) : undefined}
      >
        <PrototypeFrame
          source={source}
          boot={{ mode: "prototype", flow: shown.flow, ...(shown.step ? { step: shown.step } : {}) }}
          // What was set in a component's playground on the board comes along.
          controls={values}
          interactive
          resetKey={resets}
          title={`${prototype.title}, the prototype`}
          onMessage={handle}
          width="fill"
          // A component fills a slot on the dots, at its own width or one people drag it to. One that
          // is a whole page has a window of that width instead, as a page's own breakpoints need.
          slot={prototype.frame && !prototype.frame.fill ? componentWidth : undefined}
          slotClear={{ [placement]: TOOLBAR }}
          screen={prototype.frame ? (prototype.frame.fill ? componentWidth : undefined) : screen}
          stage={prototype.frame ?? undefined}
          clear={Boolean(prototype.frame && !prototype.frame.fill)}
          onScreenChange={prototype.frame ? setComponentWidth : undefined}
          onScreenReset={prototype.frame ? () => setComponentWidth(ownWidth) : undefined}
          theme={view.dark ? "dark" : "light"}
          className={cn("h-full", prototype.frame && "bg-transparent")}
        />
      </div>
    </CanvasFrameFullScreen>
  );
}

// ---- Nodes ---------------------------------------------------------------------------------

export function TopicNodeView({ data }: NodeProps<TopicNode>) {
  return (
    <div className="board-above-labels flex h-full items-end">
      <CanvasTopic title={data.title} note={data.note} />
    </div>
  );
}

/**
 * A direction's lane: its letter, title and what's different, at the start of its row, and a rail
 * down to the next direction's letter. It zooms with the board, like the frames beside it.
 */
export function DirectionNodeView({ data }: NodeProps<DirectionNode>) {
  const { direction, rail } = data;
  return (
    <div className="board-above-labels relative h-full">
      <CanvasDirection mark={direction.mark} title={direction.title} note={direction.note} rail={rail ?? undefined} />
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

  // Its width and theme while it plays. Asleep, it's back at 1440 and light, like the step frames
  // beside it and the comments pinned to it; the choice waits for the next play.
  const view = board.views[id] ?? DEFAULT_VIEW;

  return (
    // React Flow lets pointers through nodes that can't be selected or dragged; frames take them back.
    <CanvasFrame className="pointer-events-auto" style={{ width: FRAME.width }}>
      <Handle type="source" position={Position.Right} id="out" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.prototype }} />
      <CanvasFrameLabel
        icon={<MonitorPlay />}
        title={prototype.title}
        // Playing, a row as wide as the frame with its buttons; asleep, a tag no wider than it.
        className={cn("board-label-above", playing ? "board-label-span" : "board-label-fit")}
        actions={
          playing ? (
            <span className="board-actions nodrag nopan contents">
              <ViewControls id={id} />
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
        overlay={<FrameCommentTool frameKey={prototype.frameKey} takesPins={!playing} />}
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
            theme={playing && view.dark ? "dark" : "light"}
            cover={
              // A click on the cover around the buttons plays it on the canvas, as it always has.
              <PlayButtons label="Play" onFullScreen={() => board.present(prototype)} onCanvas={() => board.play(prototype)} className="items-stretch" />
            }
          />
        ) : null}
      </FrameSlot>
      {playing ? (
        <CanvasFrameCaption live meta={here ? board.stepTitle(here.flow, here.step) : null} className="board-label-below board-label-span h-4 [--label-size:1.1]">
          Playing
        </CanvasFrameCaption>
      ) : (
        <CanvasFrameCaption meta={`Live build · ${board.versionLabel}`} className="board-label-below board-label-span h-4" />
      )}
    </CanvasFrame>
  );
}

export function SectionNodeView({ data }: NodeProps<SectionNode>) {
  const { section } = data;
  const count = section.flow ? `${section.flow.steps.length} ${section.flow.steps.length === 1 ? "step" : "steps"}` : section.file;
  return (
    <div className="board-label-above flex items-center gap-2 whitespace-nowrap">
      <CanvasFrameLabel icon={<FlowArrow />} title={section.title} meta={count} />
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
    <CanvasFrame className="group pointer-events-auto relative" style={{ width: FRAME.width, gap: SIZES.captionGap, ["--label-gap" as string]: `${SIZES.captionGap}px` }}>
      {step.index > 0 ? (
        <span aria-hidden className="absolute top-0 flex items-center justify-center text-disabled" style={{ left: -SIZES.stepGap, width: SIZES.stepGap, height: FRAME.height }}>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className="stroke-current">
            <path d="M0 4H10.5M7.5 1L10.5 4L7.5 7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : null}
      <Handle type="target" position={Position.Left} id="in" isConnectable={false} style={{ ...hidden, top: HANDLE_TOP.step }} />
      <FrameSlot id={id} awake={awake} selected={selected} onWake={() => board.wake(id)} overlay={<FrameCommentTool frameKey={step.frameKey} takesPins />}>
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
            theme={awake && view.dark ? "dark" : "light"}
            cover={
              prototype ? (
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
              <ViewControls id={id} />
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

/** From the Prototype to a flow section: strong for the flow the Prototype plays. */
export function ConnectorEdgeView({ sourceX, sourceY, targetX, targetY, data }: EdgeProps<ConnectorEdge>) {
  const board = useBoard();
  const start = data ? board.starts[data.prototype] : undefined;
  const strong = data ? (start?.flow ?? data.home) === data.flow : false;
  return <CanvasConnector from={{ x: sourceX, y: sourceY }} to={{ x: targetX, y: targetY }} tone={strong ? "strong" : "muted"} />;
}
