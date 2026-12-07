"use client";

// Field: a label, one control (Input, Select or Textarea), and an optional hint
// or error under it. Ties them together for screen readers, and shows the error
// a Form or a failed check gives it. Fieldset groups fields under a legend.

import { Field as Base } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { useId, type ReactNode } from "react";
import { FieldError, FieldHint } from "../lib/field-parts";
import { fieldError, fieldHint, fieldLabel } from "../lib/styles";
import { cn } from "../lib/tv";

export type FieldProps = {
  /** Always visible. Says what goes in, not how. */
  label: ReactNode;
  /** A hint under the control. Hidden while an error shows. */
  description?: ReactNode;
  /** What's wrong and how to fix it. Shows with `invalid`, or when a check like `required` fails. A Form's error for the field shows in its place. */
  error?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  /** The form field name, and the key of its error in a Form's errors. */
  name?: string;
  children: ReactNode;
  className?: string;
};

export function Field({ label, description, error, invalid, disabled, name, children, className }: FieldProps) {
  return (
    <Base.Root invalid={invalid} disabled={disabled} name={name} className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Base.Label className={cn(fieldLabel, "self-start")}>{label}</Base.Label>
      {children}
      <FieldHint className={fieldHint}>{description}</FieldHint>
      <FieldError invalid={invalid} className={fieldError}>
        {error}
      </FieldError>
    </Base.Root>
  );
}

export type FieldsetProps = {
  /** Names the group, like "Notifications". */
  legend: ReactNode;
  /** A line under the legend. */
  description?: ReactNode;
  /** Turns off every field in it. */
  disabled?: boolean;
  children: ReactNode;
  className?: string;
};

export function Fieldset({ legend, description, disabled, children, className }: FieldsetProps) {
  const hintId = useId();
  return (
    <BaseFieldset.Root
      disabled={disabled}
      aria-describedby={description ? hintId : undefined}
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      <div className="flex flex-col gap-0.5">
        <BaseFieldset.Legend className="text-label-14-medium text-primary data-disabled:text-disabled">{legend}</BaseFieldset.Legend>
        {description ? (
          <p id={hintId} className="text-body-13 text-tertiary">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </BaseFieldset.Root>
  );
}
