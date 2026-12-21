"use client";

// Canvas sidebar: one panel down each side of a canvas's board, the full height of the board, cut
// into sections by hairlines. Each side has its own sections, in a fixed order, and leaves out the
// ones it doesn't have. The board runs under the sidebars; outside them, the pointer reaches it.
//
//   left    header   CanvasHeader: what the canvas is
//           alerts   what's wrong, like problems Claude can see; tinted, capped, scrolls
//           pages    PageList
//           layers   Layers; takes the rest of the height and scrolls
//           account  AccountBox: who's signed in, at the foot, as in the app's Sidebar
//   right   presence who's here: an AvatarGroup, in the top row       } one 40px row, presence on the
//           actions  small buttons, like Copy link, at the row's end    } left, actions on the right
//           review   where the work stands: a PropertyList
//           comments the threads; takes the rest of the height, its list scrolls
//
//   CanvasSidebarTitle  a section's quiet title row, like Page list's and Layers', with a count
//                       and small buttons after it
//
//   <CanvasSidebar side="left" header={<CanvasHeader … />} pages={<PageList …>…</PageList>} layers={<Layers …>…</Layers>} account={<AccountBox … />} />
//   <CanvasSidebar side="right" presence={<AvatarGroup people={…} />} actions={<Button …>Copy link</Button>} review={<PropertyList>…</PropertyList>} comments={<>…</>} />
//   <CanvasSidebar side="left" loading />
//
// Resizable: a handle along the edge that faces the board drags the width between 280 and 560px.
// Arrow keys move it 16px when it has focus, a double-click goes back to 320, and each side's width
// is remembered in this browser.

import { useCallback, useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { tv } from "../lib/tv";
import { ScrollArea } from "./scroll-area";
import { Skeleton } from "./skeleton";

export const canvasSidebarStyles = tv({
  slots: {
    base: "absolute top-1.5 bottom-1.5 z-10 flex w-panel flex-col overflow-hidden rounded-md bg-primary text-primary material-medium",
    section: "flex shrink-0 flex-col border-t border-divider-secondary first-of-type:border-t-0",
    title: "flex shrink-0 items-center gap-2 text-label-12-medium text-tertiary",
    titleText: "min-w-0 flex-1 truncate",
    titleMeta: "shrink-0 tabular-nums",
    titleActions: "-my-1 flex shrink-0 items-center gap-1",
    barActions: "ml-auto flex shrink-0 items-center gap-1",
    // What scrolls in a section that scrolls; the kind sets its padding.
    scroll: "",
    // 8px wide, along the panel's inner edge, inside it. A 2px line on that edge shows on hover and
    // while dragging, in focus blue for the keyboard.
    handle: [
      "absolute inset-y-0 z-20 flex w-2 cursor-col-resize touch-none outline-none",
      "after:h-full after:w-0.5 after:bg-transparent after:transition after:duration-(--duration-base) hover:after:bg-(--border-color-secondary) data-dragging:after:bg-(--border-color-secondary) focus-visible:after:bg-(--color-focus)",
    ],
  },
  variants: {
    side: {
      left: { base: "left-1.5", handle: "right-0 justify-end" },
      right: { base: "right-1.5", handle: "left-0 justify-start" },
    },
    // How a section lays out what's in it.
    kind: {
      // 12px all round, like a header or the review's properties.
      block: { section: "gap-1 p-3" },
      // One 40px row: who's here on the left, small buttons on the right.
      bar: { section: "h-10 flex-row items-center gap-2 px-3" },
      // A list whose rows bring their own 8px, so they line up with a block's 12px.
      list: { section: "px-1 py-2.5" },
      // A warning: tinted, capped, and scrolls when it runs long, with no scrollbar; its edges fade.
      alert: { section: "max-h-64 border-warning bg-warning", scroll: "p-3" },
      // Takes the rest of the height. Its own content scrolls, like a list of comments.
      fill: { section: "min-h-0 flex-1" },
      // A list that takes the rest of the height, spaced like list. Its own rows scroll, under a
      // label row that stays put, like Layers'.
      "fill-list": { section: "min-h-0 flex-1 px-1 pt-2.5 pb-1" },
      // Pinned to the foot, 10px all round, like the app's Sidebar's footer.
      foot: { section: "mt-auto p-2.5" },
    },
  },
  defaultVariants: { side: "left", kind: "block" },
});

type Kind = "bar" | "block" | "list" | "alert" | "fill" | "fill-list" | "foot";

function Section({ kind, label, children }: { kind: Kind; label?: string; children: ReactNode }) {
  const s = canvasSidebarStyles({ kind });
  return (
    <section aria-label={label} className={s.section()}>
      {kind === "alert" ? (
        <ScrollArea fade scrollbar={false} className="flex-1" contentClassName={s.scroll()}>
          {children}
        </ScrollArea>
      ) : (
        children
      )}
    </section>
  );
}

type Common = Omit<ComponentProps<"aside">, "children"> & {
  /** Skeletons in the shape of the side's sections, while what it shows is on its way. */
  loading?: boolean;
  /** A handle on the edge that faces the board drags the width, 280 to 560px. Remembered per side in this browser. */
  resizable?: boolean;
};

export const CANVAS_SIDEBAR_WIDTH = { min: 280, default: 320, max: 560, step: 16 } as const;

const clampWidth = (w: number) => Math.round(Math.min(CANVAS_SIDEBAR_WIDTH.max, Math.max(CANVAS_SIDEBAR_WIDTH.min, w)));

/** A side's width, kept in localStorage. Starts at 320 on the server and the first render, then reads what's kept. */
function useSidebarWidth(side: "left" | "right", on: boolean) {
  const key = `canvas-sidebar-width:${side}`;
  const [width, setWidth] = useState<number>(CANVAS_SIDEBAR_WIDTH.default);
  useEffect(() => {
    if (!on) return;
    let kept = 0;
    try {
      kept = Number(localStorage.getItem(key));
    } catch {
      // Storage can be blocked; the width starts at 320.
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a kept width only exists in the browser
    if (kept) setWidth(clampWidth(kept));
  }, [key, on]);
  const set = useCallback(
    (next: number) => {
      const w = clampWidth(next);
      setWidth(w);
      try {
        localStorage.setItem(key, String(w));
      } catch {
        // Private windows can refuse; the width still holds for this visit.
      }
    },
    [key],
  );
  return [width, set] as const;
}

/** The handle on the panel's inner edge: drag, arrow keys, or a double-click to go back to 320. */
function ResizeHandle({ side, width, onWidth, label }: { side: "left" | "right"; width: number; onWidth: (w: number) => void; label: string }) {
  const s = canvasSidebarStyles({ side });
  const drag = useRef<{ x: number; width: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  // Dragging toward the board widens: right for the left panel, left for the right one.
  const dir = side === "left" ? 1 : -1;
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, width };
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    onWidth(drag.current.width + (e.clientX - drag.current.x) * dir);
  };
  const end = () => {
    drag.current = null;
    setDragging(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = CANVAS_SIDEBAR_WIDTH.step;
    const moves: Record<string, number> = { ArrowRight: step * dir, ArrowLeft: -step * dir };
    if (e.key in moves) onWidth(width + moves[e.key]);
    else if (e.key === "Home") onWidth(CANVAS_SIDEBAR_WIDTH.min);
    else if (e.key === "End") onWidth(CANVAS_SIDEBAR_WIDTH.max);
    else return;
    e.preventDefault();
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={CANVAS_SIDEBAR_WIDTH.min}
      aria-valuemax={CANVAS_SIDEBAR_WIDTH.max}
      aria-valuenow={width}
      tabIndex={0}
      data-dragging={dragging || undefined}
      className={s.handle()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={() => onWidth(CANVAS_SIDEBAR_WIDTH.default)}
      onKeyDown={onKeyDown}
    />
  );
}

export type CanvasSidebarProps =
  | (Common & {
      /** The page's own side: what the canvas is, and what's on it. */
      side?: "left";
      /** What the canvas is. A CanvasHeader. */
      header?: ReactNode;
      /** What's wrong, like problems Claude can see or a prototype that can't load. Only when there are some. */
      alerts?: ReactNode;
      /** The canvas's pages. A PageList. */
      pages?: ReactNode;
      /** What's on the board. Layers, or an empty state while there's nothing. */
      layers?: ReactNode;
      /** Who's signed in, at the foot. An AccountBox. */
      account?: ReactNode;
    })
  | (Common & {
      /** Where the work stands, who's here, and what people say about it. */
      side: "right";
      /** Who has the canvas open: an AvatarGroup, at the start of the top row. */
      presence?: ReactNode;
      /** Small buttons at the end of the top row, like Copy link. */
      actions?: ReactNode;
      /** Where the work stands: a PropertyList, under the top row. */
      review?: ReactNode;
      /** The threads: a CanvasSidebarTitle, a filter and the list, which scrolls on its own. */
      comments?: ReactNode;
    });

/** One side's sidebar. Pass each section to its slot; they always show in the same order. */
export function CanvasSidebar(props: CanvasSidebarProps) {
  const side = props.side ?? "left";
  const s = canvasSidebarStyles({ side });
  const [width, setWidth] = useSidebarWidth(side, Boolean(props.resizable));
  const sized = (style: CSSProperties | undefined): CSSProperties | undefined => (props.resizable ? { ...style, width } : style);
  if (props.side === "right") {
    const { side: _side, presence, actions, review, comments, loading, resizable, className, style, ...rest } = props;
    return (
      <aside aria-label={rest["aria-label"] ?? "Review and comments"} aria-busy={loading || undefined} className={s.base({ className })} style={sized(style)} {...rest}>
        {resizable ? <ResizeHandle side="right" width={width} onWidth={setWidth} label="Resize review and comments" /> : null}
        {loading ? (
          <RightSkeleton />
        ) : (
          <>
            {presence || actions ? (
              <Section kind="bar" label={presence ? "Here now" : undefined}>
                {presence}
                {actions ? <div className={s.barActions()}>{actions}</div> : null}
              </Section>
            ) : null}
            {review ? <Section kind="block" label="Review">{review}</Section> : null}
            {comments ? <Section kind="fill" label="Comments">{comments}</Section> : null}
          </>
        )}
      </aside>
    );
  }
  const { side: _side, header, alerts, pages, layers, account, loading, resizable, className, style, ...rest } = props;
  return (
    <aside aria-label={rest["aria-label"] ?? "Canvas"} aria-busy={loading || undefined} className={s.base({ className })} style={sized(style)} {...rest}>
      {resizable ? <ResizeHandle side="left" width={width} onWidth={setWidth} label="Resize canvas sidebar" /> : null}
      {loading ? (
        <LeftSkeleton />
      ) : (
        <>
          {header ? <Section kind="block">{header}</Section> : null}
          {alerts ? <Section kind="alert" label="Problems">{alerts}</Section> : null}
          {pages ? <Section kind="list">{pages}</Section> : null}
          {layers ? <Section kind="fill-list">{layers}</Section> : null}
          {account ? <Section kind="foot" label="Account">{account}</Section> : null}
        </>
      )}
    </aside>
  );
}

export type CanvasSidebarTitleProps = Omit<ComponentProps<"div">, "title"> & {
  /** A word or two that names the section, like Review. An h2. */
  title: ReactNode;
  /** A quiet count after the title. */
  meta?: ReactNode;
  /** Small buttons at the end of the row. */
  actions?: ReactNode;
};

/** A section's title row: quiet, like Page list's and Layers', with a count and buttons after it. */
export function CanvasSidebarTitle({ title, meta, actions, className, ...props }: CanvasSidebarTitleProps) {
  const id = useId();
  const s = canvasSidebarStyles();
  return (
    <div className={s.title({ className })} {...props}>
      <h2 id={id} className={s.titleText()}>
        {title}
      </h2>
      {meta !== undefined && meta !== null ? <span className={s.titleMeta()}>{meta}</span> : null}
      {actions ? <div className={s.titleActions()}>{actions}</div> : null}
    </div>
  );
}

function LeftSkeleton() {
  return (
    <>
      <Section kind="block">
        <div className="flex h-6 items-center justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="mt-2 h-3.5 w-64" />
        <Skeleton className="mt-1.5 h-3.5 w-44" />
        <Skeleton className="mt-3 h-2.5 w-full" />
        <Skeleton className="mt-1.5 h-2.5 w-52" />
      </Section>
      <Section kind="list">
        <div className="flex flex-col gap-3 px-2 py-1">
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3.5 w-28" />
        </div>
      </Section>
      <Section kind="fill-list">
        <div className="flex flex-col gap-3 px-2 py-1">
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="ml-5 h-3.5 w-32" />
          <Skeleton className="ml-5 h-3.5 w-44" />
          <Skeleton className="h-3.5 w-36" />
        </div>
      </Section>
    </>
  );
}

function RightSkeleton() {
  return (
    <>
      <Section kind="bar">
        <Skeleton className="size-6" />
        <Skeleton className="ml-auto h-6 w-20" />
      </Section>
      <Section kind="block">
        <Skeleton className="h-3.5 w-48" />
        <Skeleton className="mt-3 h-3.5 w-40" />
      </Section>
      <Section kind="fill">
        <div className="flex flex-col gap-3 p-3">
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="mt-2 h-3.5 w-52" />
          <Skeleton className="h-3.5 w-60" />
        </div>
      </Section>
    </>
  );
}
