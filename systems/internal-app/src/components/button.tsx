"use client";

// Button: starts an action. For a link that looks like a button, put
// buttonStyles() on the <a> instead.
//
// With `pressed` or `defaultPressed` it's a toggle: it stays on until it's
// clicked again, like "Show resolved". Its label stays the same either way.

import { Toggle } from "@base-ui/react/toggle";
import type { ComponentProps, ReactNode } from "react";
import { useSurfaceTone } from "../lib/tone";
import { tv, type VariantProps } from "../lib/tv";
import { Spinner } from "./spinner";

export const buttonStyles = tv({
  // Pressing scales it to 97%: not while disabled or loading, and not when reduced motion is on.
  base: "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm whitespace-nowrap transition select-none disabled:text-disabled aria-busy:cursor-progress motion-safe:not-disabled:not-aria-busy:active:scale-97 [&_svg]:size-icon-md [&_svg]:shrink-0",
  variants: {
    variant: {
      // Default and ghost can be toggles: while on, they keep the fill of a press.
      default:
        "border border-tertiary bg-primary text-primary hover:bg-tertiary active:bg-muted data-pressed:bg-muted disabled:border-divider-secondary disabled:bg-secondary",
      cta: "bg-inverse-primary text-inverse-primary hover:bg-inverse-tertiary active:bg-inverse-secondary disabled:bg-muted",
      ghost: "text-primary hover:bg-muted active:bg-selected data-pressed:bg-muted disabled:bg-transparent",
      danger:
        "border border-tertiary bg-primary text-danger hover:border-danger hover:bg-danger active:border-danger active:bg-danger disabled:border-divider-secondary disabled:bg-secondary",
      "danger-bold": "bg-danger-bold text-on-solid hover:bg-danger-bold-hover active:bg-danger-bold-hover disabled:bg-muted",
    },
    size: {
      // For a chip of buttons, like a frame's label: as tall as an xs IconButton, with a 12px icon.
      xs: "h-control-xs gap-1 px-1.5 text-label-12-medium [&_svg]:size-icon-sm",
      sm: "h-control-sm px-2.5 text-label-13-medium",
      md: "h-control-md px-3 text-label-14-medium",
      lg: "h-control-lg px-4 text-label-14-medium",
    },
    // For a button on a surface in a status tone, like an alert. Only default and ghost take it.
    tone: {
      neutral: "",
      info: "",
      success: "",
      warning: "",
      danger: "",
    },
  },
  compoundVariants: [
    // Default: the tone's border and label on a white fill; the tone's tint on hover.
    { variant: "default", tone: "info", class: "border-info text-info hover:bg-info active:bg-info" },
    { variant: "default", tone: "success", class: "border-success text-success hover:bg-success active:bg-success" },
    { variant: "default", tone: "warning", class: "border-warning text-warning hover:bg-warning active:bg-warning" },
    { variant: "default", tone: "danger", class: "border-danger text-danger hover:bg-danger active:bg-danger" },
    // Ghost: the tone's label on the surface; a white fill on hover, like a default button at rest.
    { variant: "ghost", tone: "info", class: "text-info hover:bg-primary active:bg-primary" },
    { variant: "ghost", tone: "success", class: "text-success hover:bg-primary active:bg-primary" },
    { variant: "ghost", tone: "warning", class: "text-warning hover:bg-primary active:bg-primary" },
    { variant: "ghost", tone: "danger", class: "text-danger hover:bg-primary active:bg-primary" },
  ],
  defaultVariants: { variant: "default", size: "md", tone: "neutral" },
});

export type ButtonProps = Omit<ComponentProps<"button">, "children"> &
  VariantProps<typeof buttonStyles> & {
    children: ReactNode;
    /** An icon before the label. Replaced by a spinner while loading. */
    icon?: ReactNode;
    /** An icon after the label, like a caret or an arrow. */
    iconEnd?: ReactNode;
    /** Shows a spinner and blocks clicks, without greying the button out. Not on a toggle. */
    loading?: boolean;
    /** Makes it a toggle, on or off. Default and ghost only. Use when controlled. */
    pressed?: boolean;
    /** Makes it a toggle that starts on or off. */
    defaultPressed?: boolean;
    /** Called when a toggle is clicked, with whether it's now on. */
    onPressedChange?: (pressed: boolean) => void;
  };

export function Button({
  variant,
  size,
  tone,
  icon,
  iconEnd,
  loading = false,
  pressed,
  defaultPressed,
  onPressedChange,
  className,
  children,
  type = "button",
  onClick,
  ...props
}: ButtonProps) {
  // Inside a surface in a tone, like an alert, the button takes its tone unless one is given.
  const surface = useSurfaceTone();
  const classes = buttonStyles({ variant, size, tone: tone ?? surface, className });
  const content = (
    <>
      {loading ? <Spinner aria-hidden /> : icon}
      {children}
      {iconEnd}
    </>
  );
  if (pressed !== undefined || defaultPressed !== undefined) {
    // Toggle adds aria-pressed and data-pressed, and keeps the state when it's not controlled.
    return (
      <Toggle
        pressed={pressed}
        defaultPressed={defaultPressed}
        onPressedChange={(next) => onPressedChange?.(next)}
        disabled={props.disabled}
        render={<button type={type} onClick={onClick} className={classes} {...props} />}
      >
        {content}
      </Toggle>
    );
  }
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      data-loading={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      className={classes}
      {...props}
    >
      {content}
    </button>
  );
}
