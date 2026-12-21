"use client";

// ScrollArea: a box of fixed size whose content scrolls, with thin scrollbars over it that show
// while the pointer is on it or it scrolls, the same in every browser. Like a long list in a
// popover, a log in a drawer, or a row of chips. With fade, each edge fades where there's more to
// scroll, so a cut-off row reads as more to come.
//
//   <ScrollArea className="h-60">…</ScrollArea>
//   <ScrollArea orientation="horizontal" fade contentClassName="flex gap-2">…</ScrollArea>

import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import type { ReactNode } from "react";
import { cn, tv } from "../lib/tv";

export const scrollAreaStyles = tv({
  slots: {
    root: "relative flex min-h-0 min-w-0 flex-col",
    // The browser's own scrollbars never show: Base UI hides them with a style it adds at run time,
    // which a sandboxed frame can block, so the class hides them too.
    viewport: "min-h-0 flex-1 overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-[inherit] outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
    // Over the content, not beside it: 10px with 2px around a 6px thumb. It fades in while the pointer
    // is over the area or it scrolls.
    scrollbar: [
      "flex p-0.5 opacity-0 select-none pointer-events-none transition-opacity duration-(--duration-base)",
      "data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0",
    ],
    thumb: "rounded-full bg-(--border-color-neutral-bold-default) transition-colors duration-(--duration-fast) hover:bg-(--border-color-neutral-bolder-default)",
  },
  variants: {
    orientation: {
      vertical: { scrollbar: "w-2.5", thumb: "w-full" },
      horizontal: { scrollbar: "h-2.5 flex-col", thumb: "h-full" },
    },
  },
});

const FADE = { vertical: "scroll-fade-y", horizontal: "scroll-fade-x", both: "scroll-fade-both" } as const;

export type ScrollAreaProps = Omit<Base.Root.Props, "className" | "children" | "render"> & {
  children: ReactNode;
  /** Which way it scrolls: vertical (the default), horizontal, or both, for a wide table in a short box. */
  orientation?: "vertical" | "horizontal" | "both";
  /** Fades each edge over up to 24px where there's more to scroll. Off by default. */
  fade?: boolean;
  /** Shows the thin scrollbars, on by default. False hides them and leaves no gutter; it still scrolls by wheel, touch and keys. */
  scrollbar?: boolean;
  /** Its size, like h-60 or max-h-80; it scrolls past that. */
  className?: string;
  /** Lays out the content, like flex flex-col gap-1 p-2. */
  contentClassName?: string;
};

function Scrollbar({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const s = scrollAreaStyles({ orientation });
  return (
    <Base.Scrollbar orientation={orientation} className={s.scrollbar()}>
      <Base.Thumb className={s.thumb()} />
    </Base.Scrollbar>
  );
}

/** A box that scrolls its content, with thin overlay scrollbars and, if you like, faded edges. */
export function ScrollArea({ children, orientation = "vertical", fade, scrollbar = true, className, contentClassName, ...props }: ScrollAreaProps) {
  const s = scrollAreaStyles();
  // The viewport hides the browser's own scrollbars; these overlay ones take no room, so with none there's no gutter.
  const vertical = scrollbar && orientation !== "horizontal";
  const horizontal = scrollbar && orientation !== "vertical";
  return (
    <Base.Root className={s.root({ className })} {...props}>
      <Base.Viewport className={s.viewport({ className: fade ? FADE[orientation] : undefined })}>
        {/* Only a vertical area holds its content to its width; the others let it run wider. */}
        <Base.Content className={cn(orientation === "vertical" ? "min-w-0" : "w-max min-w-full", contentClassName)}>{children}</Base.Content>
      </Base.Viewport>
      {vertical ? <Scrollbar orientation="vertical" /> : null}
      {horizontal ? <Scrollbar orientation="horizontal" /> : null}
      {vertical && horizontal ? <Base.Corner /> : null}
    </Base.Root>
  );
}
