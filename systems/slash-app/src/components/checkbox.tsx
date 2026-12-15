"use client";

// Checkbox: Slash's checkbox, with its label row. Checkbox.Root is the row, a label that
// toggles the box when clicked; Checkbox.Control is the box itself. On its own, in a table row or a
// header, the control takes an aria-label instead.
//
//   <Checkbox.Root>
//     <Checkbox.Control defaultChecked />
//     <Checkbox.Label>Email me when a request needs approval</Checkbox.Label>
//   </Checkbox.Root>
//
//   <Checkbox.Control aria-label="Select all" checked={all} indeterminate={some} onCheckedChange={toggleAll} />

import { Checkbox as Base } from "@base-ui/react/checkbox";
import { createContext, forwardRef, useContext, useEffect, useId, useState, type ComponentPropsWithoutRef } from "react";
import { focusRing } from "../lib/styles";
import { cn, tv } from "../lib/tv";

// The marks, drawn for the 14px box: a check and a dash on a 10px grid, 1.5px rounded strokes in
// currentColor, the box's 2px padding around them. Icon sets draw for 16px and up, and their check
// reads thin and off-center at this size.
function Mark({ indeterminate }: { indeterminate?: boolean }) {
  return (
    <svg viewBox="0 0 10 10" fill="none" aria-hidden className="size-2.5">
      <path
        d={indeterminate ? "M2.5 5h5" : "M2.25 5.25 4.25 7.25 7.75 3"}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Base UI renders the box as a <span>, so :disabled never matches: states key off its data attributes.
export const checkboxStyles = tv({
  slots: {
    // A grid with a fixed cell for each part, so their order in the markup doesn't matter: the box
    // beside the label's line, the description under the label.
    root: "group/checkbox grid cursor-pointer items-center gap-x-2 gap-y-0.5 select-none",
    control: [
      "box-border flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-xs border shadow-sm",
      "transition-colors duration-100 ease-out hover:transition-none",
      "border-neutral-normal-default bg-neutral-normal-default",
      "hover:not-data-disabled:border-neutral-normal-hover hover:not-data-disabled:bg-neutral-normal-hover",
      // Hovering anywhere on the row hovers the box.
      "group-hover/checkbox:not-data-disabled:border-neutral-normal-hover group-hover/checkbox:not-data-disabled:bg-neutral-normal-hover",
      // On, or mixed: Slash's gold.
      "data-checked:border-accent-bolder-default data-checked:bg-accent-bold-default",
      "data-indeterminate:border-accent-bolder-default data-indeterminate:bg-accent-bold-default",
      "hover:data-checked:not-data-disabled:border-accent-bolder-hover hover:data-checked:not-data-disabled:bg-accent-bold-hover",
      "group-hover/checkbox:data-checked:not-data-disabled:border-accent-bolder-hover group-hover/checkbox:data-checked:not-data-disabled:bg-accent-bold-hover",
      "hover:data-indeterminate:not-data-disabled:border-accent-bolder-hover hover:data-indeterminate:not-data-disabled:bg-accent-bold-hover",
      "data-disabled:cursor-not-allowed data-disabled:border-neutral-prominent-disabled data-disabled:bg-neutral-prominent-disabled data-disabled:shadow-none",
      "data-disabled:data-checked:border-accent-bolder-disabled data-disabled:data-checked:bg-accent-bold-disabled",
      "data-disabled:data-indeterminate:border-accent-bolder-disabled data-disabled:data-indeterminate:bg-accent-bold-disabled",
      focusRing,
    ],
    indicator: "flex items-center justify-center text-accent-bold-default data-disabled:opacity-50 dark:text-neutral-prominent-active",
    label: "min-w-0 typography-body-regular text-neutral-prominent-default",
    description: "min-w-0 typography-caption-regular text-neutral-normal-default",
  },
  variants: {
    labelPosition: {
      // The default: the control, then its text.
      end: { root: "w-fit grid-cols-[auto_1fr]", control: "col-start-1 row-start-1", label: "col-start-2 row-start-1", description: "col-start-2 row-start-2" },
      // The text, then the control at the row's end, like a setting in a list or a toolbar.
      start: { root: "w-full grid-cols-[1fr_auto]", control: "col-start-2 row-start-1 justify-self-end", label: "col-start-1 row-start-1", description: "col-start-1 row-start-2" },
    },
    disabled: {
      true: { root: "cursor-not-allowed", label: "text-neutral-prominent-disabled", description: "text-neutral-normal-disabled" },
    },
  },
  defaultVariants: { labelPosition: "end", disabled: false },
});

// Base UI's box is a span with role="checkbox"; a wrapping <label> only names its hidden input. So
// the row gives its label and description ids, and the box points at them.
export type LabelPosition = "end" | "start";
type CheckboxRootContext = { disabled: boolean; labelPosition: LabelPosition; controlId: string; labelId: string; descriptionId: string; hasDescription: boolean; setHasDescription: (has: boolean) => void };
const CheckboxContext = createContext<CheckboxRootContext | null>(null);

export type CheckboxRootProps = ComponentPropsWithoutRef<"label"> & {
  /** Turns the box off and dims the label. The control's own `disabled` works too. */
  disabled?: boolean;
  /** Where the text goes: after the control, the default, or at the start, with the control at the row's end. */
  labelPosition?: LabelPosition;
};

/** The row: a label around the box and its text. Clicking anywhere on it toggles the box. */
function Root({ disabled = false, labelPosition = "end", className, children, ...props }: CheckboxRootProps) {
  const id = useId();
  const [hasDescription, setHasDescription] = useState(false);
  const s = checkboxStyles({ disabled, labelPosition });
  return (
    <CheckboxContext.Provider value={{ disabled, labelPosition, controlId: `${id}-control`, labelId: `${id}-label`, descriptionId: `${id}-description`, hasDescription, setHasDescription }}>
      {/* Pointed at the box, so a click on the text toggles it even with a button inside the label. */}
      <label htmlFor={`${id}-control`} data-disabled={disabled || undefined} className={s.root({ className })} {...props}>
        {children}
      </label>
    </CheckboxContext.Provider>
  );
}

export type CheckboxControlProps = Omit<ComponentPropsWithoutRef<typeof Base.Root>, "className" | "children"> & {
  className?: string;
};

/** The box. Controlled with `checked` and `onCheckedChange`, or not, with `defaultChecked`. */
const Control = forwardRef<HTMLSpanElement, CheckboxControlProps>(function Control({ disabled, indeterminate, className, ...props }, ref) {
  const ctx = useContext(CheckboxContext);
  const s = checkboxStyles({ labelPosition: ctx?.labelPosition });
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <Base.Root
      ref={ref}
      id={ctx?.controlId}
      disabled={disabled ?? ctx?.disabled}
      indeterminate={indeterminate}
      aria-labelledby={ctx && !named ? ctx.labelId : undefined}
      aria-describedby={ctx?.hasDescription ? ctx.descriptionId : undefined}
      className={s.control({ className })}
      {...props}
    >
      <Base.Indicator className={s.indicator()}>
        <Mark indeterminate={indeterminate} />
      </Base.Indicator>
    </Base.Root>
  );
});

export type CheckboxBoxProps = ComponentPropsWithoutRef<"span"> & { checked?: boolean; indeterminate?: boolean };

/**
 * The box alone, for looking only, inside something that is the checkbox itself, like a menu's
 * checkbox item. Its state comes from `checked`, or from the data-checked a control's indicator sets
 * when the box is what it renders: `<Base.CheckboxItemIndicator keepMounted render={<Checkbox.Box />} />`.
 */
const Box = forwardRef<HTMLSpanElement, CheckboxBoxProps>(function Box({ checked, indeterminate, className, ...props }, ref) {
  const s = checkboxStyles();
  return (
    <span
      ref={ref}
      aria-hidden
      data-checked={checked ? "" : undefined}
      data-indeterminate={indeterminate ? "" : undefined}
      {...props}
      className={cn(s.control(), "group/box cursor-[inherit]", className)}
    >
      <span className={cn(s.indicator(), "hidden group-data-checked/box:flex group-data-indeterminate/box:flex")}>
        <Mark indeterminate={indeterminate} />
      </span>
    </span>
  );
});

/** What the box turns on, in sentence case. */
function Label({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(CheckboxContext);
  return <span id={ctx?.labelId} className={checkboxStyles({ disabled: ctx?.disabled, labelPosition: ctx?.labelPosition }).label({ className })} {...props} />;
}

/** A line under the label: what turning it on does. After Checkbox.Label. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(CheckboxContext);
  const setHasDescription = ctx?.setHasDescription;
  useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);
  return <span id={ctx?.descriptionId} className={checkboxStyles({ disabled: ctx?.disabled, labelPosition: ctx?.labelPosition }).description({ className })} {...props} />;
}

export const Checkbox = { Root, Control, Box, Label, Description };
