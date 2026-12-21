"use client";

// Popover: Slash's popover. A small card that opens from a button and holds content, not just
// actions: a short explanation, a few details, a quick form. For a list of actions, use Menu.
//
//   <Popover.Root>
//     <Popover.Trigger>
//       <Button variant="solid-neutral">Why is it pending?</Button>
//     </Popover.Trigger>
//     <Popover.Popup side="bottom" align="start" arrow>
//       <Popover.Title>Waiting on Maya Chen</Popover.Title>
//       <Popover.Description>Cards over $1,000 need an admin's approval.</Popover.Description>
//       <Popover.Close>
//         <Button>Got it</Button>
//       </Popover.Close>
//     </Popover.Popup>
//   </Popover.Root>

import { Popover as Base } from "@base-ui/react/popover";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { floating, popupMotion } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";

export const popoverStyles = tv({
  slots: {
    positioner: "z-50 outline-none",
    // Content lays itself out: a title, a line under it, then whatever follows.
    // Its side padding is --inset-x, which what bleeds to the edges reads.
    popup: [floating, popupMotion, "relative max-w-(--available-width) px-(--inset-x) [--bleed-x:var(--inset-x)] py-4 [--inset-x:1rem]"],
    // A square turned 45°, bordered on its two outer sides, half over the popup's edge.
    arrow: [
      "absolute size-2.5 rotate-45 border-neutral-normal-default bg-surface-neutral",
      "data-[side=bottom]:-top-1.25 data-[side=bottom]:border-t data-[side=bottom]:border-l",
      "data-[side=top]:-bottom-1.25 data-[side=top]:border-r data-[side=top]:border-b",
      "data-[side=left]:-right-1.25 data-[side=left]:border-t data-[side=left]:border-r",
      "data-[side=right]:-left-1.25 data-[side=right]:border-b data-[side=right]:border-l",
    ],
    title: "block typography-title-semibold text-neutral-prominent-default",
    description: "mt-1 block typography-body-regular text-neutral-normal-default",
  },
  variants: {
    size: {
      sm: { popup: "w-80" },
      md: { popup: "w-96" },
      lg: { popup: "w-112" },
      // As wide as its content, like a one-line note.
      content: { popup: "w-max" },
    },
  },
  defaultVariants: { size: "md" },
});

type PopoverSize = NonNullable<VariantProps<typeof popoverStyles>["size"]>;

export type PopoverRootProps = ComponentProps<typeof Base.Root>;

/** Holds the popover's state: open, defaultOpen and onOpenChange. */
function Root(props: PopoverRootProps) {
  return <Base.Root {...props} />;
}

export type PopoverTriggerProps = Omit<ComponentProps<typeof Base.Trigger>, "render" | "children" | "className"> & {
  /** The control that opens it, like a Button. */
  children: ReactElement;
};

/** Opens the popover. Pass the control as its child: `<Popover.Trigger><Button>Details</Button></Popover.Trigger>`. */
function Trigger({ children, ...props }: PopoverTriggerProps) {
  return <Base.Trigger render={children} {...props} />;
}

export type PopoverPopupProps = {
  children: ReactNode;
  /** Which side of the trigger it opens on. Flips when there's no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** Where it lines up along that side. */
  align?: "start" | "center" | "end";
  /** The gap from the trigger, in px. 4 by default, 8 with the arrow. */
  sideOffset?: number;
  /** The card's width: sm 320px, md 384px, lg 448px, or content. */
  size?: PopoverSize;
  /** A small arrow pointing at the trigger. */
  arrow?: boolean;
  /** What gets focus when it opens. The popup itself by default; pass a ref to focus a field. */
  initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"];
  className?: string;
};

/** The card: in a portal, beside the trigger, with the floating surface's border and shadow. */
function Popup({ children, side = "bottom", align = "center", sideOffset, size, arrow = false, initialFocus, className }: PopoverPopupProps) {
  const s = popoverStyles({ size });
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={sideOffset ?? (arrow ? 8 : 4)} className={s.positioner()}>
        <Base.Popup initialFocus={initialFocus} className={s.popup({ className })}>
          {arrow ? <Base.Arrow className={s.arrow()} /> : null}
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

/** The popover's name, for people and screen readers. */
function Title({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Title className={popoverStyles().title({ className })}>{children}</Base.Title>;
}

/** A line or two under the title, read out with it. */
function Description({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Description className={popoverStyles().description({ className })}>{children}</Base.Description>;
}

/** Closes the popover. Pass the control as its child: `<Popover.Close><Button>Done</Button></Popover.Close>`. */
function Close({ children }: { children: ReactElement }) {
  return <Base.Close render={children} />;
}

/** The popover, as compound parts. */
export const Popover = { Root, Trigger, Popup, Title, Description, Close };
