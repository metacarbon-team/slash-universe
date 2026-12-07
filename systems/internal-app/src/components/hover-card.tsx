"use client";

// Hover card: a preview of what a link points to, shown while the pointer rests
// on it or it has focus, like a person's role in a comment or a canvas's latest
// version. It only adds to the link: everything in it is also on the page the
// link opens, since touch and screen readers never see it.
//
//   <HoverCard>
//     <HoverCardTrigger href="/people/maya">Maya Chen</HoverCardTrigger>
//     <HoverCardPopup>…</HoverCardPopup>
//   </HoverCard>

import { PreviewCard as Base } from "@base-ui/react/preview-card";
import type { ReactNode } from "react";
import { floating, popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export const HoverCard = Base.Root;

/**
 * The link. An <a> that waits 600ms before it opens the card and 300ms before it closes it;
 * delay and closeDelay change them. Pass render={<Link href="…" />} for Next links.
 */
export function HoverCardTrigger({ className, ...props }: Omit<Base.Trigger.Props, "className"> & { className?: string }) {
  return (
    <Base.Trigger
      className={cn(
        // The same quiet underline as a link in a dialog's tray; it darkens while the card is open.
        "rounded-xs text-primary underline decoration-(--border-color-primary) underline-offset-3 transition-[text-decoration-color] hover:decoration-current data-popup-open:decoration-current",
        className,
      )}
      {...props}
    />
  );
}

export type HoverCardPopupProps = {
  /** The preview: an avatar or a thumbnail, a name, and a line or two of facts. */
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
};

export function HoverCardPopup({ children, side = "bottom", align = "start", sideOffset = 6, className }: HoverCardPopupProps) {
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50 outline-none">
        <Base.Popup className={cn(floating, popupMotion, "flex w-popover max-w-(--available-width) flex-col gap-3 p-3", className)}>
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}
