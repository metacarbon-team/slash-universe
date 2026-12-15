"use client";

// ButtonGroup: buttons joined into one control, like a split button (an action and a menu of
// related ones) or a set of related actions. The buttons inside keep their own variant and size;
// the group squares their inner corners and overlaps their edges, so one line sits between each
// two. Solid fills with no edge of their own, CTA and destructive, get a faint line instead.
//
//   <ButtonGroup aria-label="Export">
//     <Button variant="solid-neutral">Export CSV</Button>
//     <IconButton icon={CaretDown} label="More export options" variant="solid-neutral" tooltip={false} />
//   </ButtonGroup>

import type { ComponentPropsWithoutRef } from "react";
import { tv } from "../lib/tv";

// The buttons are the group's own children; Button and IconButton render a <button> there, menu
// and tooltip triggers included.
export const buttonGroupStyles = tv({
  base: [
    "isolate inline-flex w-fit items-stretch",
    // Inner corners square; each button after the first slides 1px back over its neighbour's edge.
    "*:not-first:-ml-px *:not-first:rounded-l-none *:not-last:rounded-r-none",
    // The hovered or focused button draws its edge and focus ring over its neighbours'.
    "*:hover:z-10 *:focus-visible:z-20",
    // CTA and destructive fills: a line in the label's color, faint, at the start of each but the first.
    "[&>:is([data-variant=solid-cta],[data-variant=solid-destructive]):not(:first-child)]:before:absolute",
    "[&>:is([data-variant=solid-cta],[data-variant=solid-destructive]):not(:first-child)]:before:inset-y-0",
    "[&>:is([data-variant=solid-cta],[data-variant=solid-destructive]):not(:first-child)]:before:left-0",
    "[&>:is([data-variant=solid-cta],[data-variant=solid-destructive]):not(:first-child)]:before:w-px",
    "[&>:is([data-variant=solid-cta],[data-variant=solid-destructive]):not(:first-child)]:before:bg-current",
    "[&>:is([data-variant=solid-cta],[data-variant=solid-destructive]):not(:first-child)]:before:opacity-25",
  ],
  variants: {
    // Stretches across its container, the buttons sharing the width. Icon buttons keep their square.
    fullWidth: { true: "flex w-full *:flex-1 [&>[data-slot=icon-button]]:flex-none" },
  },
  defaultVariants: { fullWidth: false },
});

export type ButtonGroupProps = ComponentPropsWithoutRef<"div"> & {
  /** Stretch across the container, the buttons sharing the width equally. */
  fullWidth?: boolean;
};

/** Buttons joined into one control. Name it with aria-label, like the action it splits. */
export function ButtonGroup({ fullWidth, className, children, ...props }: ButtonGroupProps) {
  return (
    <div role="group" className={buttonGroupStyles({ fullWidth, className })} {...props}>
      {children}
    </div>
  );
}
