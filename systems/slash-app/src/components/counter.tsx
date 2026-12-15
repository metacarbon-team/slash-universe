// Counter: how many things are there, after a label, like a tab's or a sidebar item's. Slash's counter:
// 20px tall and at least as wide, 4px sides, the counter text style; sm is 16px and lg 24px. Accent when the things need the
// person, neutral when they don't; success, warning, danger and info for a count of things in that state.
// Its border darkens while what it sits in is hovered or focused, and it fades when that's disabled.
//
//   <Tabs.Tab value="action">Action required <Counter color="accent">3</Counter></Tabs.Tab>

import type { ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const counterStyles = tv({
  base: "inline-flex shrink-0 items-center justify-center border whitespace-nowrap tabular-nums antialiased transition-colors duration-100 ease-out",
  variants: {
    // md is the counter on a tab or an item; sm sits beside small text; lg beside large text, like a large field's.
    size: {
      sm: "h-4 min-w-4 rounded-2xs px-0.75 typography-number-extra-small",
      md: "h-5 min-w-5 rounded-xs px-1 typography-counter-default",
      lg: "h-6 min-w-6 rounded-sm px-1.5 typography-counter-default",
    },
    // Each color: its rest, its hover (hover-in: the control it sits in is hovered or focused), its disabled.
    color: {
      neutral: [
        "bg-neutral-prominent-default border-neutral-prominent-default text-neutral-prominent-default",
        "hover-in:bg-neutral-prominent-hover hover-in:border-neutral-prominent-hover hover-in:text-neutral-prominent-hover",
        "disabled-in:bg-neutral-prominent-disabled data-disabled:bg-neutral-prominent-disabled disabled-in:border-neutral-prominent-disabled data-disabled:border-neutral-prominent-disabled disabled-in:text-neutral-normal-disabled data-disabled:text-neutral-normal-disabled",
      ],
      accent: [
        "bg-accent-normal-default border-accent-normal-default text-accent-normal-default",
        "hover-in:bg-accent-normal-hover hover-in:border-accent-normal-hover",
        "disabled-in:bg-accent-normal-disabled data-disabled:bg-accent-normal-disabled disabled-in:border-accent-normal-disabled data-disabled:border-accent-normal-disabled disabled-in:text-accent-normal-disabled data-disabled:text-accent-normal-disabled",
      ],
      success: [
        "bg-success-prominent-default border-success-prominent-default text-success-normal-default",
        "hover-in:bg-success-prominent-hover hover-in:border-success-prominent-hover",
        "disabled-in:bg-success-prominent-disabled data-disabled:bg-success-prominent-disabled disabled-in:border-success-prominent-disabled data-disabled:border-success-prominent-disabled disabled-in:text-success-normal-disabled data-disabled:text-success-normal-disabled",
      ],
      warning: [
        "bg-warning-prominent-default border-warning-prominent-default text-warning-normal-default",
        "hover-in:bg-warning-prominent-hover hover-in:border-warning-prominent-hover",
        "disabled-in:bg-warning-prominent-disabled data-disabled:bg-warning-prominent-disabled disabled-in:border-warning-prominent-disabled data-disabled:border-warning-prominent-disabled disabled-in:text-warning-normal-disabled data-disabled:text-warning-normal-disabled",
      ],
      danger: [
        "bg-danger-prominent-default border-danger-prominent-default text-danger-normal-default",
        "hover-in:bg-danger-prominent-hover hover-in:border-danger-prominent-hover",
        "disabled-in:bg-danger-prominent-disabled data-disabled:bg-danger-prominent-disabled disabled-in:border-danger-prominent-disabled data-disabled:border-danger-prominent-disabled disabled-in:text-danger-normal-disabled data-disabled:text-danger-normal-disabled",
      ],
      info: [
        "bg-info-subtle-default border-info-normal-default text-info-normal-default",
        "hover-in:border-info-bold-default",
        "disabled-in:bg-info-prominent-disabled data-disabled:bg-info-prominent-disabled disabled-in:border-info-normal-disabled data-disabled:border-info-normal-disabled disabled-in:text-info-normal-disabled data-disabled:text-info-normal-disabled",
      ],
    },
  },
  defaultVariants: { size: "md", color: "neutral" },
});

export type CounterProps = Omit<ComponentPropsWithoutRef<"span">, "color"> &
  VariantProps<typeof counterStyles> & {
    /** Fades it, for a count beside something turned off. A disabled tab or item does this on its own. */
    disabled?: boolean;
  };

/** A count after a label. Its children are the number. */
export function Counter({ size, color, disabled, className, ...props }: CounterProps) {
  return <span data-slot="counter" data-disabled={disabled || undefined} className={counterStyles({ size, color, className })} {...props} />;
}
