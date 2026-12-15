"use client";

// Progress circle: a part of a whole as a ring that fills clockwise from the top, in little room. Before
// a figure, like an aggregation's (12 of 20 receipts), or alone with an aria-label. It always has a
// value: while how long something takes isn't known, use a Spinner.
//
//   <ProgressCircle value={60} aria-label="Receipts matched" />
//   <Aggregations.Item leading={<ProgressCircle value={12} max={20} size="sm" aria-hidden />} value="12 of 20" label="matched" />

import { Progress as Base } from "@base-ui/react/progress";
import type { ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

// The tone is a text color; the arc is currentColor, and the track the same color, faint.
export const progressCircleStyles = tv({
  slots: {
    root: "inline-flex shrink-0",
    svg: "-rotate-90",
    track: "opacity-20",
    arc: "transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none",
  },
  variants: {
    tone: {
      accent: { root: "text-accent-subtle-default" },
      neutral: { root: "text-neutral-prominent-default" },
      info: { root: "text-info-subtle-default" },
      success: { root: "text-success-subtle-default" },
      warning: { root: "text-warning-subtle-default" },
      danger: { root: "text-danger-subtle-default" },
    },
    size: {
      sm: { svg: "size-4" },
      md: { svg: "size-5" },
      lg: { svg: "size-6" },
    },
  },
  defaultVariants: { tone: "accent", size: "md" },
});

const PX = { sm: 16, md: 20, lg: 24 } as const;
const STROKE = 2;

export type ProgressCircleProps = Omit<ComponentPropsWithoutRef<typeof Base.Root>, "className" | "children" | "value"> &
  VariantProps<typeof progressCircleStyles> & {
    /** How much is done, from `min` to `max` (0 to 100). */
    value: number;
    className?: string;
  };

/** The ring, a progressbar for screen readers: give it an aria-label, or aria-hidden beside a figure that says the same. */
export function ProgressCircle({ tone, size = "md", value, min = 0, max = 100, className, ...props }: ProgressCircleProps) {
  const s = progressCircleStyles({ tone, size });
  const px = PX[size ?? "md"];
  const r = (px - STROKE) / 2;
  // The arc's length out of 100 (pathLength), so the offset is the part left to fill.
  const filled = max > min ? Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100) : 0;
  return (
    <Base.Root value={value} min={min} max={max} className={s.root({ className })} {...props}>
      <svg viewBox={`0 0 ${px} ${px}`} fill="none" aria-hidden className={s.svg()}>
        <circle cx={px / 2} cy={px / 2} r={r} stroke="currentColor" strokeWidth={STROKE} className={s.track()} />
        {filled > 0 ? (
          <circle cx={px / 2} cy={px / 2} r={r} stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - filled} className={s.arc()} />
        ) : null}
      </svg>
    </Base.Root>
  );
}
