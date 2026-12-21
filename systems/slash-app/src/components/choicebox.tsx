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
// The card's text, picture and end are props; Choicebox.Leading and Choicebox.Trailing, as children,
// fill those slots with anything the props don't cover.
//
//   <Choicebox.Root label="Pay with" defaultValue="ach">
//     <Choicebox.Item value="ach" icon={Bank} title="ACH" description="1 to 3 business days" trailing="Free" />
//     <Choicebox.Item value="wire" icon={Globe} title="Wire" description="Arrives in hours" trailing="$15.00" />
//   </Choicebox.Root>
//
//   <Choicebox.Item value="maya" avatar={{ name: "Maya Chen" }} title="Maya Chen" trailing={<Badge size="xs">Admin</Badge>} />
//
//   <Choicebox.Root type="checkbox" label="Notify me about" defaultValue={["declines"]}>…</Choicebox.Root>

import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Children, createContext, isValidElement, useContext, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { renderPicture, type PictureProps } from "../lib/picture";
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

export type ChoiceboxItemProps = PictureProps & {
  /** What the group holds when this card is picked. */
  value: string;
  /** The option, in sentence case. It names the control. */
  title: ReactNode;
  /** A line under the title: what picking it means. The control reads it after its name. */
  description?: ReactNode;
  /** At the end, before the control: text, like a fee or a balance; an xs Badge; or a Counter. */
  trailing?: ReactNode;
  disabled?: boolean;
  /** Names the option when its title isn't plain text. */
  "aria-label"?: string;
  /** Choicebox.Leading or Choicebox.Trailing, for a picture or an end the props don't cover. They win over the props. */
  children?: ReactNode;
  className?: string;
};

const s = choiceboxStyles();
// The picture props' sizes in a card's 32px slot.
const PICTURE_SIZES = { avatar: "md", entityIcon: "md", iconClassName: s.leadingIcon() } as const;

/** One option: a card with its picture, title, description and end, and the radio or box at its end, or its start. */
function Item({ value, title, description, trailing, icon, avatar, entityIcon, disabled, "aria-label": ariaLabel, className, children }: ChoiceboxItemProps) {
  const id = useId();
  const group = useContext(GroupContext);
  const off = disabled ?? group.disabled;
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const name = {
    id: `${id}-control`,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabel ? undefined : labelId,
    "aria-describedby": description ? descriptionId : undefined,
  };
  const control =
    group.type === "radio" ? (
      <BaseRadio.Root<string> {...name} value={value} disabled={disabled} className={cn(radioGroupStyles().control(), "focus-visible:outline-none")}>
        <BaseRadio.Indicator className={radioGroupStyles().indicator()} />
      </BaseRadio.Root>
    ) : (
      <Checkbox.Control {...name} value={value} disabled={disabled} className="focus-visible:outline-none" />
    );
  // A Leading or Trailing part, written as a child, takes its slot whatever order it's written in.
  const parts = Children.toArray(children).filter(isValidElement);
  const picture = renderPicture({ icon, avatar, entityIcon } as PictureProps, PICTURE_SIZES);
  const leading = parts.find((part) => part.type === Leading) ?? (picture ? <Leading>{picture}</Leading> : null);
  const end = parts.find((part) => part.type === Trailing) ?? (trailing != null && trailing !== false ? <Trailing>{trailing}</Trailing> : null);
  return (
    // Pointed at the control, so a click anywhere on the card picks it. The group name hovers the control with the card.
    <label
      htmlFor={name.id}
      data-disabled={off || undefined}
      className={cn(group.type === "radio" ? "group/radio" : "group/checkbox", s.card({ className }))}
    >
      {group.controlPosition === "start" ? control : null}
      {leading}
      <span className={s.content()}>
        <span id={labelId} className={s.title()}>
          {title}
        </span>
        {description ? (
          <span id={descriptionId} className={s.description()}>
            {description}
          </span>
        ) : null}
      </span>
      {end}
      {group.controlPosition === "end" ? control : null}
    </label>
  );
}

/** The picture slot, filled with anything the picture props don't cover, like a Crypto icon or an Avatar with a status. A child of Choicebox.Item. */
function Leading({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  return <span className={s.leading({ className })} {...props} />;
}

/** The end, filled with anything the trailing prop doesn't cover, like two lines. A child of Choicebox.Item. */
function Trailing({ className, ...props }: ComponentPropsWithoutRef<"span">) {
  return <span className={s.trailing({ className })} {...props} />;
}

export const Choicebox = { Root, Item, Leading, Trailing };
