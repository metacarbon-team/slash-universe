"use client";

// IconButton: Slash's icon-only button, an action as an icon alone, in any Button variant. Always square:
// 24, 32 or 40px, with a 14, 16 or 20px icon. Its label is required: it's the accessible name, and
// a tooltip shows it on hover and focus.
//
//   <IconButton icon={DotsThree} label="More actions" variant="ghost-neutral" />
//
// To make it another component's trigger, make it the trigger's child; its ref and props reach the button:
//   <Drawer.Close><IconButton icon={X} label="Close" /></Drawer.Close>

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { forwardRef } from "react";
import { cn, tv } from "../lib/tv";
import { Button, ICON_SIZE, type ButtonProps } from "./button";
import { Tooltip } from "./tooltip";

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
      data-slot="icon-button"
      className={cn(iconButtonStyles({ size }), className)}
      {...props}
    >
      <Icon aria-hidden className={cn(ICON_SIZE[size], "shrink-0")} />
    </Button>
  );
  if (!tooltip) return button;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>{button}</Tooltip.Trigger>
      <Tooltip.Popup side={tooltipSide}>{label}</Tooltip.Popup>
    </Tooltip.Root>
  );
});
