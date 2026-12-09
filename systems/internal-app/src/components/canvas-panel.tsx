"use client";

// Canvas panel: a card that floats over a canvas's board, in a column docked at one side. The
// board runs under the columns; between panels, the pointer goes through to it.
//
//   CanvasPanels   the column at one side: 6px in from the edges, 320px wide, panels 6px apart.
//   CanvasPanel    one card: primary, medium material, 12px padding. A title row when it has a
//                  title, with a quiet count and small buttons at the end. `scroll` lets it shrink
//                  and scroll when the column runs out of room; padding="none" is for a panel
//                  whose rows reach its edges, like a list of comments.
//
//   <CanvasPanels side="left">
//     <CanvasPanel>{breadcrumbs, description, version}</CanvasPanel>
//     <CanvasPanel scroll><Layers>…</Layers></CanvasPanel>
//   </CanvasPanels>
//   <CanvasPanels side="right" aria-label="Comments">
//     <CanvasPanel title="Comments" meta={4} padding="none">…</CanvasPanel>
//   </CanvasPanels>

import { useId, type ComponentProps, type ReactNode } from "react";
import { tv } from "../lib/tv";

export const canvasPanelStyles = tv({
  slots: {
    dock: "pointer-events-none absolute top-1.5 bottom-1.5 z-10 flex w-panel flex-col gap-1.5",
    panel: "pointer-events-auto flex flex-col rounded-md bg-primary text-primary material-medium",
    header: "flex shrink-0 items-center gap-2",
    title: "min-w-0 flex-1 truncate text-label-14-medium text-primary",
    meta: "shrink-0 text-label-12 text-tertiary tabular-nums",
    actions: "flex shrink-0 items-center gap-1",
  },
  variants: {
    side: {
      left: { dock: "left-1.5" },
      right: { dock: "right-1.5" },
    },
    padding: {
      md: { panel: "gap-1 p-3" },
      // The panel's own rows set their padding; the title row lines up with a 12px one.
      none: { header: "px-3 pt-3" },
    },
    scroll: { true: { panel: "min-h-0 overflow-y-auto" } },
  },
  defaultVariants: { side: "left", padding: "md", scroll: false },
});

export type CanvasPanelsProps = ComponentProps<"aside"> & {
  /** The side of the board the column docks to. */
  side?: "left" | "right";
};

export function CanvasPanels({ side = "left", className, ...props }: CanvasPanelsProps) {
  return <aside className={canvasPanelStyles({ side }).dock({ className })} {...props} />;
}

export type CanvasPanelProps = Omit<ComponentProps<"section">, "title"> & {
  /** A few words at the top, which name the panel. An h2. */
  title?: ReactNode;
  /** A quiet count after the title, like how many comments. */
  meta?: ReactNode;
  /** Small buttons at the end of the title row. */
  actions?: ReactNode;
  /** 12px all round, or none for rows that reach the edges. */
  padding?: "md" | "none";
  /** Shrinks and scrolls when the column runs out of room. */
  scroll?: boolean;
};

export function CanvasPanel({ title, meta, actions, padding = "md", scroll = false, className, children, ...props }: CanvasPanelProps) {
  const id = useId();
  const s = canvasPanelStyles({ padding, scroll });
  return (
    <section aria-labelledby={title ? id : undefined} className={s.panel({ className })} {...props}>
      {title ? (
        <div className={s.header()}>
          <h2 id={id} className={s.title()}>
            {title}
          </h2>
          {meta !== undefined && meta !== null ? <span className={s.meta()}>{meta}</span> : null}
          {actions ? <div className={s.actions()}>{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
