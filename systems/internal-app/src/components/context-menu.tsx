"use client";

// Context menu: the actions for one thing, opened where it is with a right
// click or a long press, like a canvas card, a row or a frame. It holds Menu's
// items, so a context menu reads and works like any other menu.
//
//   <ContextMenu>
//     <ContextMenuTrigger className="…">…the card…</ContextMenuTrigger>
//     <ContextMenuPopup>
//       <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
//       <MenuSeparator />
//       <MenuItem destructive>Archive</MenuItem>
//     </ContextMenuPopup>
//   </ContextMenu>

import { ContextMenu as Base } from "@base-ui/react/context-menu";
import type { ReactNode } from "react";
import { floating, popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export const ContextMenu = Base.Root;

/** The area that opens the menu: a <div> around the thing, styled and sized by you. */
export const ContextMenuTrigger = Base.Trigger;

export type ContextMenuPopupProps = {
  /** MenuItem, MenuRadioGroup, MenuGroup with a MenuGroupLabel, MenuSeparator. */
  children: ReactNode;
  className?: string;
};

/** Opens at the pointer, or at the trigger for a long press, and moves in to stay on screen. */
export function ContextMenuPopup({ children, className }: ContextMenuPopupProps) {
  return (
    <Base.Portal>
      <Base.Positioner className="z-50 outline-none">
        <Base.Popup className={cn(floating, popupMotion, "flex max-h-(--available-height) flex-col overflow-y-auto p-1", className)}>
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}
