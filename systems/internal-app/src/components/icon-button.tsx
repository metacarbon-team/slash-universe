"use client";

// IconButton: an action shown as an icon alone. Its label is required: it's
// the accessible name, and the tooltip shows it on hover.
//
// To open a menu, render it as the trigger. The trigger's ref and props reach
// the button, through the tooltip when it's on:
//
//   <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" />} />

import type { ComponentProps, ReactElement } from "react";
import { useSurfaceTone } from "../lib/tone";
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
    // For a button on a surface in a status tone, like an alert's dismiss. Only ghost and secondary take it.
    tone: {
      neutral: "",
      info: "",
      success: "",
      warning: "",
      danger: "",
    },
  },
  compoundVariants: [
    // Ghost: the tone's icon on the surface; a white fill on hover, like a toned button at rest.
    { variant: "ghost", tone: "info", class: "text-info hover:bg-primary hover:text-info active:bg-primary data-popup-open:bg-primary data-popup-open:text-info" },
    { variant: "ghost", tone: "success", class: "text-success hover:bg-primary hover:text-success active:bg-primary data-popup-open:bg-primary data-popup-open:text-success" },
    { variant: "ghost", tone: "warning", class: "text-warning hover:bg-primary hover:text-warning active:bg-primary data-popup-open:bg-primary data-popup-open:text-warning" },
    { variant: "ghost", tone: "danger", class: "text-danger hover:bg-primary hover:text-danger active:bg-primary data-popup-open:bg-primary data-popup-open:text-danger" },
    // Secondary: the tone's border and icon on a white fill; the tone's tint on hover, like a toned button.
    { variant: "secondary", tone: "info", class: "border-info text-info hover:bg-info active:bg-info data-popup-open:bg-info" },
    { variant: "secondary", tone: "success", class: "border-success text-success hover:bg-success active:bg-success data-popup-open:bg-success" },
    { variant: "secondary", tone: "warning", class: "border-warning text-warning hover:bg-warning active:bg-warning data-popup-open:bg-warning" },
    { variant: "secondary", tone: "danger", class: "border-danger text-danger hover:bg-danger active:bg-danger data-popup-open:bg-danger" },
  ],
  defaultVariants: { variant: "ghost", size: "md", tone: "neutral" },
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

export function IconButton({ icon, label, tooltip = true, variant, size, tone, className, type = "button", ...props }: IconButtonProps) {
  // Inside a surface in a tone, like an alert, the button takes its tone unless one is given.
  const surface = useSurfaceTone();
  const button = (
    <button type={type} aria-label={label} className={iconButtonStyles({ variant, size, tone: tone ?? surface, className })} {...props}>
      {icon}
    </button>
  );
  return tooltip ? <Tooltip content={label}>{button}</Tooltip> : button;
}
