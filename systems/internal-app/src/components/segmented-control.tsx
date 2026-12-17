"use client";

// SegmentedControl: pick one of two to five options that change what the view
// shows, like Members or Guests, or a theme. Always has one option on. `fill`
// stretches it across its container, segments sharing the width evenly.

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useState, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const segmentedStyles = tv({
  slots: {
    base: "inline-flex shrink-0 items-center gap-0.5 rounded-sm bg-muted p-0.5",
    segment:
      "flex items-center justify-center gap-1.5 rounded-xs text-secondary transition select-none hover:text-primary data-disabled:text-disabled data-pressed:bg-primary data-pressed:text-primary data-pressed:material-small [&_svg]:size-icon-md [&_svg]:shrink-0",
    count: "text-label-12 text-tertiary tabular-nums",
  },
  variants: {
    size: {
      sm: { base: "h-control-sm", segment: "h-6 px-2 text-label-12-medium" },
      md: { base: "h-control-md", segment: "h-control-sm px-2.5 text-label-13-medium" },
    },
    iconOnly: {
      true: { segment: "px-0" },
    },
    // Fills its container's width, segments sharing it evenly, like a filter across a side panel.
    fill: {
      true: { base: "flex w-full", segment: "min-w-0 flex-1" },
    },
  },
  compoundVariants: [
    { iconOnly: true, size: "sm", class: { segment: "w-6" } },
    { iconOnly: true, size: "md", class: { segment: "w-8" } },
  ],
  defaultVariants: { size: "md" },
});

export type SegmentedOption<V extends string = string> = {
  value: V;
  label: string;
  icon?: ReactNode;
  count?: number;
  disabled?: boolean;
};

export type SegmentedControlProps<V extends string = string> = VariantProps<typeof segmentedStyles> & {
  options: SegmentedOption<V>[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** Names the group for screen readers: "Theme", "Show". */
  label: string;
  className?: string;
};

export function SegmentedControl<V extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  size,
  iconOnly,
  fill,
  className,
}: SegmentedControlProps<V>) {
  const [inner, setInner] = useState<V | undefined>(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  const s = segmentedStyles({ size, iconOnly, fill });
  return (
    <ToggleGroup<V>
      aria-label={label}
      value={current ? [current] : []}
      onValueChange={(next) => {
        // A segmented control always has one option on: ignore a click on the current one.
        const v = next[0];
        if (v === undefined) return;
        setInner(v);
        onValueChange?.(v);
      }}
      className={s.base({ className })}
    >
      {options.map((o) => (
        <Toggle key={o.value} value={o.value} disabled={o.disabled} aria-label={iconOnly ? o.label : undefined} className={s.segment()}>
          {o.icon}
          {iconOnly ? null : o.label}
          {!iconOnly && o.count !== undefined ? <span className={s.count()}>{o.count}</span> : null}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
