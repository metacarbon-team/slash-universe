"use client";

// Bleed: takes what's inside out to its container's edges. A Card, Dialog, Drawer or Popover pads its
// sides by --inset-x; Bleed pulls out by exactly that, so it's flush in a small card and a large one.
// Padded puts the padding back inside, so text in it still lines up with the container's header.
// What's inside has nothing left to pull out, so a Scroll area of a flush List goes in a Bleed.
//
//   <Card.Body><Bleed><img … /></Bleed></Card.Body>
//   <Card.Body><Bleed padded className="bg-surface-subtle py-3">…</Bleed></Card.Body>

import type { ComponentPropsWithoutRef } from "react";
import { tv } from "../lib/tv";

export const bleedStyles = tv({
  // Already at the edges: what's inside, like a flush List in a Scroll area, has nothing left to pull out,
  // and still keeps --inset-x for its text.
  base: "mx-[calc(var(--bleed-x,0px)*-1)] *:[--bleed-x:0px]",
  variants: {
    // Back inside the padding: what's in it pulls out by the inset again.
    padded: { true: "px-(--inset-x) *:[--bleed-x:var(--inset-x)]" },
  },
  defaultVariants: { padded: false },
});

export type BleedProps = ComponentPropsWithoutRef<"div"> & {
  /** Keeps the container's padding inside, so text lines up with the header while a fill or a rule runs to the edges. Off by default, for an image or a map. */
  padded?: boolean;
};

export function Bleed({ padded, className, ...props }: BleedProps) {
  return <div data-slot="bleed" className={bleedStyles({ padded, className })} {...props} />;
}
