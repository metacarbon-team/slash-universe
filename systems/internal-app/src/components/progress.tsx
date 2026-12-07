"use client";

// Progress: how far a task has got, like uploading screenshots or publishing a
// version. With a value, the bar fills toward the end. With `value={null}`, how
// long it takes isn't known, and a shorter bar slides across the track.
//
//   <Progress label="Uploading 3 screenshots" value={40} />
//   <Progress label="Publishing version 4" value={null} />
//   <Progress label="Screenshots" value={2} max={5} meta="2 of 5" />
//
// For an amount that isn't a task, like storage used, use Meter.

import { Progress as Base } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { fieldLabel } from "../lib/styles";
import { cn, tv } from "../lib/tv";

/** The label row and bar that Progress and Meter share. */
export const progressStyles = tv({
  slots: {
    root: "grid w-full min-w-0 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5",
    label: cn(fieldLabel, "cursor-default"),
    value: "text-right text-label-13 text-secondary tabular-nums",
    track: "col-span-2 h-1 overflow-hidden rounded-full bg-selected",
    indicator: "h-full rounded-full bg-inverse-primary transition-[width] duration-(--duration-base)",
  },
});

export type ProgressProps = Omit<Base.Root.Props, "className" | "children" | "render" | "aria-label"> & {
  /** What's running, above the bar: "Uploading 3 screenshots". Without one, pass aria-label. */
  label?: ReactNode;
  /** Names the bar when there's no label. */
  "aria-label"?: string;
  /** Text in place of the percentage, like "2 of 5". Screen readers hear it too when it's a string. */
  meta?: ReactNode;
  /** Shows the percentage, or meta, at the end of the label row. On by default when there's a label. */
  showValue?: boolean;
  className?: string;
};

export function Progress({ label, meta, showValue = true, className, ...props }: ProgressProps) {
  const s = progressStyles();
  const valueText = typeof meta === "string" ? meta : undefined;
  return (
    <Base.Root {...props} aria-valuetext={props["aria-valuetext"] ?? valueText} className={s.root({ className })}>
      {label ? <Base.Label className={s.label()}>{label}</Base.Label> : null}
      {/* Nothing to show while its length is unknown. */}
      {label && showValue && props.value != null ? (
        meta ? (
          <span aria-hidden className={s.value()}>
            {meta}
          </span>
        ) : (
          <Base.Value className={s.value()} />
        )
      ) : null}
      <Base.Track className={s.track()}>
        <Base.Indicator
          className={s.indicator({
            // Unknown length: a bar 40% wide slides across. With reduced motion it stays put across the
            // whole track and fades in and out.
            className:
              "data-indeterminate:w-2/5 motion-safe:data-indeterminate:animate-[progress-slide_1.4s_var(--ease-standard)_infinite] motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-pulse",
          })}
        />
      </Base.Track>
    </Base.Root>
  );
}
