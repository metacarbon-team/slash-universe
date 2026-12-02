// Badge: a short label on a row or a title, like an area or a state. The
// default is a fill, quiet in tables and rows; outlined adds a border. Neutral
// unless a tone marks a state.

import type { ComponentProps, ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

// Every badge has a 1px border, transparent by default, so both variants are the same size.
// Classes merge in order, last wins: base, tone, variant, then the compounds, so outlined can swap a fill.
export const badgeStyles = tv({
  slots: {
    base: "inline-flex shrink-0 items-center gap-1 rounded-sm border border-transparent whitespace-nowrap [&_svg]:size-icon-sm [&_svg]:shrink-0",
    dot: "size-1.5 shrink-0 rounded-full",
  },
  variants: {
    tone: {
      neutral: { base: "bg-muted text-secondary" },
      info: { base: "bg-info text-info" },
      success: { base: "bg-success text-success" },
      warning: { base: "bg-warning text-warning" },
      danger: { base: "bg-danger text-danger" },
    },
    variant: {
      default: {},
      outlined: {},
    },
    size: {
      sm: { base: "px-1 text-label-11-medium" },
      md: { base: "px-1.5 py-0.5 text-label-12" },
    },
    dot: {
      info: { dot: "bg-info-solid" },
      success: { dot: "bg-success-solid" },
      warning: { dot: "bg-warning-solid" },
      danger: { dot: "bg-danger-solid" },
    },
  },
  compoundVariants: [
    // Outlined: a border in the tone's color. Neutral goes white, so the border shows.
    { variant: "outlined", tone: "neutral", class: { base: "border-tertiary bg-primary" } },
    { variant: "outlined", tone: "info", class: { base: "border-info" } },
    { variant: "outlined", tone: "success", class: { base: "border-success" } },
    { variant: "outlined", tone: "warning", class: { base: "border-warning" } },
    { variant: "outlined", tone: "danger", class: { base: "border-danger" } },
  ],
  defaultVariants: { tone: "neutral", variant: "default", size: "md" },
});

type Status = "info" | "success" | "warning" | "danger";

export type BadgeProps = Omit<ComponentProps<"span">, "children"> &
  Omit<VariantProps<typeof badgeStyles>, "dot"> & {
    children: ReactNode;
    /** A status dot before the label, on a neutral badge: "● Live". */
    dot?: Status;
    /** A small icon before the label. */
    icon?: ReactNode;
  };

export function Badge({ variant, tone, size, dot, icon, className, children, ...props }: BadgeProps) {
  const s = badgeStyles({ variant, tone, size, dot });
  return (
    <span className={s.base({ className })} {...props}>
      {dot ? <span aria-hidden className={s.dot()} /> : null}
      {icon}
      {children}
    </span>
  );
}
