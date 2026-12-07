"use client";

// RadioGroup: pick one of a few options in a form, all of them in view, with a
// legend that names the choice. Each Radio is one option, its label beside it.

import { Field } from "@base-ui/react/field";
import { Radio as Base } from "@base-ui/react/radio";
import { RadioGroup as BaseGroup } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";
import { FieldHint, OptionGroup, type OptionGroupProps } from "../lib/field-parts";
import { choiceBox, choiceFill, choiceHint, choiceRow } from "../lib/styles";
import { cn } from "../lib/tv";

export type RadioGroupProps<V = string> = OptionGroupProps & Omit<BaseGroup.Props<V>, "className" | "children" | "render" | "disabled" | "name">;

export function RadioGroup<V = string>({ label, description, error, invalid, disabled, name, children, className, ...props }: RadioGroupProps<V>) {
  return (
    <OptionGroup
      group={<BaseGroup<V> {...props} />}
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
  );
}

export type RadioProps<V = string> = Omit<Base.Root.Props<V>, "className" | "children" | "render"> & {
  /** The option. Without one, pass aria-label. */
  label?: ReactNode;
  /** A line under the label. */
  description?: ReactNode;
  /** Classes for the row when there's a label, for the circle when there isn't. */
  className?: string;
};

export function Radio<V = string>({ label, description, className, ...props }: RadioProps<V>) {
  const circle = (
    <Base.Root<V> className={cn(choiceBox, "rounded-full", !label && className)} {...props}>
      <Base.Indicator className={cn(choiceFill, "rounded-full before:size-1.5 before:rounded-full before:bg-current")} />
    </Base.Root>
  );
  if (!label) return circle;
  return (
    <Field.Item className={cn("flex flex-col gap-0.5", className)}>
      <Field.Label className={choiceRow}>
        {circle}
        <span className="min-w-0">{label}</span>
      </Field.Label>
      <FieldHint className={choiceHint}>{description}</FieldHint>
    </Field.Item>
  );
}
