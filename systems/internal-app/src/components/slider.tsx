"use client";

// Slider: picks a number, or a range of numbers, between a minimum and a
// maximum by dragging, where the exact value matters less than where it sits.
// Its label and value sit above the track.

import { Slider as Base } from "@base-ui/react/slider";
import type { ReactNode } from "react";
import { fieldLabel } from "../lib/styles";
import { cn } from "../lib/tv";

export type SliderProps<V extends number | readonly number[] = number | readonly number[]> = Omit<
  Base.Root.Props<V>,
  "className" | "children" | "render"
> & {
  /** What it sets. Without one, pass aria-label. */
  label?: ReactNode;
  /** Names the thumb when there's no label. */
  "aria-label"?: string;
  /** Names each thumb of a range, like ["Minimum", "Maximum"]. */
  thumbLabels?: string[];
  /** Shows the value at the end of the label row. On by default when there's a label. */
  showValue?: boolean;
  className?: string;
};

export function Slider<V extends number | readonly number[] = number | readonly number[]>({
  label,
  "aria-label": ariaLabel,
  thumbLabels,
  showValue = true,
  thumbAlignment = "edge",
  className,
  ...props
}: SliderProps<V>) {
  const values = props.value ?? props.defaultValue;
  const count = Array.isArray(values) ? values.length : 1;
  return (
    <Base.Root<V>
      thumbAlignment={thumbAlignment}
      className={cn("grid min-w-0 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1", className)}
      {...props}
    >
      {label ? <Base.Label className={cn(fieldLabel, "cursor-default")}>{label}</Base.Label> : null}
      {label && showValue ? (
        <Base.Value className="text-right text-label-13 text-secondary tabular-nums data-disabled:text-disabled" />
      ) : null}
      <Base.Control className="col-span-2 flex h-6 touch-none items-center select-none">
        <Base.Track className="h-1 w-full rounded-full bg-selected select-none data-disabled:bg-muted">
          <Base.Indicator className="rounded-full bg-inverse-primary select-none data-disabled:bg-selected" />
          {Array.from({ length: count }, (_, i) => (
            <Base.Thumb
              key={i}
              index={count > 1 ? i : undefined}
              aria-label={count > 1 ? thumbLabels?.[i] : label ? undefined : ariaLabel}
              className="size-4 rounded-full bg-primary material-small select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus data-disabled:bg-secondary"
            />
          ))}
        </Base.Track>
      </Base.Control>
    </Base.Root>
  );
}
