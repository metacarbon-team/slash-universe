"use client";

// Property list: a few properties of one thing, a label and its value on each row, like a canvas's
// status and who it's assigned to. A value is text, or a control that changes it in place: a ghost
// Select, small. Labels share one lane, so values line up. A description list (dl) for screen
// readers; a control keeps its own aria-label.
//
//   <PropertyList>
//     <Property label="Status"><Select variant="ghost" size="sm" aria-label="Status" … /></Property>
//     <Property label="Created"><Timestamp date={created} /></Property>
//   </PropertyList>

import type { ComponentProps, ReactNode } from "react";
import { tv } from "../lib/tv";

export const propertyListStyles = tv({
  slots: {
    list: "flex flex-col gap-0.5",
    row: "flex min-h-8 items-center gap-2",
    label: "w-24 shrink-0 truncate text-label-13 text-tertiary",
    // A text value sits where a ghost control's text does, 8px in.
    value: "flex min-w-0 flex-1 items-center text-label-13 text-primary [&>:not(button,[role=combobox])]:px-2",
  },
});

export type PropertyListProps = ComponentProps<"dl">;

export function PropertyList({ className, ...props }: PropertyListProps) {
  return <dl className={propertyListStyles().list({ className })} {...props} />;
}

export type PropertyProps = Omit<ComponentProps<"div">, "children"> & {
  /** A word or two that names the value, like Status. */
  label: ReactNode;
  /** The value: text, or a ghost control that changes it. */
  children: ReactNode;
};

export function Property({ label, className, children, ...props }: PropertyProps) {
  const s = propertyListStyles();
  return (
    <div className={s.row({ className })} {...props}>
      <dt className={s.label()}>{label}</dt>
      <dd className={s.value()}>{children}</dd>
    </div>
  );
}
