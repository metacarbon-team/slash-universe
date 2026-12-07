"use client";

// Button: starts an action. For a link that looks like a button, put
// buttonStyles() on the <a> instead.

import type { ComponentProps, ReactNode } from "react";
import { useSurfaceTone } from "../lib/tone";
import { tv, type VariantProps } from "../lib/tv";
import { Spinner } from "./spinner";

export const buttonStyles = tv({
  // Pressing scales it to 97%: not while disabled or loading, and not when reduced motion is on.
  base: "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm whitespace-nowrap transition select-none disabled:text-disabled aria-busy:cursor-progress motion-safe:not-disabled:not-aria-busy:active:scale-97 [&_svg]:size-icon-md [&_svg]:shrink-0",
  variants: {
    variant: {
      default:
        "border border-tertiary bg-primary text-primary hover:bg-tertiary active:bg-muted disabled:border-divider-secondary disabled:bg-secondary",
      cta: "bg-inverse-primary text-inverse-primary hover:bg-inverse-tertiary active:bg-inverse-secondary disabled:bg-muted",
      ghost: "text-primary hover:bg-muted active:bg-selected disabled:bg-transparent",
      danger:
        "border border-tertiary bg-primary text-danger hover:border-danger hover:bg-danger active:border-danger active:bg-danger disabled:border-divider-secondary disabled:bg-secondary",
      "danger-bold": "bg-danger-bold text-on-solid hover:bg-danger-bold-hover active:bg-danger-bold-hover disabled:bg-muted",
    },
    size: {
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
    /** Shows a spinner and blocks clicks, without greying the button out. */
    loading?: boolean;
  };

export function Button({ variant, size, tone, icon, iconEnd, loading = false, className, children, type = "button", onClick, ...props }: ButtonProps) {
  // Inside a surface in a tone, like an alert, the button takes its tone unless one is given.
  const surface = useSurfaceTone();
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      data-loading={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      className={buttonStyles({ variant, size, tone: tone ?? surface, className })}
      {...props}
    >
      {loading ? <Spinner aria-hidden /> : icon}
      {children}
      {iconEnd}
    </button>
  );
}
