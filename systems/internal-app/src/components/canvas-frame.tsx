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
//   CanvasDirection        at the start of a direction's row: its letter, its title, and a note on
//                          what's different. Directions are ways of solving the same thing, side
//                          by side; flows are different journeys.
//   CanvasDirectionMark    the letter alone, on a quiet square: 20px, or 16px as a list row's icon.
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
import { DotsSixVertical, Play } from "@phosphor-icons/react";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { Button } from "./button";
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
    direction: "flex min-w-0 items-start gap-2",
    directionText: "flex min-w-0 flex-col gap-0.5 pt-px",
    directionTitle: "truncate text-label-13-medium text-primary",
    directionNote: "text-label-12 text-tertiary",
    // A topic: its title, and what it's about under it, two lines at most.
    topic: "flex max-w-160 min-w-0 flex-col gap-1",
    topicTitle: "truncate text-heading-16-semibold text-primary",
    topicNote: "line-clamp-2 text-label-14 text-tertiary",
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
      "fixed inset-0 z-50 bg-primary outline-none transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
    stage: "absolute inset-0",
    pill: "absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-md bg-primary p-1 material-popover data-dragging:material-modal",
    pillDivider: "mx-0.5 h-5 shrink-0 border-l border-divider-secondary",
    // The handle at the pill's left end: a narrow grip, filled while it's held.
    pillHandle:
      "flex h-control-sm w-4 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-tertiary hover:bg-muted data-dragging:cursor-grabbing data-dragging:bg-muted [&>svg]:size-icon-sm",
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
    // A direction's letter: 20px beside its title on the board, 16px as an icon in a list.
    markSize: {
      md: { mark: "size-5 text-label-12-semibold" },
      sm: { mark: "size-4 text-label-10-semibold" },
    },
    // Where the full-screen pill sits: at the bottom, or dragged to the top.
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
};

/**
 * One direction of a topic, at the start of its row: another way of solving the same thing, beside
 * the others. Its letter, its title, and a note on what's different.
 */
export function CanvasDirection({ mark, title, note, className, ...props }: CanvasDirectionProps) {
  return (
    <div className={s.direction({ className })} {...props}>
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
};

/** A topic's heading on the board, above its frames: its title, and its note under it. */
export function CanvasTopic({ title, note, className, ...props }: CanvasTopicProps) {
  return (
    <div className={s.topic({ className })} {...props}>
      <h2 className={s.topicTitle()}>{title}</h2>
      {note ? <p className={s.topicNote()}>{note}</p> : null}
    </div>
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
  /** With it, the pill has a handle: drag it up or down, and it settles at the nearer edge. A click or Enter on the handle moves it to the other. */
  onPlacementChange?: (placement: CanvasFrameFullScreenPlacement) => void;
  /** The page. It fills the window at its real size, as it would in a browser of its own. */
  children: ReactNode;
  className?: string;
};

export type CanvasFrameFullScreenPlacement = "top" | "bottom";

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
  children,
  className,
}: CanvasFrameFullScreenProps) {
  // The view itself takes the focus as it opens, not the pill's first button, so no tooltip shows
  // over the page; Tab goes to the page first, then the pill.
  const popup = useRef<HTMLDivElement>(null);
  // A drag: where the pointer started, and how far it's moved. The pill follows it up and down,
  // then settles at the edge the pointer's let go nearer. The ref is what the handlers read, so a
  // quick flick works before a render; the state draws it.
  const [drag, setDrag] = useState<{ y: number; dy: number; moved: boolean } | null>(null);
  const live = useRef<{ y: number; dy: number; moved: boolean } | null>(null);
  const follow = (next: typeof drag) => {
    live.current = next;
    setDrag(next);
  };
  // The click that ends a drag isn't one that moves the pill to the other edge.
  const dragged = useRef(false);
  const other = placement === "bottom" ? "top" : "bottom";
  return (
    <Base.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Base.Portal>
        <Base.Popup ref={popup} initialFocus={popup} className={s.fullScreen({ className })} data-full-screen="">
          <Base.Title className="sr-only">{title}</Base.Title>
          <div className={s.stage()}>{children}</div>
          <div
            className={canvasFrameStyles({ placement }).pill()}
            data-dragging={drag?.moved ? "" : undefined}
            style={drag?.moved ? { transform: `translateY(${drag.dy}px)` } : undefined}
          >
            {onPlacementChange ? (
              <button
                type="button"
                className={s.pillHandle()}
                aria-label={`Move the toolbar to the ${other}`}
                data-dragging={drag ? "" : undefined}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  follow({ y: event.clientY, dy: 0, moved: false });
                }}
                onPointerMove={(event) => {
                  const now = live.current;
                  if (!now) return;
                  const dy = event.clientY - now.y;
                  follow({ y: now.y, dy, moved: now.moved || Math.abs(dy) > 3 });
                }}
                onPointerUp={(event) => {
                  const now = live.current;
                  if (!now) return;
                  follow(null);
                  const moved = now.moved || Math.abs(event.clientY - now.y) > 3;
                  if (!moved) return;
                  dragged.current = true;
                  const next = event.clientY < window.innerHeight / 2 ? "top" : "bottom";
                  if (next !== placement) onPlacementChange(next);
                }}
                onPointerCancel={() => follow(null)}
                // A click that wasn't a drag, or Enter, moves it to the other edge.
                onClick={() => {
                  if (dragged.current) dragged.current = false;
                  else onPlacementChange(other);
                }}
              >
                <DotsSixVertical weight="bold" />
              </button>
            ) : null}
            {actions ? (
              <>
                {actions}
                <CanvasFrameFullScreenDivider />
              </>
            ) : null}
            <Base.Close render={<Button variant="ghost" size="sm" aria-label={exitLabel} iconEnd={<Kbd size="sm">Esc</Kbd>}>Exit</Button>} />
          </div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
