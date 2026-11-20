"use client";

// Tooltip: the name or shortcut of a control, on hover and keyboard focus.
// Wrap the app once in <TooltipProvider> so neighbouring tooltips open at once.

import { Tooltip as Base } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/tv";
import { popupMotion } from "../lib/styles";

export function TooltipProvider({ children, delay = 500 }: { children: ReactNode; delay?: number }) {
  return <Base.Provider delay={delay}>{children}</Base.Provider>;
}

export type TooltipProps = {
  /** What the tooltip says. Short: a name, or a name and a shortcut. */
  content: ReactNode;
  /** The control it describes. Must be one element that can take focus. */
  children: ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Open without waiting, like on a toolbar the person is already using. */
  delay?: number;
  disabled?: boolean;
  className?: string;
};

export function Tooltip({ content, children, side = "top", align = "center", delay, disabled, className }: TooltipProps) {
  return (
    <Base.Root disabled={disabled}>
      <Base.Trigger delay={delay} render={children} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <Base.Popup
            className={cn(
              "max-w-popover rounded-sm bg-inverse-primary px-2 py-1 text-label-12 text-inverse-primary material-tooltip",
              popupMotion,
              "data-instant:transition-none",
              className,
            )}
          >
            {content}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
