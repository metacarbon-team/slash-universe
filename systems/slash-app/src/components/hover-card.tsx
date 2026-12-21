"use client";

// HoverCard: more than a tooltip holds, on hover and keyboard focus: a title and a line, a figure, a
// link to follow. Tooltip's look, a white card in a thin frame tinted by its color, with 10px inside,
// and it stays open while the pointer is on it, so what's in it can be read and clicked. 8px from the
// trigger, after 300ms.
//
//   <HoverCard.Root>
//     <HoverCard.Trigger><Button variant="link-neutral">Available balance</Button></HoverCard.Trigger>
//     <HoverCard.Popup>
//       <p className="typography-body-medium text-neutral-prominent-default">$48,912.33</p>
//       <p className="typography-body-regular text-neutral-normal-default">The balance less $1,204.10 pending.</p>
//     </HoverCard.Popup>
//   </HoverCard.Root>

import { PreviewCard as Base } from "@base-ui/react/preview-card";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { popupMotion, tintCard, tintFrame, tints, type TintColor } from "../lib/styles";
import { tv } from "../lib/tv";

export const hoverCardStyles = tv({
  slots: {
    positioner: "z-50",
    // The frame: 10px corners around the card's 8px.
    popup: [tintFrame, popupMotion, "max-w-sm rounded-lg outline-none"],
    card: [tintCard, "flex flex-col gap-2 rounded-md px-(--inset-x) [--bleed-x:var(--inset-x)] py-2.5 [--inset-x:0.625rem] typography-body-regular text-neutral-normal-default"],
  },
  variants: {
    color: {
      neutral: { popup: tints.neutral.frame },
      info: { popup: tints.info.frame },
      success: { popup: tints.success.frame },
      warning: { popup: tints.warning.frame },
      danger: { popup: tints.danger.frame },
    },
  },
  defaultVariants: { color: "neutral" },
});

export type HoverCardRootProps = Pick<ComponentProps<typeof Base.Root>, "open" | "defaultOpen" | "onOpenChange"> & { children: ReactNode };

/** One hover card: its trigger and its content. */
function Root({ children, ...props }: HoverCardRootProps) {
  return <Base.Root {...props}>{children}</Base.Root>;
}

export type HoverCardTriggerProps = {
  /** What it's about: one element that takes focus, like a link Button or a name. */
  children: ReactElement;
  /** Milliseconds to wait before it opens. 300 by default. */
  delay?: number;
  /** Milliseconds to wait before it closes once the pointer leaves. 200 by default. */
  closeDelay?: number;
};

/** What the card is about. Pass it as the child: `<HoverCard.Trigger><Button>…</Button></HoverCard.Trigger>`. */
function Trigger({ children, delay = 300, closeDelay = 200 }: HoverCardTriggerProps) {
  return <Base.Trigger delay={delay} closeDelay={closeDelay} render={children} />;
}

export type HoverCardPopupProps = {
  /** Where it opens, from the trigger. It flips when there's no room. */
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** The frame's color: neutral by default; info, success, warning or danger to match what it's about. */
  color?: TintColor;
  /** What it shows, 8px apart; up to 384px wide. */
  children: ReactNode;
  className?: string;
};

/** The portal, the position and the card. */
function Popup({ side = "bottom", align = "center", color = "neutral", children, className }: HoverCardPopupProps) {
  const s = hoverCardStyles({ color });
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={8} className={s.positioner()}>
        <Base.Popup className={s.popup()}>
          <div className={s.card({ className })}>{children}</div>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

/** A hover card, as compound parts. */
export const HoverCard = { Root, Trigger, Popup };
