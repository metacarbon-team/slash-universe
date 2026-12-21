"use client";

// Choicebox: options as cards, each with a picture, a title over a description and something at its
// end, laid out like a List item's row. Pick one, with type radio, like how to pay or which account
// to pay from; or any, with type checkbox, like which cards a rule applies to. For options that carry
// more than a line of text: shorter ones are a Radio group or Checkboxes.
//
// Choicebox.Root is the group, holding the picked value, or values for checkbox. Each Choicebox.Item
// is one card, a label around its parts and the radio or box at its end, so clicking anywhere on it
// picks the option.
//
//   <Choicebox.Root label="Pay with" defaultValue="ach" layout="row">
//     <Choicebox.Item value="ach">
//       <Choicebox.Leading icon={Bank} />
//       <Choicebox.Content>
//         <Choicebox.Title>ACH</Choicebox.Title>
//         <Choicebox.Description>1 to 3 business days</Choicebox.Description>
//       </Choicebox.Content>
//       <Choicebox.Trailing>Free</Choicebox.Trailing>
//     </Choicebox.Item>
//   </Choicebox.Root>
//
//   <Choicebox.Root type="checkbox" label="Notify me about" defaultValue={["declines"]}>…</Choicebox.Root>

import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useEffect, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn, tv, type VariantProps } from "../lib/tv";
import { Checkbox } from "./checkbox";
import { radioGroupStyles } from "./radio-group";

export const choiceboxStyles = tv({
  slots: {
    // As wide as its container, so a row knows how many cards fit.
    root: "flex w-full min-w-0 flex-col gap-2",
    // The group's name, like Radio group's.
    label: "typography-caption-regular text-neutral-normal-default",
    items: "grid gap-3",
    // The card is a label pointed at its control, so a click anywhere on it picks the option.
    card: [
      "flex min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-neutral-normal-default bg-surface-neutral p-4 text-left select-none",
      "transition-[border-color,box-shadow] duration-100 ease-out hover:transition-none",
      "hover:not-data-disabled:border-neutral-normal-hover",
      // Picked: a 2px gold border, the inner pixel a shadow, so the card's size never moves.
      "has-data-checked:border-accent-bold-default has-data-checked:shadow-[inset_0_0_0_1px_var(--border-color-accent-bold-default)]",
      "hover:not-data-disabled:has-data-checked:border-accent-bold-default",
      // The focus ring goes around the card, not the small control inside it.
      "has-focus-visible:outline-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-focus",
      "data-disabled:cursor-not-allowed",
      "data-disabled:has-data-checked:border-accent-bold-disabled data-disabled:has-data-checked:shadow-[inset_0_0_0_1px_var(--border-color-accent-bold-disabled)]",
    ],
    leading: "flex min-w-8 shrink-0 items-center justify-center text-neutral-normal-default in-data-disabled:opacity-50",
    leadingIcon: "size-icons-lg shrink-0",
    content: "flex min-w-0 flex-1 flex-col gap-0.5",
    title: "min-w-0 truncate typography-body-medium text-neutral-prominent-default in-data-disabled:text-neutral-prominent-disabled",
    description: "min-w-0 typography-caption-regular text-neutral-normal-default in-data-disabled:text-neutral-normal-disabled",
    trailing: "flex shrink-0 flex-col items-end gap-0.5 text-right typography-body-regular whitespace-nowrap tabular-nums text-neutral-prominent-default in-data-disabled:opacity-50",
  },
  variants: {
    // column: one under the next, the default. row: side by side, each card as wide as the next, at
    // least 176px; cards that don't fit wrap onto the next line.
    layout: {
      column: { items: "grid-cols-1" },
      row: { items: "grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]" },
    },
    disabled: {
      true: { label: "text-neutral-normal-disabled" },
    },
  },
  defaultVariants: { layout: "column", disabled: false },
});

export type ChoiceboxType = "radio" | "checkbox";
export type ChoiceboxLayout = NonNullable<VariantProps<typeof choiceboxStyles>["layout"]>;
/** Where the radio or box sits: at the card's end, the default, or at its start, before the picture. */
export type ChoiceboxControlPosition = "end" | "start";

const GroupContext = createContext<{ type: ChoiceboxType; disabled: boolean; controlPosition: ChoiceboxControlPosition }>({ type: "radio", disabled: false, controlPosition: "end" });
// Each card gives its title and description ids, and its control points at them.
type CardContext = { labelId: string; descriptionId: string; setHasDescription: (has: boolean) => void };
const ItemContext = createContext<CardContext | null>(null);

type Common = {
  /** Names the group, shown above it. Without one, pass aria-label. */
  label?: ReactNode;
  /** column, the default, one under the next; or row, side by side, wrapping onto the next line when they don't fit. */
  layout?: ChoiceboxLayout;
  /** Where each card's radio or box sits: end, the default, or start, before the picture. */
  controlPosition?: ChoiceboxControlPosition;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

type RadioRootProps = Common &
  Omit<BaseRadioGroup.Props<string>, "className" | "render" | "children" | "disabled"> & {
    /** Pick one: the default. `value` and `onValueChange`, or `defaultValue`, hold a string. */
    type?: "radio";
  };
type CheckboxRootProps = Common &
  Omit<ComponentPropsWithoutRef<typeof BaseCheckboxGroup>, "className" | "render" | "children" | "disabled"> & {
    /** Pick any. `value` and `onValueChange`, or `defaultValue`, hold a list of strings. */
    type: "checkbox";
  };

export type ChoiceboxRootProps = RadioRootProps | CheckboxRootProps;

/** The group: its label, then the cards. Tab reaches the group; with radio, arrow keys move between cards and pick. */
function Root(props: ChoiceboxRootProps) {
  const id = useId();
  const { label, layout = "column", controlPosition = "end", disabled = false, className, children } = props;
  const s = choiceboxStyles({ layout, disabled });
  const labelId = `${id}-label`;
  const body = (
    <>
      {label ? (
        <span id={labelId} className={s.label()}>
          {label}
        </span>
      ) : null}
      <div className={s.items()}>{children}</div>
    </>
  );
  const labelledBy = label && !props["aria-label"] ? labelId : undefined;
  if (props.type === "checkbox") {
    const { type: _type, label: _label, layout: _layout, controlPosition: _controlPosition, disabled: _disabled, className: _className, children: _children, ...rest } = props;
    return (
      <GroupContext.Provider value={{ type: "checkbox", disabled, controlPosition }}>
        <BaseCheckboxGroup disabled={disabled} aria-labelledby={labelledBy} className={s.root({ className })} {...rest}>
          {body}
        </BaseCheckboxGroup>
      </GroupContext.Provider>
    );
  }
  const { type: _type, label: _label, layout: _layout, controlPosition: _controlPosition, disabled: _disabled, className: _className, children: _children, ...rest } = props;
  return (
    <GroupContext.Provider value={{ type: "radio", disabled, controlPosition }}>
      <BaseRadioGroup<string> disabled={disabled} aria-labelledby={labelledBy} className={s.root({ className })} {...rest}>
        {body}
      </BaseRadioGroup>
    </GroupContext.Provider>
  );
}

export type ChoiceboxItemProps = {
  /** What the group holds when this card is picked. */
  value: string;
  disabled?: boolean;
  /** Names the option when it has no Title. */
  "aria-label"?: string;
  /** Leading, Content with a Title and a Description, and Trailing. */
  children?: ReactNode;
  className?: string;
};

/** One option: a card around its parts, with the radio or box at its end, or its start. */
function Item({ value, disabled, "aria-label": ariaLabel, className, children }: ChoiceboxItemProps) {
  const id = useId();
  const group = useContext(GroupContext);
  const [hasDescription, setHasDescription] = useState(false);
  const off = disabled ?? group.disabled;
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const name = {
    id: `${id}-control`,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabel ? undefined : labelId,
    "aria-describedby": hasDescription ? descriptionId : undefined,
  };
  const control =
    group.type === "radio" ? (
      <BaseRadio.Root<string> {...name} value={value} disabled={disabled} className={cn(radioGroupStyles().control(), "focus-visible:outline-none")}>
        <BaseRadio.Indicator className={radioGroupStyles().indicator()} />
      </BaseRadio.Root>
    ) : (
      <Checkbox.Control {...name} value={value} disabled={disabled} className="focus-visible:outline-none" />
    );
  return (
    <ItemContext.Provider value={{ labelId, descriptionId, setHasDescription }}>
      {/* Pointed at the control, so a click anywhere on the card picks it. The group name hovers the control with the card. */}
      <label
        htmlFor={name.id}
        data-disabled={off || undefined}
        className={cn(group.type === "radio" ? "group/radio" : "group/checkbox", choiceboxStyles().card({ className }))}
      >
        {group.controlPosition === "start" ? control : null}
        {children}
        {group.controlPosition === "end" ? control : null}
      </label>
    </ItemContext.Provider>
  );
}

const s = choiceboxStyles();

export type ChoiceboxLeadingProps = ComponentPropsWithoutRef<"span"> & {
  /** A Phosphor icon by its component, drawn at 20px without a tile. Or pass an Avatar, an Entity icon or a Crypto icon as children. */
  icon?: PhosphorIcon;
};

/** What's before the text: an Avatar, an Entity icon, a Crypto icon, or an icon. */
function Leading({ icon: Icon, className, children, ...props }: ChoiceboxLeadingProps) {
  return (
    <span className={s.leading({ className })} {...props}>
      {Icon ? <Icon className={s.leadingIcon()} aria-hidden /> : children}
    </span>
  );
}

/** The text: a Title over a Description. */
function Content({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  return <span className={s.content({ className })} {...props} />;
}

/** The option, in sentence case. It names the control. */
function Title({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(ItemContext);
  return <span id={ctx?.labelId} className={s.title({ className })} {...props} />;
}

/** A line under the title: what picking it means. The control reads it after its name. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  const ctx = useContext(ItemContext);
  const setHasDescription = ctx?.setHasDescription;
  useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);
  return <span id={ctx?.descriptionId} className={s.description({ className })} {...props} />;
}

/** At the end, before the control: a fee, a balance or a Badge. Say it in the description too if it matters to the pick. */
function Trailing({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  return <span className={s.trailing({ className })} {...props} />;
}

export const Choicebox = { Root, Item, Leading, Content, Title, Description, Trailing };
