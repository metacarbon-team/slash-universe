"use client";

// Tooltip: a few words about a control, on hover and keyboard focus, like an icon button's name
// or what a figure means. Slash's light tooltip: the floating surface, small caption text, 8px
// from the control, after 150ms.
//
//   <Tooltip.Root>
//     <Tooltip.Trigger><Button variant="link-neutral">Available balance</Button></Tooltip.Trigger>
//     <Tooltip.Content>What you can spend now: the balance less pending charges.</Tooltip.Content>
//   </Tooltip.Root>
//
// Wrap a toolbar, or the app, in <Tooltip.Provider> so that once one tooltip is open, the next
// opens at once. Icon button's label tooltip is this one.

import { Tooltip as Base } from "@base-ui/react/tooltip";
import { createContext, useContext, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { floating, popupMotion } from "../lib/styles";
import { tv } from "../lib/tv";

export const tooltipStyles = tv({
  slots: {
    positioner: "z-50",
    popup: [floating, popupMotion, "max-w-xs px-2 py-1 typography-caption-regular text-neutral-normal-default data-instant:transition-none"],
  },
});

/** Slash's wait before a tooltip opens. */
const DELAY = 150;
const DelayContext = createContext(DELAY);

export type TooltipProviderProps = {
  children: ReactNode;
  /** Milliseconds to wait before the first tooltip opens. 150 by default. */
  delay?: number;
  /** Milliseconds to wait before one closes. 0 by default. */
  closeDelay?: number;
  /** Milliseconds after one closes during which the next opens at once. 400 by default. */
  timeout?: number;
};

/** Groups the tooltips inside it: once one is open, moving to the next opens it at once. */
function Provider({ children, delay = DELAY, closeDelay, timeout }: TooltipProviderProps) {
  return (
    <DelayContext.Provider value={delay}>
      <Base.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
        {children}
      </Base.Provider>
    </DelayContext.Provider>
  );
}

export type TooltipRootProps = Pick<ComponentProps<typeof Base.Root>, "open" | "defaultOpen" | "onOpenChange" | "disabled"> & { children: ReactNode };

/** One tooltip: its trigger and its content. */
function Root({ children, ...props }: TooltipRootProps) {
  return <Base.Root {...props}>{children}</Base.Root>;
}

export type TooltipTriggerProps = {
  /** The control it describes: one element that takes focus, like a Button or an IconButton. */
  children: ReactElement;
  /** Milliseconds to wait before it opens; the provider's, or 150, by default. */
  delay?: number;
};

/** The control the tooltip describes. Pass it as the child: `<Tooltip.Trigger><Button>…</Button></Tooltip.Trigger>`. */
function Trigger({ children, delay }: TooltipTriggerProps) {
  const groupDelay = useContext(DelayContext);
  return <Base.Trigger delay={delay ?? groupDelay} render={children} />;
}

export type TooltipContentProps = {
  /** Where it opens, from the control. It flips when there's no room. */
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** A few words; it wraps at 320px. */
  children: ReactNode;
  className?: string;
};

/** The portal, the position and the popup. */
function Content({ side = "top", align = "center", children, className }: TooltipContentProps) {
  const s = tooltipStyles();
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={8} className={s.positioner()}>
        <Base.Popup className={s.popup({ className })}>{children}</Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

/** A tooltip, as compound parts. */
export const Tooltip = { Provider, Root, Trigger, Content };
