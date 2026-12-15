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
    // Switch in the first column; label, then description, in the second. Checkbox's row.
    root: "group/switch grid w-fit cursor-pointer grid-cols-[auto_1fr] items-center gap-x-2 gap-y-0.5 select-none",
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
    label: "col-start-2 min-w-0 typography-body-regular text-neutral-prominent-default",
    description: "col-start-2 min-w-0 typography-caption-regular text-neutral-normal-default",
  },
  variants: {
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
  defaultVariants: { size: "md", disabled: false },
});

export type SwitchSize = NonNullable<VariantProps<typeof switchStyles>["size"]>;

// Base UI's switch is a span with role="switch"; a wrapping <label> only names its hidden input. So
// the row gives its label and description ids, and the switch points at them.
type SwitchRootContext = {
  disabled: boolean;
  size: SwitchSize;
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
};

/** The row: a label around the switch and its text. Clicking anywhere on it flips the switch. */
function Root({ disabled = false, size = "md", className, children, ...props }: SwitchRootProps) {
  const id = useId();
  const [hasDescription, setHasDescription] = useState(false);
  const s = switchStyles({ disabled });
  return (
    <SwitchContext.Provider value={{ disabled, size, labelId: `${id}-label`, descriptionId: `${id}-description`, hasDescription, setHasDescription }}>
      <label data-disabled={disabled || undefined} className={s.root({ className })} {...props}>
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
  const s = switchStyles({ size: size ?? ctx?.size ?? "md" });
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <Base.Root
      ref={ref}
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
  return <span id={ctx?.labelId} className={switchStyles({ disabled: ctx?.disabled }).label({ className })} {...props} />;
}

/** A line under the label: what turning it on does. After Switch.Label. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(SwitchContext);
  const setHasDescription = ctx?.setHasDescription;
  useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);
  return <span id={ctx?.descriptionId} className={switchStyles({ disabled: ctx?.disabled }).description({ className })} {...props} />;
}

export const Switch = { Root, Control, Label, Description };
