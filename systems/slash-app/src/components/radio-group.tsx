"use client";

// RadioGroup: Slash's radio buttons, as a group. Pick one of a few options in a form, all of them in
// view. RadioGroup.Root is the group, named by its label; each RadioGroup.Item is one option's row,
// a label around the radio and its text, so clicking anywhere on it picks the option.
//
//   <RadioGroup.Root label="Pay with" defaultValue="ach">
//     <RadioGroup.Item value="ach">
//       <RadioGroup.Label>ACH</RadioGroup.Label>
//       <RadioGroup.Description>1 to 3 business days, no fee.</RadioGroup.Description>
//     </RadioGroup.Item>
//     <RadioGroup.Item value="wire">
//       <RadioGroup.Label>Wire</RadioGroup.Label>
//     </RadioGroup.Item>
//   </RadioGroup.Root>

import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseGroup } from "@base-ui/react/radio-group";
import { createContext, useContext, useEffect, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { tv } from "../lib/tv";

// Base UI renders the radio as a <span>, so :disabled never matches: states key off its data attributes.
export const radioGroupStyles = tv({
  slots: {
    root: "flex flex-col gap-2",
    // The group's name, like Input.Label.
    label: "typography-caption-regular text-neutral-normal-default",
    items: "flex flex-col gap-3",
    // A grid with a fixed cell for each part: the radio beside the label's line, the description under
    // the label. Checkbox's row.
    item: "group/radio grid cursor-pointer items-center gap-x-2 gap-y-0.5 select-none",
    control: [
      "box-border flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm",
      "transition-colors duration-100 ease-out hover:transition-none",
      "border-neutral-normal-default bg-neutral-subtle-default",
      "hover:not-data-disabled:border-neutral-normal-hover hover:not-data-disabled:bg-neutral-subtle-hover",
      // Hovering anywhere on the row hovers the radio.
      "group-hover/radio:not-data-disabled:border-neutral-normal-hover group-hover/radio:not-data-disabled:bg-neutral-subtle-hover",
      // Picked: Slash's gold ring around a light dot.
      "data-checked:border-accent-bold-default data-checked:bg-accent-bold-default",
      "hover:data-checked:not-data-disabled:border-accent-bold-hover hover:data-checked:not-data-disabled:bg-accent-bold-hover",
      "group-hover/radio:data-checked:not-data-disabled:border-accent-bold-hover group-hover/radio:data-checked:not-data-disabled:bg-accent-bold-hover",
      "data-disabled:cursor-not-allowed data-disabled:border-neutral-bold-disabled data-disabled:bg-neutral-subtle-disabled data-disabled:shadow-none",
      "data-disabled:data-checked:border-accent-bold-disabled data-disabled:data-checked:bg-accent-bold-disabled",
      focusRing,
    ],
    indicator: "size-1.5 rounded-full bg-neutral-subtle-hover",
    itemLabel: "min-w-0 typography-body-regular text-neutral-prominent-default",
    description: "min-w-0 typography-caption-regular text-neutral-subtle-default",
  },
  variants: {
    labelPosition: {
      // The default: the control, then its text.
      end: { item: "w-fit grid-cols-[auto_1fr]", control: "col-start-1 row-start-1", itemLabel: "col-start-2 row-start-1", description: "col-start-2 row-start-2" },
      // The text, then the control at the row's end, like a setting in a list or a toolbar.
      start: { item: "w-full grid-cols-[1fr_auto]", control: "col-start-2 row-start-1 justify-self-end", itemLabel: "col-start-1 row-start-1", description: "col-start-1 row-start-2" },
    },
    disabled: {
      true: {
        label: "text-neutral-normal-disabled",
        item: "cursor-not-allowed",
        itemLabel: "text-neutral-prominent-disabled",
        description: "text-neutral-subtle-disabled",
      },
    },
  },
  defaultVariants: { labelPosition: "end", disabled: false },
});

const GroupContext = createContext<{ disabled: boolean }>({ disabled: false });

// Base UI's radio is a span with role="radio"; a wrapping <label> only names its hidden input. So
// each row gives its label and description ids, and the radio points at them.
export type LabelPosition = "end" | "start";
type ItemContext = { disabled: boolean; labelPosition: LabelPosition; labelId: string; descriptionId: string; setHasDescription: (has: boolean) => void };
const RadioItemContext = createContext<ItemContext | null>(null);

export type RadioGroupRootProps<Value = string> = Omit<BaseGroup.Props<Value>, "className" | "render"> & {
  /** Names the group, shown above it. Without one, pass aria-label. */
  label?: ReactNode;
  className?: string;
};

/** The group: its label, then the options, one under the next. */
function Root<Value = string>({ label, disabled = false, className, children, ...props }: RadioGroupRootProps<Value>) {
  const id = useId();
  const s = radioGroupStyles({ disabled });
  const labelId = `${id}-label`;
  return (
    <GroupContext.Provider value={{ disabled }}>
      <BaseGroup<Value> disabled={disabled} aria-labelledby={label && !props["aria-label"] ? labelId : undefined} className={s.root({ className })} {...props}>
        {label ? (
          <span id={labelId} className={s.label()}>
            {label}
          </span>
        ) : null}
        <div className={s.items()}>{children}</div>
      </BaseGroup>
    </GroupContext.Provider>
  );
}

export type RadioGroupItemProps<Value = string> = Omit<BaseRadio.Root.Props<Value>, "className" | "children" | "render"> & {
  /** RadioGroup.Label and RadioGroup.Description. Without a label, pass aria-label. */
  children?: ReactNode;
  /** Where the text goes: after the control, the default, or at the start, with the control at the row's end. */
  labelPosition?: LabelPosition;
  className?: string;
};

/** One option: a label around the radio and its text. Clicking anywhere on it picks the option. */
function Item<Value = string>({ disabled, labelPosition = "end", className, children, ...props }: RadioGroupItemProps<Value>) {
  const id = useId();
  const group = useContext(GroupContext);
  const [hasDescription, setHasDescription] = useState(false);
  const off = disabled ?? group.disabled;
  const s = radioGroupStyles({ disabled: off, labelPosition });
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <RadioItemContext.Provider value={{ disabled: off, labelPosition, labelId, descriptionId, setHasDescription }}>
      {/* Pointed at the radio, so a click on the text picks it even with a button inside the label. */}
      <label htmlFor={`${id}-control`} data-disabled={off || undefined} className={s.item({ className })}>
        <BaseRadio.Root<Value>
          id={`${id}-control`}
          disabled={disabled}
          aria-labelledby={named ? undefined : labelId}
          aria-describedby={hasDescription ? descriptionId : undefined}
          className={s.control()}
          {...props}
        >
          <BaseRadio.Indicator className={s.indicator()} />
        </BaseRadio.Root>
        {children}
      </label>
    </RadioItemContext.Provider>
  );
}

/** The option, in sentence case. Inside a RadioGroup.Item. */
function Label({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(RadioItemContext);
  return <span id={ctx?.labelId} className={radioGroupStyles({ disabled: ctx?.disabled, labelPosition: ctx?.labelPosition }).itemLabel({ className })} {...props} />;
}

/** A line under the option's label: what picking it means. After RadioGroup.Label. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(RadioItemContext);
  const setHasDescription = ctx?.setHasDescription;
  useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);
  return <span id={ctx?.descriptionId} className={radioGroupStyles({ disabled: ctx?.disabled, labelPosition: ctx?.labelPosition }).description({ className })} {...props} />;
}

export const RadioGroup = { Root, Item, Label, Description };
