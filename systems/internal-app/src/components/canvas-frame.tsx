"use client";

// Canvas frame: one page of a prototype on a canvas's board, drawn small, with a label above it
// and a caption under it. Asleep it's a still picture, and a click on it is the board's; awake it
// runs and takes the pointer and the keys, with a blue ring. The board wakes one frame at a time.
//
//   CanvasFrame            the column: label, screen, caption, 8px apart. The board sets its width.
//   CanvasFrameLabel       a small tag: what kind of section, its title, a quiet count. Also on its
//                          own, as a flow section's label above its row of frames. With `actions`,
//                          it spans the frame: the tag on the left, the buttons in a chip of their
//                          own on the right.
//   CanvasFrameScreen      the page, 8 by 5: asleep, awake, selected or loading. The page goes in
//                          its children, clipped to its corners; comment pins go in `overlay`,
//                          which isn't. With `size`, one component on its own, at its window's
//                          shape.
//   CanvasFrameCaption     under the screen: the step's number and title, or "Playing" and where
//                          the prototype has got to, with small buttons at the end, in a chip like
//                          the label's.
//   CanvasTopic            a topic's heading, above its frames: its title, and its note under it.
//                          On a components page's tree, a path: the parts it sits in, then its name.
//   CanvasGroup            one part of a component on that tree, a quiet panel with all of it inside.
//   CanvasDirection        at the start of a direction's row: its letter, its title, and a note on
//                          what's different. Directions are ways of solving the same thing, side
//                          by side; flows are different journeys.
//                          With `rail`, a line down to the next letter, joining a component's variants.
//   CanvasDirectionMark    the letter alone, on a quiet square: 20px, or 16px as a list row's icon.
//   CanvasConnector        a line from one thing on the board to the next: a dot, a rounded step and
//                          a head. From a Prototype to its flows, and from a part to its own parts.
//   CanvasFrameFullScreen  the page over everything, filling the window at its real size, as in a
//                          browser of its own; its buttons and Exit float in a small pill at the
//                          bottom.
//
//   <CanvasFrame className="w-64">
//     <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" actions={<IconButton size="xs" … />} />
//     <CanvasFrameScreen awake={playing} overlay={pins}>{page}</CanvasFrameScreen>
//     <CanvasFrameCaption live meta="Add a photo">Playing</CanvasFrameCaption>
//   </CanvasFrame>
//
//   <CanvasFrameLabel icon={<FlowArrow />} title="Submit a receipt" meta="4 steps" />
//
//   <CanvasFrameFullScreen open={open} onOpenChange={setOpen} title="Prototype, Submit a receipt" actions={…}>
//     {page}
//   </CanvasFrameFullScreen>

import { Dialog as Base } from "@base-ui/react/dialog";
import { ArrowLineDown, ArrowLineUp, Play } from "@phosphor-icons/react";
import { Fragment, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Kbd } from "./kbd";
import { Skeleton } from "./skeleton";

export const canvasFrameStyles = tv({
  slots: {
    base: "flex min-w-0 flex-col gap-2",
    // A tag that sits on the board, so it has the board's material, not a badge's fill.
    label: "flex h-6 max-w-full min-w-0 items-center gap-1.5 self-start rounded-sm bg-primary px-2 material-small",
    labelIcon: "flex shrink-0 text-secondary [&>svg]:size-icon-sm",
    labelTitle: "truncate text-label-12-medium text-primary",
    labelMeta: "shrink-0 text-label-12 text-tertiary",
    // With actions: a row as wide as the frame, the tag on the left and the buttons' chip on the right.
    labelRow: "flex h-6 min-w-0 items-center justify-between gap-2",
    // The buttons are as tall as the chip, so their fill meets its edges.
    labelActions: "flex h-6 shrink-0 items-center rounded-sm bg-primary material-small",
    // A direction: one way of solving the same thing, a row of its own. Its letter, then what it is
    // and what's different about it.
    direction: "relative flex min-w-0 items-start gap-2",
    // A rail from under a letter down to the next letter, joining one component's variants.
    rail: "pointer-events-none absolute top-6 left-[9.5px] w-0 border-l border-divider-primary",
    // A line between two things on the board: a dot where it leaves, a head where it arrives.
    connector: "fill-none stroke-current",
    connectorDot: "fill-(--background-color-primary)",
    directionText: "flex min-w-0 flex-col gap-0.5 pt-px",
    directionTitle: "truncate text-label-13-medium text-primary",
    directionNote: "text-label-12 text-tertiary",
    // A topic: its title, and what it's about under it, two lines at most.
    topic: "flex max-w-160 min-w-0 flex-col gap-1",
    topicTitle: "truncate text-heading-16-semibold text-primary",
    topicNote: "line-clamp-2 text-label-14 text-tertiary",
    // On a components page's tree: the heading is a path, the parts it sits in then its own name.
    topicPath: "flex min-w-0 items-center gap-2 text-label-14-medium",
    topicCrumb: "shrink-0 text-tertiary",
    topicSlash: "shrink-0 text-label-14 text-disabled",
    topicPathTitle: "truncate text-primary",
    topicTree: "gap-2",
    // A custom component's base: the system component it changes, in a quiet chip after the title.
    topicRow: "flex min-w-0 items-center gap-2",
    topicBase: "flex h-5 shrink-0 items-center gap-1 rounded-sm bg-muted px-1.5 text-label-12-medium text-primary",
    topicBaseLabel: "text-label-12 text-secondary",
    // A part of a component, with everything about it inside: a quiet panel on the board.
    group: "rounded-lg bg-tertiary p-6 shadow-[0_0_0_1px_var(--background-color-muted)]",
    mark: "flex shrink-0 items-center justify-center rounded-sm bg-muted text-primary select-none",
    screen: "relative aspect-8/5 w-full rounded-sm bg-primary transition",
    // The page, clipped to the screen's corners; the overlay sits over it, unclipped, so a comment's
    // popup can open past the edge.
    page: "absolute inset-0 overflow-hidden rounded-sm",
    overlay: "pointer-events-none absolute inset-0",
    caption: "flex min-w-0 items-center gap-1.5",
    // As wide as a two-digit number, so titles line up down a row of frames.
    index: "flex w-2.5 shrink-0 items-center justify-center text-label-12-medium text-tertiary tabular-nums",
    dot: "size-1.5 shrink-0 rounded-full bg-success-solid",
    title: "min-w-0 truncate text-label-12 text-secondary",
    meta: "min-w-0 flex-1 truncate text-label-12 text-tertiary",
    // The same chip as the label's. Taller than a step's caption, it reaches into the space below.
    actions: "ml-auto flex h-6 shrink-0 items-center rounded-sm bg-primary material-small",
    // Full screen: the page fills the window, and the buttons float over it in a small pill.
    fullScreen:
      "fixed inset-0 z-50 flex flex-col bg-primary outline-none transition-opacity sm:flex-row duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
    // The page and the pill over it, beside the panel when there is one. On a phone there's no room
    // beside it, so the panel goes under the page.
    fullScreenPage: "relative min-h-0 min-w-0 flex-1",
    stage: "absolute inset-0",
    panel: "h-2/5 w-full shrink-0 overflow-y-auto border-t border-divider-secondary sm:h-auto sm:w-panel sm:border-t-0 sm:border-l",
    pill: "absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-md bg-primary p-1 material-popover",
    pillDivider: "mx-0.5 h-5 shrink-0 border-l border-divider-secondary",
    // A grip on a window's edge that drags its width: a 12px target, the grip 6 by 40 in its middle.
    resize: "group flex h-16 w-3 cursor-ew-resize touch-none items-center justify-center rounded-sm outline-none",
    resizeGrip:
      "h-10 w-1.5 rounded-full border border-primary bg-primary material-small transition-colors group-hover:bg-muted group-data-dragging:bg-muted",
    // Over everything while it's dragged, so a frame under the pointer can't take it.
    resizeCover: "fixed inset-0 z-10 cursor-ew-resize",
  },
  variants: {
    // Awake and selected share the ring: it's the frame people are looking at.
    state: {
      asleep: { screen: "material-small" },
      selected: { screen: "material-medium material-info" },
      awake: { screen: "material-medium material-info" },
    },
    // The step the prototype is on, or the prototype playing: its title stands out.
    strong: {
      true: { title: "text-label-12-medium text-primary" },
    },
    // A connector: strong for the line people follow, muted for the others.
    tone: {
      strong: { connector: "text-primary" },
      muted: { connector: "text-disabled" },
    },
    // A direction's letter: 20px beside its title on the board, 16px as an icon in a list.
    markSize: {
      md: { mark: "size-5 text-label-12-semibold" },
      sm: { mark: "size-4 text-label-10-semibold" },
    },
    // Where the full-screen pill sits: at the bottom, or moved to the top.
    placement: {
      bottom: { pill: "bottom-4" },
      top: { pill: "top-4" },
    },
  },
  defaultVariants: { state: "asleep" },
});

const s = canvasFrameStyles();

// ---- CanvasFrame ----------------------------------------------------------------------

export type CanvasFrameProps = ComponentProps<"div">;

/** The column: a CanvasFrameLabel, a CanvasFrameScreen and a CanvasFrameCaption, 8px apart. Set its width with className or style. */
export function CanvasFrame({ className, ...props }: CanvasFrameProps) {
  return <div className={s.base({ className })} {...props} />;
}

// ---- Label ----------------------------------------------------------------------------

export type CanvasFrameLabelProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** What kind of section, like a monitor for the prototype or an arrow for a flow. Pass it unsized: it's 12px. */
  icon?: ReactNode;
  /** The section's title. Truncates. */
  title: ReactNode;
  /** A quiet count after the title, like "4 steps". */
  meta?: ReactNode;
  /**
   * Buttons for the frame, like Restart and Stop: IconButtons and Buttons at size xs, in a chip of
   * their own at the right end. The label then spans the frame.
   */
  actions?: ReactNode;
};

/** A small tag above a frame, or on its own above a flow's row of frames. */
export function CanvasFrameLabel({ icon, title, meta, actions, className, ...props }: CanvasFrameLabelProps) {
  const tag = (
    <>
      {icon ? (
        <span className={s.labelIcon()} aria-hidden>
          {icon}
        </span>
      ) : null}
      <span className={s.labelTitle()}>{title}</span>
      {meta ? <span className={s.labelMeta()}>{meta}</span> : null}
    </>
  );
  if (!actions) {
    return (
      <div className={s.label({ className })} {...props}>
        {tag}
      </div>
    );
  }
  return (
    <div className={s.labelRow({ className })} {...props}>
      <div className={s.label()}>{tag}</div>
      <div className={s.labelActions()}>{actions}</div>
    </div>
  );
}

// ---- Direction ------------------------------------------------------------------------

export type CanvasDirectionMarkProps = Omit<ComponentProps<"span">, "children"> & {
  /** The direction's letter, like "A". */
  children: string;
  /** md, 20px, beside a direction's title on the board; sm, 16px, as a row's icon, like a Layer's. */
  size?: "sm" | "md";
};

/** A direction's letter on a quiet square, bold and primary. */
export function CanvasDirectionMark({ children, size = "md", className, ...props }: CanvasDirectionMarkProps) {
  return (
    <span className={canvasFrameStyles({ markSize: size }).mark({ className })} {...props}>
      {children}
    </span>
  );
}

export type CanvasDirectionProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** Its letter, like "A": directions go A, B, C in order. */
  mark: string;
  /** What it is, like "Bottom left". Truncates. */
  title: ReactNode;
  /** What's different about it, in a sentence or two. Wraps. */
  note?: ReactNode;
  /**
   * A rail down to the next letter: how far below this letter's top the next one's top is, in px.
   * It joins the variants of one component, A to B to C. Leave it out on the last.
   */
  rail?: number;
};

/** The space between a rail's ends and the letters it joins. */
const RAIL_INSET = 4;
/** A letter's height beside a direction's title: md, 20px. */
const MARK = 20;

/**
 * One direction of a topic, at the start of its row: another way of solving the same thing, beside
 * the others. Its letter, its title, and a note on what's different. With `rail`, a line down to the
 * next letter.
 */
export function CanvasDirection({ mark, title, note, rail, className, ...props }: CanvasDirectionProps) {
  const length = rail === undefined ? 0 : rail - MARK - RAIL_INSET * 2;
  return (
    <div className={s.direction({ className })} {...props}>
      {length > 0 ? <span aria-hidden className={s.rail()} style={{ height: length }} /> : null}
      <CanvasDirectionMark aria-hidden>{mark}</CanvasDirectionMark>
      <div className={s.directionText()}>
        <span className={s.directionTitle()}>{title}</span>
        {note ? <span className={s.directionNote()}>{note}</span> : null}
      </div>
    </div>
  );
}

// ---- Topic ----------------------------------------------------------------------------

export type CanvasTopicProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** What the topic is, sentence case: Approvals, or a component's name. */
  title: ReactNode;
  /** What it's about, in a sentence or two. Two lines at most. */
  note?: ReactNode;
  /**
   * On a components page's tree: the parts this one sits in, outermost first, like Chat then
   * Conversation. With it the heading is a path, "Chat / Conversation / Chat bubble". Pass an
   * empty list for the whole component at the tree's root.
   */
  path?: ReactNode[];
  /**
   * On a components page: the system component this custom one restyles or rebuilds, like Button.
   * A quiet chip after the title, "Based on Button". Pass the name, or a link to its page.
   */
  base?: ReactNode;
};

/**
 * A topic's heading on the board, above its frames: its title, and its note under it. With `path`,
 * a part of a component: where it sits, then its name, and its note under it. With `base`, the
 * system component it's based on, in a chip after the title.
 */
export function CanvasTopic({ title, note, path, base, className, ...props }: CanvasTopicProps) {
  const chip = base ? (
    <span className={s.topicBase()}>
      <span className={s.topicBaseLabel()}>Based on</span>
      {base}
    </span>
  ) : null;
  return (
    <div className={s.topic({ className: cn(path && s.topicTree(), className) })} {...props}>
      {path ? (
        <div className={s.topicRow()}>
          <h2 className={s.topicPath()}>
            {path.map((crumb, i) => (
              <Fragment key={i}>
                <span className={s.topicCrumb()}>{crumb}</span>
                <span className={s.topicSlash()} aria-hidden>
                  /
                </span>
              </Fragment>
            ))}
            <span className={s.topicPathTitle()}>{title}</span>
          </h2>
          {chip}
        </div>
      ) : chip ? (
        <div className={s.topicRow()}>
          <h2 className={s.topicTitle()}>{title}</h2>
          {chip}
        </div>
      ) : (
        <h2 className={s.topicTitle()}>{title}</h2>
      )}
      {note ? <p className={s.topicNote()}>{note}</p> : null}
    </div>
  );
}

export type CanvasGroupProps = ComponentProps<"div">;

/**
 * One part of a component on a components page's tree, with everything about it inside: its
 * heading, playground and states. A quiet panel the board sizes; the tree's lines join the panels.
 */
export function CanvasGroup({ className, ...props }: CanvasGroupProps) {
  return <div className={s.group({ className })} {...props} />;
}

// ---- Connector ------------------------------------------------------------------------

export type CanvasConnectorPoint = { x: number; y: number };

export type CanvasConnectorProps = Omit<ComponentProps<"g">, "from" | "to"> & {
  /** Where it leaves, on the right edge of the thing it starts from. */
  from: CanvasConnectorPoint;
  /** Where it arrives, on the left edge of the thing it points to. */
  to: CanvasConnectorPoint;
  /** strong for the line people follow, like the flow a Prototype plays; muted for the others. */
  tone?: "strong" | "muted";
};

/** How round a connector's corners are. */
const CORNER = 8;

/**
 * A line from one thing on the board to another, left to right: right from `from`, a rounded step
 * up or down halfway, then right to `to`. A dot where it leaves, a head where it arrives. Draw it in
 * an `<svg>`, like a React Flow edge.
 */
export function CanvasConnector({ from, to, tone = "strong", className, ...props }: CanvasConnectorProps) {
  const styles = canvasFrameStyles({ tone });
  // The line starts past the dot and stops at the head's tip.
  const x1 = from.x + 5;
  const x2 = to.x - 2;
  const mid = (x1 + x2) / 2;
  const dy = to.y - from.y;
  const r = Math.min(CORNER, Math.abs(dy) / 2, Math.abs(mid - x1));
  const sign = Math.sign(dy);
  const d =
    r === 0
      ? `M ${x1} ${from.y} L ${x2} ${to.y}`
      : [
          `M ${x1} ${from.y}`,
          `L ${mid - r} ${from.y}`,
          `Q ${mid} ${from.y} ${mid} ${from.y + sign * r}`,
          `L ${mid} ${to.y - sign * r}`,
          `Q ${mid} ${to.y} ${mid + r} ${to.y}`,
          `L ${x2} ${to.y}`,
        ].join(" ");
  return (
    <g className={styles.connector({ className })} {...props}>
      <path d={d} strokeWidth={1.25} />
      <path d={`M ${x2 - 4} ${to.y - 3} L ${x2} ${to.y} L ${x2 - 4} ${to.y + 3}`} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={from.x + 2.5} cy={from.y} r={2.5} strokeWidth={1.25} className={styles.connectorDot()} />
    </g>
  );
}

// ---- Screen ---------------------------------------------------------------------------

export type CanvasFrameScreenProps = ComponentProps<"div"> & {
  /** Running: it takes the pointer and the keys. A blue ring, like selected. One frame on a board at a time. */
  awake?: boolean;
  /** Picked with the select tool. The same blue ring. */
  selected?: boolean;
  /** The page isn't there yet: a pulsing placeholder in its place, and aria-busy. */
  loading?: boolean;
  /** Over the page, and not clipped to it: comment pins and their popups, or a layer that takes clicks. */
  overlay?: ReactNode;
  /**
   * A component's window, in px, for a frame that shows one component on its own: the screen takes
   * its shape instead of 8 by 5. Leave it out for a page of the app.
   */
  size?: { width: number; height: number };
};

/** The page, drawn small at 8 by 5, or a component at its own shape. A click on it while it's asleep is the board's to handle. */
export function CanvasFrameScreen({ awake = false, selected = false, loading = false, overlay, size, className, style, children, ...props }: CanvasFrameScreenProps) {
  const state = awake ? "awake" : selected ? "selected" : "asleep";
  return (
    <div
      data-state={state}
      data-kind={size ? "component" : "page"}
      aria-busy={loading || undefined}
      className={canvasFrameStyles({ state }).screen({ className })}
      style={size ? { aspectRatio: `${size.width} / ${size.height}`, ...style } : style}
      {...props}
    >
      <div className={s.page()}>{loading ? <Skeleton className="size-full" /> : children}</div>
      {overlay ? <div className={s.overlay()}>{overlay}</div> : null}
    </div>
  );
}

// ---- Caption --------------------------------------------------------------------------

export type CanvasFrameCaptionProps = Omit<ComponentProps<"div">, "children"> & {
  /** The title: a step's name, or "Playing". Truncates. */
  children?: ReactNode;
  /** The step's place in its flow, from 1. */
  index?: number;
  /** The step the prototype is on now: a play mark in place of its number, and a stronger title. */
  current?: boolean;
  /** What the play mark says to a screen reader. */
  currentLabel?: string;
  /** The prototype is playing: a green dot before a stronger title. */
  live?: boolean;
  /** Quiet words after the title that take the rest of the row, like the step it's on, or "Live build · v2". */
  meta?: ReactNode;
  /** Small buttons at the end, like Restart or Stop: IconButtons, size xs. */
  actions?: ReactNode;
};

/** The row under a frame's screen. */
export function CanvasFrameCaption({ children, index, current = false, currentLabel = "The prototype is on this step", live = false, meta, actions, className, ...props }: CanvasFrameCaptionProps) {
  const t = canvasFrameStyles({ strong: current || live });
  return (
    <div className={s.caption({ className })} {...props}>
      {live ? <span className={s.dot()} aria-hidden /> : null}
      {index !== undefined ? (
        <span className={s.index()}>{current ? <Play weight="fill" className="size-2 text-primary" role="img" aria-label={currentLabel} /> : index}</span>
      ) : null}
      {children ? <span className={t.title({ className: meta ? "shrink-0" : "flex-1" })}>{children}</span> : null}
      {meta ? <span className={s.meta()}>{meta}</span> : null}
      {actions ? <span className={s.actions()}>{actions}</span> : null}
    </div>
  );
}

// ---- Full screen ----------------------------------------------------------------------

export type CanvasFrameFullScreenProps = {
  open: boolean;
  /** Called with false on Exit, and on Escape while the focus isn't in the page. */
  onOpenChange: (open: boolean) => void;
  /** What's playing, like "Prototype, Submit a receipt". The view's accessible name; it isn't shown. */
  title: string;
  /**
   * The pill's controls before Exit, in groups split by CanvasFrameFullScreenDivider: ghost Buttons
   * and IconButtons at size sm, and menus that open away from the edge the pill is on.
   */
  actions?: ReactNode;
  /** What Exit says to a screen reader. */
  exitLabel?: string;
  /** Where the pill sits: at the bottom, or the top, so it doesn't cover what the page shows there. */
  placement?: CanvasFrameFullScreenPlacement;
  /** With it, the pill starts with an arrow that moves it to the other edge, gliding there. */
  onPlacementChange?: (placement: CanvasFrameFullScreenPlacement) => void;
  /** Beside the page, on the right, like a component's settings: a column of its own that scrolls. The page and the pill take the rest. */
  panel?: ReactNode;
  /** The page. It fills the window at its real size, as it would in a browser of its own. */
  children: ReactNode;
  className?: string;
};

export type CanvasFrameFullScreenPlacement = "top" | "bottom";

export type CanvasFrameResizeHandleProps = {
  /** The edge it's on: start pulls left to widen, end pulls right. */
  side: "start" | "end";
  /** What it sizes, for a screen reader, like "Width". */
  label: string;
  /** The width now, in px. */
  value: number;
  min: number;
  max: number;
  /** The window's px per screen px of pointer move: its scale, halved when both edges move. */
  scale?: number;
  onChange: (value: number) => void;
  /** A double-click: back to its own width. */
  onReset?: () => void;
  className?: string;
  style?: CSSProperties;
};

/**
 * A grip on a frame's edge that drags the window's width, for a component seen at any width. It's a
 * separator people can focus: arrows step it by 10px, Shift by 50, Home and End go to the limits.
 */
export function CanvasFrameResizeHandle({ side, label, value, min, max, scale = 1, onChange, onReset, className, style }: CanvasFrameResizeHandleProps) {
  const [dragging, setDragging] = useState(false);
  const clamp = (n: number) => Math.round(Math.min(max, Math.max(min, n)));
  const out = side === "end" ? 1 : -1;
  return (
    <>
      {dragging ? <div aria-hidden className={s.resizeCover()} /> : null}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={0}
        className={s.resize({ className })}
        style={style}
        data-dragging={dragging ? "" : undefined}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          const start = event.clientX;
          const from = value;
          setDragging(true);
          const move = (e: PointerEvent) => onChange(clamp(from + (out * (e.clientX - start)) / scale));
          const end = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", end);
            window.removeEventListener("pointercancel", end);
            window.removeEventListener("blur", end);
            setDragging(false);
          };
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", end);
          window.addEventListener("pointercancel", end);
          window.addEventListener("blur", end);
        }}
        onDoubleClick={onReset}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 50 : 10;
          const next =
            event.key === "ArrowRight" ? value + out * step : event.key === "ArrowLeft" ? value - out * step : event.key === "Home" ? min : event.key === "End" ? max : null;
          if (next === null) return;
          event.preventDefault();
          onChange(clamp(next));
        }}
      >
        <span aria-hidden className={s.resizeGrip()} />
      </div>
    </>
  );
}

/** A line between groups of the full-screen pill's controls. */
export function CanvasFrameFullScreenDivider({ className }: { className?: string }) {
  return <span aria-hidden className={s.pillDivider({ className })} />;
}

/**
 * A frame's page over everything, filling the window, so it's seen as it runs in a browser, with
 * nothing of the canvas around it. Its controls float in a small pill at the bottom, or the top. It's
 * modal: the page behind is inert, and Escape leaves while the focus isn't in the page.
 */
export function CanvasFrameFullScreen({
  open,
  onOpenChange,
  title,
  actions,
  exitLabel = "Exit full screen",
  placement = "bottom",
  onPlacementChange,
  panel,
  children,
  className,
}: CanvasFrameFullScreenProps) {
  // The view itself takes the focus as it opens, not the pill's first button, so no tooltip shows
  // over the page; Tab goes to the page first, then the pill.
  const popup = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  // Where the pill was on screen before it moved, so it glides from there to the other edge.
  const from = useRef<number | null>(null);
  const other = placement === "bottom" ? "top" : "bottom";

  useLayoutEffect(() => {
    const el = pill.current;
    const top = from.current;
    from.current = null;
    if (!el || top === null) return;
    el.style.transition = "none";
    el.style.transform = "";
    const delta = top - el.getBoundingClientRect().top;
    if (!delta || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.style.transform = `translateY(${delta}px)`;
    el.getBoundingClientRect();
    el.style.transition = "transform 320ms var(--ease-standard)";
    el.style.transform = "";
    const done = () => {
      el.style.transition = "";
      el.removeEventListener("transitionend", done);
    };
    el.addEventListener("transitionend", done);
  }, [placement]);
  return (
    <Base.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Base.Portal>
        <Base.Popup ref={popup} initialFocus={popup} className={s.fullScreen({ className })} data-full-screen="">
          <Base.Title className="sr-only">{title}</Base.Title>
          <div className={s.fullScreenPage()}>
            <div className={s.stage()}>{children}</div>
            <div ref={pill} className={canvasFrameStyles({ placement }).pill()}>
              {onPlacementChange ? (
                <>
                  <IconButton
                    size="sm"
                    icon={placement === "bottom" ? <ArrowLineUp /> : <ArrowLineDown />}
                    label={`Move the toolbar to the ${other}`}
                    onClick={() => {
                      from.current = pill.current?.getBoundingClientRect().top ?? null;
                      onPlacementChange(other);
                    }}
                  />
                  <CanvasFrameFullScreenDivider />
                </>
              ) : null}
              {actions ? (
                <>
                  {actions}
                  <CanvasFrameFullScreenDivider />
                </>
              ) : null}
              <Base.Close render={<Button variant="ghost" size="sm" aria-label={exitLabel} iconEnd={<Kbd size="sm">Esc</Kbd>}>Exit</Button>} />
            </div>
          </div>
          {panel ? <div className={s.panel()}>{panel}</div> : null}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
