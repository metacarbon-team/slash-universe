"use client";

// IconButton: an action shown as an icon alone. Its label is required: it's
// the accessible name, and the tooltip shows it on hover.
//
// To open a menu, render it as the trigger. The trigger's ref and props reach
// the button, through the tooltip when it's on:
//
//   <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" />} />

import type { ComponentProps, ReactElement } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { Tooltip } from "./tooltip";

export const iconButtonStyles = tv({
  // The icon is 16px at every size.
  base: "inline-flex shrink-0 items-center justify-center rounded-sm transition select-none disabled:text-disabled [&_svg]:size-icon-md [&_svg]:shrink-0",
  variants: {
    variant: {
      ghost: "text-secondary hover:bg-muted hover:text-primary active:bg-selected data-popup-open:bg-muted data-popup-open:text-primary disabled:bg-transparent",
      // Quieter than ghost, for buttons that sit among tertiary text, like a breadcrumb's caret.
      muted: "text-tertiary hover:bg-muted hover:text-primary active:bg-selected data-popup-open:bg-muted data-popup-open:text-primary disabled:bg-transparent",
      secondary:
        "border border-tertiary bg-primary text-primary hover:bg-tertiary active:bg-muted data-popup-open:bg-muted disabled:bg-secondary",
      primary: "bg-inverse-primary text-inverse-primary hover:bg-inverse-tertiary active:bg-inverse-secondary disabled:bg-muted",
    },
    // Always square: one fixed width and height per size, never padding.
    size: {
      xs: "size-control-xs",
      sm: "size-control-sm",
      md: "size-control-md",
      lg: "size-control-lg",
    },
  },
  defaultVariants: { variant: "ghost", size: "md" },
});

export type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> &
  VariantProps<typeof iconButtonStyles> & {
    /** The icon, like <MagnifyingGlass />. Pass it unsized: it's 16px at every size. */
    icon: ReactElement;
    /** What the button does, in a few words. Its accessible name and tooltip. */
    label: string;
    /** Show the label in a tooltip on hover. On by default. */
    tooltip?: boolean;
  };

export function IconButton({ icon, label, tooltip = true, variant, size, className, type = "button", ...props }: IconButtonProps) {
  const button = (
    <button type={type} aria-label={label} className={iconButtonStyles({ variant, size, className })} {...props}>
      {icon}
    </button>
  );
  return tooltip ? <Tooltip content={label}>{button}</Tooltip> : button;
}
