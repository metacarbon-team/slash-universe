"use client";

// Meter: an amount within a known range, like storage used or seats taken out
// of a plan's. It isn't a task that finishes: for that, use Progress. A tone
// marks an amount people should act on, like storage that's nearly full.
//
//   <Meter label="Storage" value={72} meta="7.2 of 10 GB" />
//   <Meter label="Seats" value={9} max={10} meta="9 of 10" tone="warning" />

import { Meter as Base } from "@base-ui/react/meter";
import type { ReactNode } from "react";
import type { StatusTone } from "../lib/tone";
import { tv } from "../lib/tv";
import { progressStyles } from "./progress";

const fill = tv({
  variants: {
    tone: {
      neutral: "",
      info: "bg-info-solid",
      success: "bg-success-solid",
      warning: "bg-warning-solid",
      danger: "bg-danger-solid",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export type MeterProps = Omit<Base.Root.Props, "className" | "children" | "render" | "aria-label"> & {
  /** What's measured, above the bar: "Storage". Without one, pass aria-label. */
  label?: ReactNode;
  /** Names the bar when there's no label. */
  "aria-label"?: string;
  /** Text in place of the percentage, like "7.2 of 10 GB". Screen readers hear it too when it's a string. */
  meta?: ReactNode;
  /** Shows the percentage, or meta, at the end of the label row. On by default when there's a label. */
  showValue?: boolean;
  /** Colors the bar for an amount people should act on: warning when it's nearly full, danger when it's over. Say so in the meta or nearby too. */
  tone?: StatusTone;
  className?: string;
};

export function Meter({ label, meta, showValue = true, tone, className, ...props }: MeterProps) {
  const s = progressStyles();
  const valueText = typeof meta === "string" ? meta : undefined;
  return (
    <Base.Root {...props} aria-valuetext={props["aria-valuetext"] ?? valueText} className={s.root({ className })}>
      {label ? <Base.Label className={s.label()}>{label}</Base.Label> : null}
      {label && showValue ? (
        meta ? (
          <span aria-hidden className={s.value()}>
            {meta}
          </span>
        ) : (
          <Base.Value className={s.value()} />
        )
      ) : null}
      <Base.Track className={s.track()}>
        <Base.Indicator className={s.indicator({ className: fill({ tone }) })} />
      </Base.Track>
    </Base.Root>
  );
}
