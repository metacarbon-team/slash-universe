"use client";

// The hint, the error and the group frame that Field, Checkbox, CheckboxGroup
// and RadioGroup share, so a form reads and checks the same everywhere.

import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import type { ReactElement, ReactNode } from "react";
import { fieldError, fieldHint, fieldLabel } from "./styles";
import { cn } from "./tv";

/** A hint under a field. It steps aside while the field is invalid, so the error takes its place. */
export function FieldHint({ children, className }: { children?: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <Field.Description className={className} render={(props, state) => (state.valid === false ? <></> : <p {...props} />)}>
      {children}
    </Field.Description>
  );
}

/**
 * The error under a field. With `invalid`, its text shows at once. Without, it shows when a check
 * like `required` fails, or the browser's message when there's no text; an error a Form holds for
 * the field's name shows the Form's message, even while the field has text of its own.
 */
export function FieldError({ invalid, children, className }: { invalid?: boolean; children?: ReactNode; className?: string }) {
  if (invalid && children) {
    return (
      <Field.Error match className={className}>
        {children}
      </Field.Error>
    );
  }
  // No children at all, not even undefined: they would replace the Form's or the browser's message.
  if (!children) return <Field.Error className={className} />;
  // The field's own text answers a failed built-in check, like required or type="email". Anything
  // else, like a Form's error from a server, shows its own message. Keyed, so the two are separate
  // errors: shared, the one with our text would stay up as the field turns valid, showing the
  // browser's message while it leaves.
  return (
    <Field.Validity>
      {({ validity: v }) =>
        v.valueMissing || v.typeMismatch || v.patternMismatch || v.tooShort || v.tooLong || v.rangeUnderflow || v.rangeOverflow || v.stepMismatch || v.badInput ? (
          <Field.Error key="own" match className={className}>
            {children}
          </Field.Error>
        ) : (
          <Field.Error key="form" className={className} />
        )
      }
    </Field.Validity>
  );
}

export type OptionGroupProps = {
  /** Names the group. Rendered as its legend. */
  label: ReactNode;
  /** A hint under the options. */
  description?: ReactNode;
  /** What to do, under the options. Shows when invalid. */
  error?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  /** The form field name; every option submits under it. */
  name?: string;
  children: ReactNode;
  className?: string;
};

/** A legend, the options, and a hint or error under them: the frame of CheckboxGroup and RadioGroup. */
export function OptionGroup({
  group,
  label,
  description,
  error,
  invalid,
  disabled,
  name,
  children,
  className,
}: OptionGroupProps & { group: ReactElement }) {
  return (
    <Field.Root name={name} invalid={invalid} disabled={disabled} className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Fieldset.Root render={group} className="flex min-w-0 flex-col gap-2">
        <Fieldset.Legend className={fieldLabel}>{label}</Fieldset.Legend>
        {children}
      </Fieldset.Root>
      <FieldHint className={fieldHint}>{description}</FieldHint>
      <FieldError invalid={invalid} className={fieldError}>
        {error}
      </FieldError>
    </Field.Root>
  );
}
