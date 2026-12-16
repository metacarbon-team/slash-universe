"use client";

// Spinner: something is running and the wait is short or unknown, like saving a setting or loading
// a panel's tab. A half circle that turns, at an icon's size, in the text color around it. In a
// button, use Button's loading instead; it shows this spinner.
//
//   <Spinner />                       announced as "Loading"
//   <Spinner label="Saving changes" />
//   <Spinner size="sm" aria-hidden /> when the text beside it already says it

import type { ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

// No color of its own: the arc is currentColor. Sizes are the icon sizes, so it can stand in for one.
export const spinnerStyles = tv({
  base: "inline-flex shrink-0 items-center justify-center [&>svg]:size-full motion-safe:[&>svg]:animate-spin",
  variants: {
    size: {
      sm: "size-icons-xs",
      md: "size-icons-md",
      lg: "size-icons-lg",
      xl: "size-icons-xl",
    },
  },
  defaultVariants: { size: "md" },
});

export type SpinnerProps = Omit<ComponentPropsWithoutRef<"span">, "children"> &
  VariantProps<typeof spinnerStyles> & {
    /** What's running, for screen readers. "Loading" by default. Not shown. */
    label?: string;
  };

export function Spinner({ size, label = "Loading", className, ...props }: SpinnerProps) {
  // Hidden, it's only a picture; otherwise it's a status that screen readers announce.
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  return (
    <span role={hidden ? undefined : "status"} className={spinnerStyles({ size, className })} {...props}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 3a9 9 0 0 1 0 18" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
      </svg>
      {hidden ? null : <span className="sr-only">{label}</span>}
    </span>
  );
}
