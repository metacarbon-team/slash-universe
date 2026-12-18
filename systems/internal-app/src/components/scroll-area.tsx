"use client";

// Scroll area: a region of fixed size whose content scrolls, with thin
// scrollbars that show while the pointer is over it or it scrolls, the same in
// every browser. Like a list in a panel, a long log, or a row of chips.
//
//   <ScrollArea className="h-60">…</ScrollArea>
//   <ScrollArea orientation="horizontal" fade>…</ScrollArea>
//   <ScrollArea fade scrollbar={false}>…</ScrollArea>   no bar; the faded edges say there's more

import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import type { ReactNode } from "react";
import { cn, tv } from "../lib/tv";

const scrollbar = tv({
  slots: {
    // Over the content, not beside it; it fades in while the pointer is over the area or it scrolls.
    bar: "flex p-0.5 opacity-0 transition-opacity duration-(--duration-base) select-none pointer-events-none data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0",
    thumb: "rounded-full bg-(--border-color-primary) transition-colors hover:bg-(--text-color-tertiary)",
  },
  variants: {
    orientation: {
      vertical: { bar: "w-2.5", thumb: "w-full" },
      horizontal: { bar: "h-2.5 flex-col", thumb: "h-full" },
    },
  },
});

// The edges fade where there's more to scroll, up to 24px, and stay sharp at the ends.
const fadeMask = {
  vertical:
    "mask-linear-[to_bottom,transparent_0,black_min(--spacing(6),var(--scroll-area-overflow-y-start)),black_calc(100%-min(--spacing(6),var(--scroll-area-overflow-y-end,--spacing(6)))),transparent_100%] mask-no-repeat",
  horizontal:
    "mask-linear-[to_right,transparent_0,black_min(--spacing(6),var(--scroll-area-overflow-x-start)),black_calc(100%-min(--spacing(6),var(--scroll-area-overflow-x-end,--spacing(6)))),transparent_100%] mask-no-repeat",
} as const;

export type ScrollAreaProps = Omit<Base.Root.Props, "className" | "children" | "render"> & {
  children: ReactNode;
  /** Which way it scrolls. Both for a wide table in a short box. */
  orientation?: "vertical" | "horizontal" | "both";
  /** Fades the edges where there's more to scroll, so a cut-off row reads as more to come. */
  fade?: boolean;
  /** Leave it off for no scrollbar at all, in a quiet panel. It still scrolls; pair it with fade, so the edges show there's more. */
  scrollbar?: boolean;
  /** Leave it off when what's inside keeps its own focus and scrolls itself into view, like a tree. The box then takes no Tab stop of its own. */
  focusable?: boolean;
  /** Its size, like h-60 or max-h-80; it scrolls past that. */
  className?: string;
  /** Lays out the content, like flex flex-col gap-1 p-2. */
  contentClassName?: string;
};

function Scrollbar({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const s = scrollbar({ orientation });
  return (
    <Base.Scrollbar orientation={orientation} className={s.bar()}>
      <Base.Thumb className={s.thumb()} />
    </Base.Scrollbar>
  );
}

export function ScrollArea({ children, orientation = "vertical", fade, scrollbar = true, focusable = true, className, contentClassName, ...props }: ScrollAreaProps) {
  const vertical = scrollbar && orientation !== "horizontal";
  const horizontal = scrollbar && orientation !== "vertical";
  return (
    <Base.Root className={cn("relative flex min-h-0 min-w-0 flex-col", className)} {...props}>
      <Base.Viewport
        {...(focusable ? {} : { tabIndex: -1 })}
        className={cn(
          "min-h-0 flex-1 overscroll-contain rounded-[inherit] focus-visible:-outline-offset-2",
          fade && orientation !== "both" && fadeMask[orientation],
        )}
      >
        <Base.Content className={cn(orientation === "vertical" && "min-w-0", contentClassName)}>{children}</Base.Content>
      </Base.Viewport>
      {vertical ? <Scrollbar orientation="vertical" /> : null}
      {horizontal ? <Scrollbar orientation="horizontal" /> : null}
      {vertical && horizontal ? <Base.Corner /> : null}
    </Base.Root>
  );
}
