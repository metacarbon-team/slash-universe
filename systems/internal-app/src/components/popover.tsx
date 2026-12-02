"use client";

// Popover: a small panel that opens from a button and holds content, not just
// actions: a list of links, a short form, details. For actions, use Menu.
//
//   <Popover>
//     <PopoverTrigger render={<Button>Links</Button>} />
//     <PopoverPopup title="Links" meta="4">…</PopoverPopup>
//   </Popover>

import { Popover as Base } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { floating, listLabel, popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export const Popover = Base.Root;
export const PopoverTrigger = Base.Trigger;
export const PopoverClose = Base.Close;

export type PopoverPopupProps = {
  children: ReactNode;
  /** A small heading row. Also names the popover for screen readers. */
  title?: ReactNode;
  /** Quiet text at the end of the heading row, like a count. */
  meta?: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
};

export function PopoverPopup({ children, title, meta, side = "bottom", align = "start", sideOffset = 4, className }: PopoverPopupProps) {
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50 outline-none">
        <Base.Popup className={cn(floating, popupMotion, "flex w-popover max-w-(--available-width) flex-col p-1", className)}>
          {title ? (
            <div className="flex items-center justify-between gap-2">
              <Base.Title className={listLabel}>{title}</Base.Title>
              {meta ? <span className="px-2 pt-1.5 pb-1 text-label-12 text-tertiary">{meta}</span> : null}
            </div>
          ) : null}
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}
