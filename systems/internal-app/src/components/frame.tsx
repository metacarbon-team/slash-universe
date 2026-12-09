"use client";

// Frame: one page of a prototype on a canvas's board, drawn small, with a label above it and a
// caption under it. Asleep it's a still picture, and a click on it is the board's; awake it runs
// and takes the pointer and the keys, with a blue ring. The board wakes one frame at a time.
//
//   Frame          the column: label, screen, caption, 8px apart. The board sets its width.
//   FrameLabel     a small tag: what kind of section, its title, a quiet count. Also on its own,
//                  as a flow section's label above its row of frames. With `actions`, it spans the
//                  frame: the tag on the left, the buttons in a chip of their own on the right.
//   FrameScreen    the page, 8 by 5: asleep, awake, selected or loading. The page goes in its
//                  children, clipped to its corners; comment pins go in `overlay`, which isn't.
//   FrameCaption   under the screen: the step's number and title, or "Playing" and where the
//                  prototype has got to, with small buttons at the end, in a chip like the label's.
//   FrameFullScreen  the page over everything, at the window's size: a bar with its title, its
//                  buttons and Exit, and the page under it. The browser goes full screen too.
//
//   <Frame className="w-64">
//     <FrameLabel icon={<MonitorPlay />} title="Prototype" actions={<IconButton size="xs" … />} />
//     <FrameScreen awake={playing} overlay={pins}>{page}</FrameScreen>
//     <FrameCaption live meta="Add a photo">Playing</FrameCaption>
//   </Frame>
//
//   <FrameLabel icon={<FlowArrow />} title="Submit a receipt" meta="4 steps" />
//
//   <FrameFullScreen open={open} onOpenChange={setOpen} icon={<MonitorPlay />} title="Prototype" meta="Add a photo" actions={…}>
//     {page}
//   </FrameFullScreen>

import { Dialog as Base } from "@base-ui/react/dialog";
import { CornersIn, Play } from "@phosphor-icons/react";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { IconButton } from "./icon-button";
import { Skeleton } from "./skeleton";

export const frameStyles = tv({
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
    // Full screen: over everything, the bar on top and the page in the rest, on the page's own gray.
    fullScreen:
      "fixed inset-0 z-50 flex flex-col bg-secondary outline-none transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
    bar: "flex h-12 shrink-0 items-center gap-3 border-b border-divider-secondary bg-primary px-3",
    barTitle: "flex min-w-0 flex-1 items-center gap-2",
    barIcon: "flex shrink-0 text-secondary [&>svg]:size-icon-md",
    barName: "truncate text-label-14-medium text-primary",
    barMeta: "min-w-0 truncate text-label-14 text-tertiary",
    barActions: "flex shrink-0 items-center gap-1",
    stage: "relative min-h-0 flex-1",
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
  },
  defaultVariants: { state: "asleep" },
});

const s = frameStyles();

// ---- Frame ----------------------------------------------------------------------------

export type FrameProps = ComponentProps<"div">;

/** The column: a FrameLabel, a FrameScreen and a FrameCaption, 8px apart. Set its width with className or style. */
export function Frame({ className, ...props }: FrameProps) {
  return <div className={s.base({ className })} {...props} />;
}

// ---- Label ----------------------------------------------------------------------------

export type FrameLabelProps = Omit<ComponentProps<"div">, "title" | "children"> & {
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
export function FrameLabel({ icon, title, meta, actions, className, ...props }: FrameLabelProps) {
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

// ---- Screen ---------------------------------------------------------------------------

export type FrameScreenProps = ComponentProps<"div"> & {
  /** Running: it takes the pointer and the keys. A blue ring, like selected. One frame on a board at a time. */
  awake?: boolean;
  /** Picked with the select tool. The same blue ring. */
  selected?: boolean;
  /** The page isn't there yet: a pulsing placeholder in its place, and aria-busy. */
  loading?: boolean;
  /** Over the page, and not clipped to it: comment pins and their popups, or a layer that takes clicks. */
  overlay?: ReactNode;
};

/** The page, drawn small at 8 by 5. A click on it while it's asleep is the board's to handle. */
export function FrameScreen({ awake = false, selected = false, loading = false, overlay, className, children, ...props }: FrameScreenProps) {
  const state = awake ? "awake" : selected ? "selected" : "asleep";
  return (
    <div data-state={state} aria-busy={loading || undefined} className={frameStyles({ state }).screen({ className })} {...props}>
      <div className={s.page()}>{loading ? <Skeleton className="size-full" /> : children}</div>
      {overlay ? <div className={s.overlay()}>{overlay}</div> : null}
    </div>
  );
}

// ---- Caption --------------------------------------------------------------------------

export type FrameCaptionProps = Omit<ComponentProps<"div">, "children"> & {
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
export function FrameCaption({ children, index, current = false, currentLabel = "The prototype is on this step", live = false, meta, actions, className, ...props }: FrameCaptionProps) {
  const t = frameStyles({ strong: current || live });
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

export type FrameFullScreenProps = {
  open: boolean;
  /** Called with false on Exit, Escape, or when the browser leaves full screen. */
  onOpenChange: (open: boolean) => void;
  /** What kind of section, like a monitor for the prototype. Pass it unsized: it's 16px. */
  icon?: ReactNode;
  /** What's playing, like "Prototype". The view's accessible name. */
  title: ReactNode;
  /** Quiet words after the title, like the step it's on. */
  meta?: ReactNode;
  /** Buttons before Exit, like the width, the theme and Restart: Buttons and IconButtons at size sm. */
  actions?: ReactNode;
  /** What Exit says to a screen reader and in its tooltip. */
  exitLabel?: string;
  /** The page. It fills what's under the bar; let it fit itself and sit in the middle. */
  children: ReactNode;
  className?: string;
};

/**
 * A frame's page over everything, at the window's size, with a bar for its title and buttons. It's
 * modal: the page behind is inert, and Escape leaves while the focus isn't in the page. It asks the
 * browser for full screen as it opens, and leaves when the browser does.
 */
export function FrameFullScreen({ open, onOpenChange, icon, title, meta, actions, exitLabel = "Exit full screen", children, className }: FrameFullScreenProps) {
  const change = useRef(onOpenChange);
  useEffect(() => {
    change.current = onOpenChange;
  }, [onOpenChange]);

  // The browser's own full screen, asked for while the click that opened it still counts. Leaving
  // it, with Escape or the browser's own control, leaves this too; closing this leaves it.
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    let entered = false;
    const root = document.documentElement;
    if (!document.fullscreenElement && root.requestFullscreen) {
      root.requestFullscreen().then(
        () => {
          entered = true;
        },
        () => {},
      );
    }
    const onChange = () => {
      if (entered && !document.fullscreenElement) change.current(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (entered && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [open]);

  return (
    <Base.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Base.Portal>
        <Base.Popup className={s.fullScreen({ className })} data-full-screen="">
          <div className={s.bar()}>
            <div className={s.barTitle()}>
              {icon ? (
                <span className={s.barIcon()} aria-hidden>
                  {icon}
                </span>
              ) : null}
              {/* The title alone names the view; where it's got to changes as it plays. */}
              <Base.Title render={<span />} className={s.barName()}>
                {title}
              </Base.Title>
              {meta ? <span className={s.barMeta()}>{meta}</span> : null}
            </div>
            <div className={s.barActions()}>
              {actions}
              <Base.Close render={<IconButton icon={<CornersIn />} label={exitLabel} size="sm" />} />
            </div>
          </div>
          <div className={s.stage()}>{children}</div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
