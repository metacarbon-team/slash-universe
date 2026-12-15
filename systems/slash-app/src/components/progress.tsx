"use client";

// Progress: how far a task has got, like uploading receipts or syncing transactions, as a bar or a
// circle. With a value, it fills toward the end; with `value={null}`, how long it takes isn't known,
// and a short bar slides across the track, or the circle's arc turns.
//
//   <Progress.Root value={40}>
//     <Progress.Label>Uploading 5 receipts</Progress.Label>
//     <Progress.Value />
//     <Progress.Track />
//   </Progress.Root>
//
//   <Progress.Root value={2} max={5} tone="success" aria-label="Steps done" aria-valuetext="2 of 5">
//     <Progress.Circle />
//     <Progress.Value>2 of 5</Progress.Value>
//   </Progress.Root>
//
// For an amount that isn't a task, like a card's spend against its limit, it's still a bar: label it
// with what it measures.

import { Progress as Base } from "@base-ui/react/progress";
import { createContext, useContext, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

// The tone is a text color on the track and the circle; the fill and the arc are currentColor, so the
// two read the same. The circle's track is the same color, faint.
export const progressStyles = tv({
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
    circle: "shrink-0 -rotate-90",
    circleTrack: "opacity-20",
    circleArc: "transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none",
  },
  variants: {
    tone: {
      accent: { track: "text-accent-subtle-default", circle: "text-accent-subtle-default" },
      neutral: { track: "text-neutral-prominent-default", circle: "text-neutral-prominent-default" },
      info: { track: "text-info-subtle-default", circle: "text-info-subtle-default" },
      success: { track: "text-success-subtle-default", circle: "text-success-subtle-default" },
      warning: { track: "text-warning-subtle-default", circle: "text-warning-subtle-default" },
      danger: { track: "text-danger-subtle-default", circle: "text-danger-subtle-default" },
    },
    size: {
      sm: { track: "h-1", circle: "size-4" },
      md: { track: "h-1.5", circle: "size-5" },
      lg: { track: "h-2", circle: "size-6" },
    },
    indeterminate: {
      true: { circle: "motion-safe:animate-spin" },
    },
  },
  defaultVariants: { tone: "accent", size: "md", indeterminate: false },
});

type ProgressVariants = VariantProps<typeof progressStyles>;
type ProgressContextValue = Required<Pick<ProgressVariants, "tone" | "size">> & { value: number | null; min: number; max: number };

const ProgressContext = createContext<ProgressContextValue>({ tone: "accent", size: "md", value: null, min: 0, max: 100 });

export type ProgressRootProps = Omit<ComponentPropsWithoutRef<typeof Base.Root>, "className"> &
  Omit<ProgressVariants, "indeterminate"> & {
    className?: string;
  };

/** The task: its value, from `min` to `max` (0 to 100), or `null` while its length isn't known. */
function Root({ tone = "accent", size = "md", value, min = 0, max = 100, className, children, ...props }: ProgressRootProps) {
  return (
    <ProgressContext.Provider value={{ tone: tone ?? "accent", size: size ?? "md", value, min, max }}>
      <Base.Root value={value} min={min} max={max} className={progressStyles().root({ className })} {...props}>
        {children}
      </Base.Root>
    </ProgressContext.Provider>
  );
}

/** What's running, at the start of the row: "Uploading 5 receipts". Names the progress for screen readers. */
function Label({ className, ...props }: Omit<ComponentPropsWithoutRef<typeof Base.Label>, "className"> & { className?: string }) {
  return <Base.Label className={progressStyles().label({ className })} {...props} />;
}

export type ProgressValueProps = Omit<ComponentPropsWithoutRef<typeof Base.Value>, "className" | "children"> & {
  /** Text in place of the percentage, like "2 of 5". Pass the same as `aria-valuetext` on the root. */
  children?: ReactNode;
  className?: string;
};

/** The percentage, at the end of the row; nothing while the length isn't known. Screen readers hear the root's value instead. */
function Value({ children, className, ...props }: ProgressValueProps) {
  return <Base.Value className={progressStyles().value({ className })} {...props}>{children !== undefined ? () => children : undefined}</Base.Value>;
}

/** The bar: a track the width of the row, under the label, with its fill. */
function Track({ className, ...props }: Omit<ComponentPropsWithoutRef<typeof Base.Track>, "className" | "children"> & { className?: string }) {
  const { tone, size } = useContext(ProgressContext);
  const s = progressStyles({ tone, size });
  return (
    <Base.Track className={s.track({ className })} {...props}>
      <Base.Indicator className={s.indicator()} />
    </Base.Track>
  );
}

const CIRCLE_PX = { sm: 16, md: 20, lg: 24 } as const;
const STROKE = 2;

/** The circle: a ring that fills clockwise from the top. Before a label or a value, or alone with an aria-label on the root. */
function Circle({ className }: { className?: string }) {
  const { tone, size, value, min, max } = useContext(ProgressContext);
  const indeterminate = value === null;
  const s = progressStyles({ tone, size, indeterminate });
  const px = CIRCLE_PX[size];
  const r = (px - STROKE) / 2;
  // The arc's length out of 100 (pathLength), so the offset is the part left to fill.
  const filled = indeterminate ? 25 : max > min ? Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100) : 0;
  return (
    <svg viewBox={`0 0 ${px} ${px}`} fill="none" aria-hidden className={s.circle({ className })}>
      <circle cx={px / 2} cy={px / 2} r={r} stroke="currentColor" strokeWidth={STROKE} className={s.circleTrack()} />
      {filled > 0 ? (
        <circle cx={px / 2} cy={px / 2} r={r} stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - filled} className={s.circleArc()} />
      ) : null}
    </svg>
  );
}

export const Progress = { Root, Label, Value, Track, Circle };
