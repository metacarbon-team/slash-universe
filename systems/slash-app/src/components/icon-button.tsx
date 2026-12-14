"use client";

// IconButton: Slash's icon-only button, an action as an icon alone, in any Button variant. Always square:
// 24, 32 or 40px, with a 14, 16 or 20px icon. Its label is required: it's the accessible name, and
// a tooltip shows it on hover and focus.
//
//   <IconButton icon={DotsThree} label="More actions" variant="ghost-neutral" />
//
// To make it another component's trigger, make it the trigger's child; its ref and props reach the button:
//   <Drawer.Close><IconButton icon={X} label="Close" /></Drawer.Close>

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { forwardRef } from "react";
import { floating, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Button, ICON_SIZE, type ButtonProps } from "./button";

export const iconButtonStyles = tv({
  // Fixed squares, never padding.
  base: "p-0",
  variants: {
    size: {
      sm: "size-6",
      md: "size-8",
      lg: "size-10",
    },
  },
  defaultVariants: { size: "md" },
});

export type IconButtonProps = Omit<ButtonProps, "children" | "size" | "fullWidth" | "shouldLoadingReplaceChildren" | "aria-label"> & {
  /** A Phosphor icon, by its component: `icon={X}`. */
  icon: PhosphorIcon;
  /** What the button does, in a few words. Its accessible name and its tooltip. */
  label: string;
  size?: "sm" | "md" | "lg";
  /** Show the label in a tooltip on hover and focus. Off where a tooltip would cover what's next to it. */
  tooltip?: boolean;
  /** Where the tooltip opens. */
  tooltipSide?: "top" | "bottom" | "left" | "right";
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, size = "md", variant = "ghost-neutral", tooltip = true, tooltipSide = "top", loading, className, ...props },
  ref,
) {
  const button = (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      loading={loading}
      shouldLoadingReplaceChildren
      aria-label={label}
      className={cn(iconButtonStyles({ size }), className)}
      {...props}
    >
      <Icon aria-hidden className={cn(ICON_SIZE[size], "shrink-0")} />
    </Button>
  );
  if (!tooltip) return button;
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={150} render={button} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={tooltipSide} sideOffset={6} className="z-50">
          <BaseTooltip.Popup className={cn(floating, popupMotion, "px-2 py-1 typography-caption-regular text-neutral-normal-default data-instant:transition-none")}>
            {label}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
});
