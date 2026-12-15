"use client";

// Input: Slash's text field. Input.Root is the field: a label, the control, and a caption or a message
// under it. Input.Field is the text box; Input.Left and Input.Right sit inside it, before and after
// the text. A Select goes in an Input.Root too, and takes its label and state from it.
//
//   <Input.Root validationState="error">
//     <Input.Label required>Amount</Input.Label>
//     <Input.Field placeholder="0.00" inputMode="decimal">
//       <Input.Left>$</Input.Left>
//     </Input.Field>
//     <Input.ErrorMessage>Enter an amount under the card's limit.</Input.ErrorMessage>
//   </Input.Root>

import { Children, createContext, forwardRef, isValidElement, useContext, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { OptionIcon, type OptionIconValue } from "../lib/option";
import { tv, type VariantProps } from "../lib/tv";

/** The field's frame, shared with Select's trigger: Slash's field styles. */
export const fieldStyles = tv({
  slots: {
    root: "flex w-full flex-col gap-1",
    frame: [
      "group flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-md border px-3 shadow-sm",
      "bg-neutral-subtle-default typography-body-regular text-neutral-prominent-default",
      "transition-colors duration-100 ease-out hover:bg-neutral-subtle-hover",
      "has-[:disabled]:cursor-not-allowed has-[:disabled]:shadow-none",
    ],
    control: [
      "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:transition-colors placeholder:duration-100",
      "disabled:cursor-not-allowed",
    ],
    slot: "flex shrink-0 items-center gap-1.5 text-neutral-subtle-default [&_svg]:size-icons-md",
    // A leading icon, for what the field holds, like a person or an account. The frame comes in closer on
    // its left, so the icon, not the padding, sets the edge.
    icon: "flex shrink-0 items-center text-neutral-normal-default [&_svg]:size-icons-md",
    label: "flex items-baseline gap-0.5 typography-caption-regular text-neutral-normal-default",
    required: "text-danger-normal-default",
    caption: "typography-caption-regular text-neutral-normal-default",
    error: "flex items-center gap-1 typography-caption-regular text-danger-normal-default [&_svg]:size-icons-sm",
    success: "flex items-center gap-1 typography-caption-regular text-success-normal-default [&_svg]:size-icons-sm",
  },
  variants: {
    validationState: {
      default: {
        frame: [
          "border-neutral-normal-default hover:not-focus-within:border-neutral-normal-hover",
          "focus-within:border-accent-bold-default data-[popup-open]:border-accent-bold-default",
          "has-[:disabled]:border-neutral-normal-disabled has-[:disabled]:bg-neutral-subtle-disabled",
        ],
        control: "placeholder:text-neutral-subtle-default group-hover:placeholder:text-neutral-subtle-hover disabled:placeholder:text-neutral-subtle-disabled",
      },
      error: {
        frame: [
          "border-danger-bold-default hover:not-focus-within:border-danger-bold-hover focus-within:border-danger-bold-active",
          "has-[:disabled]:border-danger-bold-disabled has-[:disabled]:bg-danger-subtle-disabled",
        ],
        control: "placeholder:text-danger-subtle-default group-hover:placeholder:text-danger-subtle-hover",
      },
      success: {
        frame: [
          "border-success-bold-default hover:not-focus-within:border-success-bold-hover focus-within:border-success-bold-active",
          "has-[:disabled]:border-success-bold-disabled has-[:disabled]:bg-success-subtle-disabled",
        ],
        control: "placeholder:text-success-subtle-default group-hover:placeholder:text-success-subtle-hover",
      },
    },
    size: {
      lg: { frame: "h-10 has-data-[slot=field-icon]:ps-2.5" },
      md: { frame: "h-8 px-2.5 has-data-[slot=field-icon]:ps-2" },
      sm: { frame: "h-6 gap-1 rounded-sm px-2 typography-button-small has-data-[slot=field-icon]:ps-1.5 [&_svg]:size-icons-sm" },
    },
    // Read only: it looks like a field but takes no input.
    readOnly: { true: { frame: "pointer-events-none shadow-none" } },
  },
  defaultVariants: { validationState: "default", size: "lg", readOnly: false },
});

type FieldVariants = VariantProps<typeof fieldStyles>;
export type ValidationState = NonNullable<FieldVariants["validationState"]>;
export type FieldSize = NonNullable<FieldVariants["size"]>;

type InputRootContext = { id: string; validationState: ValidationState; size: FieldSize; messageId: string };
const InputContext = createContext<InputRootContext | null>(null);

/** The surrounding Input.Root, if any: its id, state and size. Select's trigger reads it too. */
export const useInputRoot = () => useContext(InputContext);

export type InputRootProps = ComponentPropsWithoutRef<"div"> & {
  /** Colors the field and says which message shows. */
  validationState?: ValidationState;
  /** The control's height: lg 40px, md 32px, sm 24px. */
  size?: FieldSize;
};

function Root({ id, validationState = "default", size = "lg", className, children, ...props }: InputRootProps) {
  const auto = useId();
  const controlId = id ?? auto;
  const s = fieldStyles();
  return (
    <InputContext.Provider value={{ id: controlId, validationState, size, messageId: `${controlId}-message` }}>
      <div className={s.root({ className })} {...props}>
        {children}
      </div>
    </InputContext.Provider>
  );
}

function Label({ required, className, children, htmlFor, id, ...props }: ComponentPropsWithoutRef<"label"> & { required?: boolean }) {
  const ctx = useInputRoot();
  const s = fieldStyles();
  // The id names a control that isn't an input, like a date field's parts, through aria-labelledby.
  return (
    <label id={id ?? (ctx ? `${ctx.id}-label` : undefined)} htmlFor={htmlFor ?? ctx?.id} className={s.label({ className })} {...props}>
      {children}
      {required ? (
        <span aria-hidden className={s.required()}>
          *
        </span>
      ) : null}
    </label>
  );
}

/** Before the text, like an icon or a currency sign. */
function Left({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={fieldStyles().slot({ className })}>{children}</span>;
}

/** After the text, like a unit, a clear button or a hint. */
function Right({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={fieldStyles().slot({ className })}>{children}</span>;
}

export type InputFieldProps = Omit<ComponentPropsWithoutRef<"input">, "size"> &
  Partial<Pick<FieldVariants, "validationState" | "size">> & {
    /** A leading icon for what the field holds: a Phosphor icon, `icon={MagnifyingGlass}`, or an element. The field's left padding tightens around it. */
    icon?: OptionIconValue;
    /** Input.Left and Input.Right. */
    children?: ReactNode;
    /** Classes for the input element itself; className goes on the frame. */
    inputClassName?: string;
  };

const Field = forwardRef<HTMLInputElement, InputFieldProps>(function Field(
  { icon, validationState, size, readOnly, className, inputClassName, children, id, disabled, ...props },
  ref,
) {
  const ctx = useInputRoot();
  const state = validationState ?? ctx?.validationState ?? "default";
  const s = fieldStyles({ validationState: state, size: size ?? ctx?.size ?? "lg", readOnly: Boolean(readOnly) });
  const parts = Children.toArray(children).filter(isValidElement);
  const left = parts.filter((c) => c.type === Left);
  const right = parts.filter((c) => c.type === Right);
  return (
    <div className={s.frame({ className })}>
      {icon ? (
        <span data-slot="field-icon" className={s.icon()}>
          <OptionIcon icon={icon} />
        </span>
      ) : null}
      {left}
      <input
        ref={ref}
        id={id ?? ctx?.id}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={state === "error" || undefined}
        aria-describedby={ctx ? ctx.messageId : undefined}
        className={s.control({ className: inputClassName })}
        {...props}
      />
      {right}
    </div>
  );
});

/** Helper text under the control. Shown in any state. */
function Caption({ className, children }: { className?: string; children: ReactNode }) {
  const ctx = useInputRoot();
  return (
    <p id={ctx && ctx.validationState === "default" ? ctx.messageId : undefined} className={fieldStyles().caption({ className })}>
      {children}
    </p>
  );
}

/** What's wrong, under the control. Shows when the field's validationState is error. */
function ErrorMessage({ className, children }: { className?: string; children?: ReactNode }) {
  const ctx = useInputRoot();
  if (!children || (ctx && ctx.validationState !== "error")) return null;
  return (
    <p id={ctx?.messageId} role="alert" className={fieldStyles().error({ className })}>
      {children}
    </p>
  );
}

/** That it worked, under the control. Shows when the field's validationState is success. */
function SuccessMessage({ className, children }: { className?: string; children?: ReactNode }) {
  const ctx = useInputRoot();
  if (!children || (ctx && ctx.validationState !== "success")) return null;
  return (
    <p id={ctx?.messageId} className={fieldStyles().success({ className })}>
      {children}
    </p>
  );
}

/** The text field, as compound parts. */
export const Input = { Root, Label, Field, Left, Right, Caption, ErrorMessage, SuccessMessage };
