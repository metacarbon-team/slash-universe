"use client";

// Switch: Slash's switch, with its label row. It turns one setting on or off, and the change takes
// effect at once. Switch.Root is the row, a label that flips the switch when clicked; Switch.Control
// is the switch itself. On its own, the control takes an aria-label instead.
//
//   <Switch.Root>
//     <Switch.Control defaultChecked />
//     <Switch.Label>Lock cards abroad</Switch.Label>
//     <Switch.Description>Cardholders can't spend outside the US.</Switch.Description>
//   </Switch.Root>
//
//   <Switch.Control aria-label="Auto-pay this vendor" checked={on} onCheckedChange={setOn} />

import { Switch as Base } from "@base-ui/react/switch";
import { createContext, forwardRef, useContext, useEffect, useId, useState, type ComponentPropsWithoutRef } from "react";
import { focusRing } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";

// Base UI renders the track as a <span>, so :disabled never matches: states key off its data attributes.
export const switchStyles = tv({
  slots: {
    // A grid with a fixed cell for each part, so their order in the markup doesn't matter: the switch
    // beside the label's line, the description under the label. Checkbox's row.
    root: "group/switch grid cursor-pointer items-center gap-x-2 gap-y-0.5 select-none",
    control: [
      "relative flex shrink-0 cursor-pointer items-center rounded-full px-0.5 shadow-inner-sm",
      "transition-colors duration-100 ease-out hover:transition-none",
      "bg-neutral-muted-default hover:not-data-disabled:bg-neutral-muted-hover",
      // Hovering anywhere on the row hovers the switch.
      "group-hover/switch:not-data-disabled:bg-neutral-muted-hover",
      // On: Slash's gold.
      "data-checked:bg-accent-bold-default hover:data-checked:not-data-disabled:bg-accent-bold-hover",
      "group-hover/switch:data-checked:not-data-disabled:bg-accent-bold-hover",
      "data-disabled:cursor-not-allowed data-disabled:bg-neutral-muted-disabled data-disabled:shadow-none",
      "data-disabled:data-checked:bg-accent-bold-disabled",
      focusRing,
    ],
    thumb: [
      "shrink-0 rounded-full bg-neutral-normal-default shadow-md transition-transform duration-150 ease-out motion-reduce:transition-none",
      "data-disabled:bg-neutral-subtle-default data-disabled:shadow-none",
      // Dark mode's surface colors turn dark, so the thumb takes a light gray to stay a thumb,
      // and a mid gray when disabled.
      "dark:bg-neutral-boldest-default dark:data-disabled:bg-neutral-bold-default",
    ],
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
    size: {
      // 22 × 14, a 10px thumb.
      sm: { control: "h-3.5 w-5.5", thumb: "size-2.5 data-checked:translate-x-2" },
      // 28 × 16, a 12px thumb.
      md: { control: "h-4 w-7", thumb: "size-3 data-checked:translate-x-3" },
    },
    disabled: {
      true: { root: "cursor-not-allowed", label: "text-neutral-prominent-disabled", description: "text-neutral-normal-disabled" },
    },
  },
  defaultVariants: { labelPosition: "end", size: "md", disabled: false },
});

export type SwitchSize = NonNullable<VariantProps<typeof switchStyles>["size"]>;
export type LabelPosition = "end" | "start";

// Base UI's switch is a span with role="switch"; a wrapping <label> only names its hidden input. So
// the row gives its label and description ids, and the switch points at them.
type SwitchRootContext = {
  disabled: boolean;
  size: SwitchSize;
  labelPosition: LabelPosition;
  controlId: string;
  labelId: string;
  descriptionId: string;
  hasDescription: boolean;
  setHasDescription: (has: boolean) => void;
};
const SwitchContext = createContext<SwitchRootContext | null>(null);

export type SwitchRootProps = ComponentPropsWithoutRef<"label"> & {
  /** Turns the switch off and dims the label. The control's own `disabled` works too. */
  disabled?: boolean;
  /** The switch's size: md 28 × 16, the default, or sm 22 × 14 in dense rows. */
  size?: SwitchSize;
  /** Where the text goes: after the control, the default, or at the start, with the control at the row's end. */
  labelPosition?: LabelPosition;
};

/** The row: a label around the switch and its text. Clicking anywhere on it flips the switch. */
function Root({ disabled = false, size = "md", labelPosition = "end", className, children, ...props }: SwitchRootProps) {
  const id = useId();
  const [hasDescription, setHasDescription] = useState(false);
  const s = switchStyles({ disabled, labelPosition });
  return (
    <SwitchContext.Provider value={{ disabled, size, labelPosition, controlId: `${id}-control`, labelId: `${id}-label`, descriptionId: `${id}-description`, hasDescription, setHasDescription }}>
      {/* Pointed at the switch, so a click on the text flips it even with a button inside the label. */}
      <label htmlFor={`${id}-control`} data-disabled={disabled || undefined} className={s.root({ className })} {...props}>
        {children}
      </label>
    </SwitchContext.Provider>
  );
}

export type SwitchControlProps = Omit<ComponentPropsWithoutRef<typeof Base.Root>, "className" | "children"> & {
  /** The switch's size, if it isn't in a Switch.Root. */
  size?: SwitchSize;
  className?: string;
};

/** The switch. Controlled with `checked` and `onCheckedChange`, or not, with `defaultChecked`. */
const Control = forwardRef<HTMLElement, SwitchControlProps>(function Control({ disabled, size, className, ...props }, ref) {
  const ctx = useContext(SwitchContext);
  const s = switchStyles({ size: size ?? ctx?.size ?? "md", labelPosition: ctx?.labelPosition });
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <Base.Root
      ref={ref}
      id={ctx?.controlId}
      disabled={disabled ?? ctx?.disabled}
      aria-labelledby={ctx && !named ? ctx.labelId : undefined}
      aria-describedby={ctx?.hasDescription ? ctx.descriptionId : undefined}
      className={s.control({ className })}
      {...props}
    >
      <Base.Thumb className={s.thumb()} />
    </Base.Root>
  );
});

/** What the switch turns on, in sentence case. */
function Label({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(SwitchContext);
  return <span id={ctx?.labelId} className={switchStyles({ disabled: ctx?.disabled, labelPosition: ctx?.labelPosition }).label({ className })} {...props} />;
}

/** A line under the label: what turning it on does. After Switch.Label. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(SwitchContext);
  const setHasDescription = ctx?.setHasDescription;
  useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);
  return <span id={ctx?.descriptionId} className={switchStyles({ disabled: ctx?.disabled, labelPosition: ctx?.labelPosition }).description({ className })} {...props} />;
}

export const Switch = { Root, Control, Label, Description };
