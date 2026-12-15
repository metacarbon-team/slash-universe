"use client";

// Tooltip: a few words about a control, on hover and keyboard focus, like an icon button's name
// or what a figure means. Slash's tooltip: a white card in a thin frame tinted by its color, like a
// toast, 8px from the control, after 150ms. A status icon can lead. For more than a few words, a
// title, a figure or a link, use HoverCard: the same look, and it stays open under the pointer.
//
//   <Tooltip.Root>
//     <Tooltip.Trigger><Button variant="link-neutral">Available balance</Button></Tooltip.Trigger>
//     <Tooltip.Popup>What you can spend now: the balance less pending charges.</Tooltip.Popup>
//   </Tooltip.Root>
//
// Wrap a toolbar, or the app, in <Tooltip.Provider> so that once one tooltip is open, the next
// opens at once. Icon button's label tooltip is this one.

import { Tooltip as Base } from "@base-ui/react/tooltip";
import { createContext, useContext, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { CheckCircle, Info, Warning, XCircle } from "@phosphor-icons/react";
import { popupMotion, tintCard, tintFrame, tints, type TintColor } from "../lib/styles";
import { tv } from "../lib/tv";

export const tooltipStyles = tv({
  slots: {
    positioner: "z-50",
    // The frame: 8px corners around the card's 6px.
    popup: [tintFrame, popupMotion, "max-w-xs rounded-md outline-none data-instant:transition-none"],
    card: [tintCard, "flex items-start gap-1.5 rounded-sm px-1.5 py-1 typography-body-medium text-neutral-prominent-default"],
    // 16px, in the middle of the first 20px line.
    icon: "flex h-5 shrink-0 items-center [&>svg]:size-icons-md",
  },
  variants: {
    color: {
      neutral: { popup: tints.neutral.frame, icon: tints.neutral.icon },
      info: { popup: tints.info.frame, icon: tints.info.icon },
      success: { popup: tints.success.frame, icon: tints.success.icon },
      warning: { popup: tints.warning.frame, icon: tints.warning.icon },
      danger: { popup: tints.danger.frame, icon: tints.danger.icon },
    },
  },
  defaultVariants: { color: "neutral" },
});

/** Each color's status icon. */
export const TINT_ICONS = { neutral: Info, info: Info, success: CheckCircle, warning: Warning, danger: XCircle } as const;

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

export type TooltipPopupProps = {
  /** Where it opens, from the control. It flips when there's no room. */
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** The frame's color: neutral by default; info, success, warning or danger to match what it's about. */
  color?: TintColor;
  /** The color's status icon before the words. */
  icon?: boolean;
  /** A few words; it wraps at 320px. */
  children: ReactNode;
  className?: string;
};

/** The portal, the position and the popup. */
function Popup({ side = "top", align = "center", color = "neutral", icon, children, className }: TooltipPopupProps) {
  const s = tooltipStyles({ color });
  const Icon = TINT_ICONS[color];
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={8} className={s.positioner()}>
        <Base.Popup className={s.popup({ className })}>
          <div className={s.card()}>
            {icon ? (
              <span className={s.icon()}>
                <Icon aria-hidden weight="fill" />
              </span>
            ) : null}
            <span className="min-w-0">{children}</span>
          </div>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

/** A tooltip, as compound parts. */
export const Tooltip = { Provider, Root, Trigger, Popup };
