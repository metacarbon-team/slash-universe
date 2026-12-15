"use client";

// Badge: Slash's Tag. A short label for a state or a count: filled or outlined, in a color, at a size.
// Something before or after the label goes in leftSlot or rightSlot; removable adds a remove button.
//
//   <Badge color="success" leftSlot={<CheckCircle />}>Approved</Badge>
//   <Badge size="counter" type="counter" color="accent">3</Badge>

import { X } from "@phosphor-icons/react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { cn, tv, type VariantProps } from "../lib/tv";

export const badgeStyles = tv({
  slots: {
    root: "inline-flex w-fit shrink-0 grow-0 items-center justify-center whitespace-nowrap antialiased [&_svg]:shrink-0",
    label: "min-w-0 truncate",
    remove: [
      "-mr-0.5 flex size-4 cursor-pointer items-center justify-center rounded-xs text-neutral-subtle-default transition-colors hover:text-neutral-normal-default",
      focusRing,
    ],
  },
  variants: {
    size: {
      xs: { root: "h-5 gap-1 rounded-xs px-1.5 typography-caption-regular [&_svg]:size-icons-xs" },
      small: { root: "h-6 gap-1 px-2 typography-body-regular [&_svg]:size-icons-sm" },
      // Chip-sized, and medium: it reads as something to act on, not a passive label.
      md: { root: "h-8 gap-1 px-2.5 typography-body-medium [&_svg]:size-icons-md" },
      counter: { root: "h-5 min-w-5 rounded-xs px-1.5 typography-counter-default tabular-nums" },
    },
    type: {
      filled: { root: "border-0" },
      // A normal border over the color's subtle fill; the colors are set below.
      outlined: { root: "border" },
      counter: { root: "border" },
    },
    color: {
      neutral: { root: "border-neutral-prominent-default bg-neutral-prominent-default text-neutral-normal-default" },
      accent: { root: "border-accent-normal-default bg-accent-prominent-default text-accent-normal-default" },
      info: { root: "border-info-prominent-default bg-info-prominent-default text-info-normal-default" },
      success: { root: "border-success-prominent-default bg-success-prominent-default text-success-normal-default" },
      warning: { root: "border-warning-prominent-default bg-warning-prominent-default text-warning-normal-default" },
      danger: { root: "border-danger-prominent-default bg-danger-prominent-default text-danger-normal-default" },
      muted: { root: "bg-neutral-prominent-default text-neutral-normal-default" },
      counter: { root: "border-neutral-prominent-default bg-neutral-prominent-default text-neutral-prominent-default" },
    },
    radius: {
      regular: { root: "rounded-sm" },
      small: { root: "rounded-xs" },
      full: { root: "rounded-full" },
      none: { root: "rounded-none" },
    },
    multiLine: { true: { root: "h-auto py-0.5 whitespace-normal", label: "break-words whitespace-normal" } },
    disabled: { true: { root: "opacity-50", remove: "pointer-events-none" } },
  },
  compoundVariants: [
    { type: "outlined", color: "neutral", class: { root: "border-neutral-normal-default bg-neutral-subtle-default" } },
    { type: "outlined", color: "muted", class: { root: "border-neutral-normal-default bg-neutral-subtle-default" } },
    { type: "outlined", color: "counter", class: { root: "border-neutral-normal-default bg-neutral-subtle-default" } },
    { type: "outlined", color: "accent", class: { root: "border-accent-normal-default bg-accent-subtle-default" } },
    { type: "outlined", color: "info", class: { root: "border-info-normal-default bg-info-subtle-default" } },
    { type: "outlined", color: "success", class: { root: "border-success-normal-default bg-success-subtle-default" } },
    { type: "outlined", color: "warning", class: { root: "border-warning-normal-default bg-warning-subtle-default" } },
    { type: "outlined", color: "danger", class: { root: "border-danger-normal-default bg-danger-subtle-default" } },
    // A counter in accent, like a tab's count of things that need attention.
    { type: "counter", color: "accent", class: { root: "border-accent-normal-default bg-accent-normal-default text-accent-normal-default" } },
    // The counter size keeps its small radius, whatever the radius.
    { size: ["xs", "counter"], radius: "regular", class: { root: "rounded-xs" } },
  ],
  defaultVariants: { size: "small", type: "filled", color: "neutral", radius: "regular" },
});

type TagVariants = VariantProps<typeof badgeStyles>;

export type BadgeProps = Omit<ComponentPropsWithoutRef<"span">, "color"> &
  TagVariants & {
    /** Before the label: an icon, an avatar or a dot. Sized by the badge. */
    leftSlot?: ReactNode;
    /** After the label. Wins over the remove button when both are set. */
    rightSlot?: ReactNode;
    /** A remove (×) button after the label. */
    removable?: boolean;
    onRemove?: () => void;
    /** The remove button's name. Defaults to "Remove <label>". */
    removeAriaLabel?: string;
  };

export function Badge({ size, type, color, radius, multiLine, disabled, leftSlot, rightSlot, removable, onRemove, removeAriaLabel, className, children, ...props }: BadgeProps) {
  const s = badgeStyles({ size, type, color, radius, multiLine, disabled });
  const trailing =
    rightSlot ??
    (removable ? (
      <button
        type="button"
        aria-label={removeAriaLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")}
        disabled={Boolean(disabled)}
        // A badge can sit in a clickable row; removing it never opens the row too.
        onClick={(event) => {
          event.stopPropagation();
          onRemove?.();
        }}
        className={s.remove()}
      >
        <X aria-hidden className="size-icons-xs" />
      </button>
    ) : null);
  return (
    <span className={s.root({ className })} {...props}>
      {leftSlot}
      <span className={s.label()}>{children}</span>
      {trailing}
    </span>
  );
}
