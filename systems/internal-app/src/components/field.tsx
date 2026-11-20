// Field: a label, one control (Input or Select), and an optional hint or error
// under it. Ties them together for screen readers.

import { Field as Base } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { cn } from "../lib/tv";

export type FieldProps = {
  /** Always visible. Says what goes in, not how. */
  label: ReactNode;
  /** A hint under the control. Hidden while an error shows. */
  description?: ReactNode;
  /** What's wrong and how to fix it. Shows when invalid. */
  error?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  /** The form field name. */
  name?: string;
  children: ReactNode;
  className?: string;
};

export function Field({ label, description, error, invalid, disabled, name, children, className }: FieldProps) {
  const showError = !!invalid && !!error;
  return (
    <Base.Root invalid={invalid} disabled={disabled} name={name} className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Base.Label className="self-start text-label-13-medium text-primary data-disabled:text-disabled">{label}</Base.Label>
      {children}
      {description && !showError ? <Base.Description className="text-body-12 text-tertiary">{description}</Base.Description> : null}
      {error ? (
        <Base.Error match={showError} className="text-body-12 text-danger">
          {error}
        </Base.Error>
      ) : null}
    </Base.Root>
  );
}
