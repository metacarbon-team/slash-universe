"use client";

// The scrolling part of a floating list, like a select's, a combobox's or a menu's: a Scroll area
// whose edges fade where there's more to scroll, with no scrollbar. It scrolls by wheel, touch and
// keys, and a list that fits doesn't scroll or fade. It holds the list's 4px padding. The viewport
// keeps 24px, the fade's height, as scroll padding, so a row the keys move to stops clear of the fade.

import type { ReactNode } from "react";
import { ScrollArea } from "../components/scroll-area";
import { cn } from "./tv";

export function ListScroll({ children, className, contentClassName }: { children: ReactNode; className?: string; contentClassName?: string }) {
  return (
    <ScrollArea fade scrollbar={false} className={cn("min-h-0 *:scroll-py-6", className)} contentClassName={cn("flex flex-col p-1", contentClassName)}>
      {children}
    </ScrollArea>
  );
}
