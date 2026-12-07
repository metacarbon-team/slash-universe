"use client";

// Spinner: something is running and the wait is short or unknown, like saving a
// setting or loading a menu's items. In a button, use Button's loading instead.
// For a page or a panel whose content is on its way, use Skeleton in its shape.
//
//   <Spinner />                       announced as "Loading"
//   <Spinner label="Saving changes" />
//   <Spinner aria-hidden />           when the text beside it already says it

import { CircleNotch } from "@phosphor-icons/react";
import type { ComponentProps } from "react";
import { tv, type VariantProps } from "../lib/tv";

// No color of its own: it takes the text color around it.
export const spinnerStyles = tv({
  base: "inline-flex shrink-0 items-center justify-center [&>svg]:size-full motion-safe:[&>svg]:animate-spin",
  variants: {
    size: {
      sm: "size-icon-sm",
      md: "size-icon-md",
    },
  },
  defaultVariants: { size: "md" },
});

export type SpinnerProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof spinnerStyles> & {
    /** What's running, for screen readers. "Loading" by default. Not shown. */
    label?: string;
  };

export function Spinner({ size, label = "Loading", className, ...props }: SpinnerProps) {
  // Hidden, it's only a picture; otherwise it's a status that screen readers announce.
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  return (
    <span role={hidden ? undefined : "status"} className={spinnerStyles({ size, className })} {...props}>
      <CircleNotch aria-hidden />
      {hidden ? null : <span className="sr-only">{label}</span>}
    </span>
  );
}
