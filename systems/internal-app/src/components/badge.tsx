// Badge: a short label on a row or a title, like an area or a state. Neutral
// by default; a status color only when it marks a state.

import type { ComponentProps, ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const badgeStyles = tv({
  slots: {
    base: "inline-flex shrink-0 items-center gap-1 rounded-sm border whitespace-nowrap [&_svg]:size-icon-sm [&_svg]:shrink-0",
    dot: "size-1.5 shrink-0 rounded-full",
  },
  variants: {
    variant: {
      neutral: { base: "border-tertiary bg-primary text-secondary" },
      info: { base: "border-transparent bg-info text-info" },
      success: { base: "border-transparent bg-success text-success" },
      warning: { base: "border-transparent bg-warning text-warning" },
      danger: { base: "border-transparent bg-danger text-danger" },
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
  defaultVariants: { variant: "neutral", size: "md" },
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

export function Badge({ variant, size, dot, icon, className, children, ...props }: BadgeProps) {
  const s = badgeStyles({ variant, size, dot });
  return (
    <span className={s.base({ className })} {...props}>
      {dot ? <span aria-hidden className={s.dot()} /> : null}
      {icon}
      {children}
    </span>
  );
}
