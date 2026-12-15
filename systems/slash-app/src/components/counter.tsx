// Counter: how many things are there, after a label, like a tab's or a sidebar item's. Slash's counter:
// 20px, the counter text style, at least as wide as tall. Accent when the things need the person,
// neutral when they don't.
//
//   <Tabs.Tab value="action">Action required <Counter color="accent">3</Counter></Tabs.Tab>

import type { ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const counterStyles = tv({
  base: "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-xs border px-1.5 whitespace-nowrap typography-counter-default tabular-nums antialiased",
  variants: {
    color: {
      neutral: "border-neutral-prominent-default bg-neutral-prominent-default text-neutral-prominent-default",
      accent: "border-accent-normal-default bg-accent-normal-default text-accent-normal-default",
    },
  },
  defaultVariants: { color: "neutral" },
});

export type CounterProps = Omit<ComponentPropsWithoutRef<"span">, "color"> & VariantProps<typeof counterStyles>;

/** A count after a label. Its children are the number. */
export function Counter({ color, className, ...props }: CounterProps) {
  return <span className={counterStyles({ color, className })} {...props} />;
}
