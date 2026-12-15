"use client";

// Progress bar: how far a task has got, like uploading receipts or syncing transactions. With a value,
// the bar fills toward the end; with `value={null}`, how long it takes isn't known, and a short bar
// slides across the track. For a figure that's part of a whole in little room, use Progress circle.
//
//   <ProgressBar.Root value={40}>
//     <ProgressBar.Label>Uploading 5 receipts</ProgressBar.Label>
//     <ProgressBar.Value />
//     <ProgressBar.Track />
//   </ProgressBar.Root>
//
// For an amount that isn't a task, like a card's spend against its limit, it's still a bar: label it
// with what it measures.

import { Progress as Base } from "@base-ui/react/progress";
import { createContext, useContext, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

// The color is a text color on the track; the fill is currentColor.
export const progressBarStyles = tv({
  slots: {
    root: "flex w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5",
    label: "min-w-0 flex-1 truncate typography-body-medium text-neutral-normal-default",
    value: "ml-auto shrink-0 typography-body-medium text-neutral-subtle-default tabular-nums",
    track: "relative basis-full overflow-hidden rounded-2xs bg-neutral-muted-default",
    indicator: [
      "h-full rounded-2xs bg-current transition-[width] duration-300 ease-out motion-reduce:transition-none",
      // Unknown length: a bar 40% wide slides across. With reduced motion it fills the track and fades.
      "data-indeterminate:w-2/5 motion-safe:data-indeterminate:animate-[progress-slide_1.4s_ease-in-out_infinite]",
      "motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-pulse",
    ],
  },
  variants: {
    color: {
      accent: { track: "text-accent-subtle-default" },
      neutral: { track: "text-neutral-prominent-default" },
      info: { track: "text-info-subtle-default" },
      success: { track: "text-success-subtle-default" },
      warning: { track: "text-warning-subtle-default" },
      danger: { track: "text-danger-subtle-default" },
    },
    size: {
      sm: { track: "h-1" },
      md: { track: "h-1.5" },
      lg: { track: "h-2" },
    },
  },
  defaultVariants: { color: "accent", size: "md" },
});

type ProgressBarVariants = VariantProps<typeof progressBarStyles>;

const ProgressBarContext = createContext<Required<ProgressBarVariants>>({ color: "accent", size: "md" });

export type ProgressBarRootProps = Omit<ComponentPropsWithoutRef<typeof Base.Root>, "className" | "color"> & ProgressBarVariants & { className?: string };

/** The task: its value, from `min` to `max` (0 to 100), or `null` while its length isn't known. */
function Root({ color = "accent", size = "md", className, children, ...props }: ProgressBarRootProps) {
  return (
    <ProgressBarContext.Provider value={{ color: color ?? "accent", size: size ?? "md" }}>
      <Base.Root className={progressBarStyles().root({ className })} {...props}>
        {children}
      </Base.Root>
    </ProgressBarContext.Provider>
  );
}

/** What's running, at the start of the row: "Uploading 5 receipts". Names the bar for screen readers. */
function Label({ className, ...props }: Omit<ComponentPropsWithoutRef<typeof Base.Label>, "className"> & { className?: string }) {
  return <Base.Label className={progressBarStyles().label({ className })} {...props} />;
}

export type ProgressBarValueProps = Omit<ComponentPropsWithoutRef<typeof Base.Value>, "className" | "children"> & {
  /** Text in place of the percentage, like "2 of 5". Pass the same as `aria-valuetext` on the root. */
  children?: ReactNode;
  className?: string;
};

/** The percentage, at the end of the row; nothing while the length isn't known. Screen readers hear the root's value instead. */
function Value({ children, className, ...props }: ProgressBarValueProps) {
  return <Base.Value className={progressBarStyles().value({ className })} {...props}>{children !== undefined ? () => children : undefined}</Base.Value>;
}

/** The bar: a track the width of the row, under the label, with its fill. */
function Track({ className, ...props }: Omit<ComponentPropsWithoutRef<typeof Base.Track>, "className" | "children"> & { className?: string }) {
  const { color, size } = useContext(ProgressBarContext);
  const s = progressBarStyles({ color, size });
  return (
    <Base.Track className={s.track({ className })} {...props}>
      <Base.Indicator className={s.indicator()} />
    </Base.Track>
  );
}

/** A task's progress as a bar, as compound parts. */
export const ProgressBar = { Root, Label, Value, Track };
