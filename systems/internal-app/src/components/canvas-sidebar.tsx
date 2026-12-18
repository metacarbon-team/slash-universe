"use client";

// Canvas sidebar: one panel down each side of a canvas's board, the full height of the screen, cut
// into sections by hairlines. Each side has its own sections, in a fixed order, and leaves out the
// ones it doesn't have. The board runs under the sidebars; outside them, the pointer reaches it.
//
//   left    header   CanvasHeader: what the canvas is
//           alerts   what's wrong, like problems Claude can see; tinted, capped, scrolls
//           pages    PageList
//           layers   Layers; takes the rest of the height and scrolls
//   right   review   where the work stands: a CanvasSidebarTitle, then a PropertyList
//           comments the threads; takes the rest of the height, its list scrolls
//
//   CanvasSidebarTitle  a section's quiet title row, like Page list's and Layers', with a count
//                       and small buttons after it
//
//   <CanvasSidebar side="left" header={<CanvasHeader … />} pages={<PageList …>…</PageList>} layers={<Layers …>…</Layers>} />
//   <CanvasSidebar side="right" review={<>…</>} comments={<>…</>} />
//   <CanvasSidebar side="left" loading />

import { useId, type ComponentProps, type ReactNode } from "react";
import { tv } from "../lib/tv";
import { Skeleton } from "./skeleton";

export const canvasSidebarStyles = tv({
  slots: {
    base: "absolute top-1.5 bottom-1.5 z-10 flex w-panel flex-col overflow-hidden rounded-md bg-primary text-primary material-medium",
    section: "flex shrink-0 flex-col border-t border-divider-secondary first:border-t-0",
    title: "flex shrink-0 items-center gap-2 text-label-12-medium text-tertiary",
    titleText: "min-w-0 flex-1 truncate",
    titleMeta: "shrink-0 tabular-nums",
    titleActions: "-my-1 flex shrink-0 items-center gap-1",
  },
  variants: {
    side: {
      left: { base: "left-1.5" },
      right: { base: "right-1.5" },
    },
    // How a section lays out what's in it.
    kind: {
      // 12px all round, like a header or the review's properties.
      block: { section: "gap-1 p-3" },
      // A list whose rows bring their own 8px, so they line up with a block's 12px.
      list: { section: "px-1 py-2.5" },
      // A warning: tinted, capped, and scrolls when it runs long.
      alert: { section: "max-h-64 overflow-y-auto border-warning bg-warning p-3" },
      // Takes the rest of the height. Its own content scrolls, like a list of comments.
      fill: { section: "min-h-0 flex-1" },
      // A list that takes the rest of the height, and scrolls.
      "fill-list": { section: "min-h-0 flex-1 overflow-y-auto px-1 py-2.5" },
    },
  },
  defaultVariants: { side: "left", kind: "block" },
});

type Kind = "block" | "list" | "alert" | "fill" | "fill-list";

function Section({ kind, label, children }: { kind: Kind; label?: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={canvasSidebarStyles({ kind }).section()}>
      {children}
    </section>
  );
}

type Common = Omit<ComponentProps<"aside">, "children"> & {
  /** Skeletons in the shape of the side's sections, while what it shows is on its way. */
  loading?: boolean;
};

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
    })
  | (Common & {
      /** What people say about it. */
      side: "right";
      /** Where the work stands: a CanvasSidebarTitle and a PropertyList. */
      review?: ReactNode;
      /** The threads: a CanvasSidebarTitle, a filter and the list, which scrolls on its own. */
      comments?: ReactNode;
    });

/** One side's sidebar. Pass each section to its slot; they always show in the same order. */
export function CanvasSidebar(props: CanvasSidebarProps) {
  const side = props.side ?? "left";
  const s = canvasSidebarStyles({ side });
  if (props.side === "right") {
    const { side: _side, review, comments, loading, className, ...rest } = props;
    return (
      <aside aria-label={rest["aria-label"] ?? "Review and comments"} aria-busy={loading || undefined} className={s.base({ className })} {...rest}>
        {loading ? (
          <RightSkeleton />
        ) : (
          <>
            {review ? <Section kind="block" label="Review">{review}</Section> : null}
            {comments ? <Section kind="fill" label="Comments">{comments}</Section> : null}
          </>
        )}
      </aside>
    );
  }
  const { side: _side, header, alerts, pages, layers, loading, className, ...rest } = props;
  return (
    <aside aria-label={rest["aria-label"] ?? "Canvas"} aria-busy={loading || undefined} className={s.base({ className })} {...rest}>
      {loading ? (
        <LeftSkeleton />
      ) : (
        <>
          {header ? <Section kind="block">{header}</Section> : null}
          {alerts ? <Section kind="alert" label="Problems">{alerts}</Section> : null}
          {pages ? <Section kind="list">{pages}</Section> : null}
          {layers ? <Section kind="fill-list">{layers}</Section> : null}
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
      <Section kind="block">
        <Skeleton className="h-2.5 w-12" />
        <Skeleton className="mt-3 h-3.5 w-48" />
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
