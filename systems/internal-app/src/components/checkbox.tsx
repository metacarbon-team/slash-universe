"use client";

// Checkbox: turns one option on or off in a form, and waits for the form to be
// saved. A label beside it makes the whole row the click target. CheckboxGroup
// names a set of them with a legend and submits the ones that are on.

import { Check, Minus } from "@phosphor-icons/react";
import { Checkbox as Base } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseGroup } from "@base-ui/react/checkbox-group";
import { Field } from "@base-ui/react/field";
import { createContext, useContext, type ReactNode } from "react";
import { FieldError, FieldHint, OptionGroup, type OptionGroupProps } from "../lib/field-parts";
import { choiceBox, choiceFill, choiceHint, choiceRow, fieldError } from "../lib/styles";
import { cn } from "../lib/tv";

// Inside a group, each checkbox is one of its items; alone, it's a field of its own.
const InGroup = createContext(false);

export type CheckboxProps = Omit<Base.Root.Props, "className" | "children" | "render"> & {
  /** What it turns on. Without one, pass aria-label. */
  label?: ReactNode;
  /** A line under the label. */
  description?: ReactNode;
  /** What to do, under the label. Shows when invalid. A checkbox in a group leaves it to the group. */
  error?: ReactNode;
  /** Marks it as wrong. In a group, use the group's invalid. */
  invalid?: boolean;
  /** Classes for the row when there's a label, for the box when there isn't. */
  className?: string;
};

export function Checkbox({ label, description, error, invalid, className, ...props }: CheckboxProps) {
  const inGroup = useContext(InGroup);
  const box = (
    <Base.Root className={cn(choiceBox, "rounded-xs", !label && className)} {...props}>
      <Base.Indicator
        className={cn(choiceFill, "rounded-xs [&>svg]:size-icon-sm")}
        render={(indicator, state) => <span {...indicator}>{state.indeterminate ? <Minus weight="bold" /> : <Check weight="bold" />}</span>}
      />
    </Base.Root>
  );
  if (!label) return box;
  const row = (
    <>
      <Field.Label className={choiceRow}>
        {box}
        <span className="min-w-0">{label}</span>
      </Field.Label>
      <FieldHint className={choiceHint}>{description}</FieldHint>
    </>
  );
  if (inGroup) return <Field.Item className={cn("flex flex-col gap-0.5", className)}>{row}</Field.Item>;
  return (
    <Field.Root name={props.name} invalid={invalid} disabled={props.disabled} className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      {row}
      <FieldError invalid={invalid} className={cn(fieldError, "pl-6")}>
        {error}
      </FieldError>
    </Field.Root>
  );
}

export type CheckboxGroupProps = OptionGroupProps & Omit<BaseGroup.Props, "className" | "children" | "render" | "disabled">;

export function CheckboxGroup({ label, description, error, invalid, disabled, name, children, className, ...props }: CheckboxGroupProps) {
  return (
    <InGroup value={true}>
      <OptionGroup
        group={<BaseGroup {...props} />}
        label={label}
        description={description}
        error={error}
        invalid={invalid}
        disabled={disabled}
        name={name}
        className={className}
      >
        {children}
      </OptionGroup>
    </InGroup>
  );
}
