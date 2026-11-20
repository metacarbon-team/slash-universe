"use client";

// Switch: turns one setting on or off, and it takes effect at once. With a
// label, the whole row is the click target: the label at the start, the
// switch at the end.

import { Switch as Base } from "@base-ui/react/switch";
import type { ReactNode } from "react";
import { cn } from "../lib/tv";

export type SwitchProps = Omit<Base.Root.Props, "className" | "children"> & {
  /** What it turns on. Without one, pass aria-label. */
  label?: ReactNode;
  /** Classes for the row when there's a label, for the switch when there isn't. */
  className?: string;
};

export function Switch({ label, className, ...props }: SwitchProps) {
  const control = (
    <Base.Root
      className={cn(
        "inline-flex h-5 w-8 shrink-0 items-center rounded-full bg-selected p-0.5 transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-checked:bg-inverse-primary data-disabled:bg-muted",
        !label && className,
      )}
      {...props}
    >
      <Base.Thumb className="size-4 rounded-full bg-primary material-small transition data-checked:translate-x-3 data-disabled:bg-secondary" />
    </Base.Root>
  );
  if (!label) return control;
  return (
    <label className={cn("flex cursor-default items-center justify-between gap-3 text-label-14 text-primary has-data-disabled:text-disabled", className)}>
      <span className="min-w-0">{label}</span>
      {control}
    </label>
  );
}
