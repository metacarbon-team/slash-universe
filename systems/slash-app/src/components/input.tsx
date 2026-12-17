"use client";

// Input: Slash's text field. Input.Root is the field: a label, the control, and a caption or a message
// under it. Input.Field is the text box, and its props fill it in, left to right: iconLeft, prefix, the
// text, a counter, a clear X (clearable), suffix, kbd, iconRight and a button, always last, as close to the edge as
// it is to the top. Input.Left and Input.Right take anything else. A Select goes in an Input.Root too,
// and takes its label and state from it; a picker beside the field, like a currency, joins it in an
// InputGroup.
//
//   <Input.Root validationState="error">
//     <Input.Label required>Amount</Input.Label>
//     <Input.Field placeholder="0.00" inputMode="decimal" prefix="$" suffix="USD" />
//     <Input.ErrorMessage>Enter an amount under the card's limit.</Input.ErrorMessage>
//   </Input.Root>
//
//   <Input.Field iconLeft={MagnifyingGlass} placeholder="Search" clearable kbd="/" />
//   <Input.Field defaultValue="8829 1047 3365" readOnly button={<Input.Button icon={Copy} aria-label="Copy" />} />

import { Children, createContext, forwardRef, isValidElement, useContext, useId, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { CaretDown, X, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { OptionIcon, type OptionIconValue } from "../lib/option";
import { Counter } from "./counter";
import { Kbd } from "./kbd";
import { focusRing } from "../lib/styles";
import { cn, tv, type VariantProps } from "../lib/tv";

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
    icon: "flex shrink-0 items-center text-neutral-prominent-default [&_svg]:size-icons-md",
    // The X that empties the field, in Input.Button's colors.
    clear: [
      "-mx-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-normal-default",
      "transition-colors duration-100 ease-out hover:bg-interactive-neutral-normal-hover hover:text-neutral-prominent-default hover:transition-none",
      "[&_svg]:size-icons-md!",
      focusRing,
    ],
    label: "flex items-baseline gap-0.5 typography-caption-regular text-neutral-normal-default",
    required: "text-danger-normal-default",
    // A label with an action at its right, like New vendor; the 24px button sets the row's height.
    labelRow: "flex min-h-4 items-center justify-between gap-2 [&>button]:-my-1",
    caption: "typography-caption-regular text-neutral-normal-default",
    error: "flex items-center gap-1 typography-caption-regular text-danger-normal-default [&_svg]:size-icons-md",
    success: "flex items-center gap-1 typography-caption-regular text-success-normal-default [&_svg]:size-icons-md",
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
    // An icon at an edge pulls the padding in a step; a button at an edge sits as far in as from the top.
    size: {
      lg: {
        frame: [
          "h-10 has-data-[slot=field-icon]:ps-2.5 has-data-[slot=field-icon-right]:pe-2.5 has-data-[slot=field-kbd]:pe-2.5 has-[>[data-slot=field-counter]:last-child]:pe-2.5",
          "has-[>[data-slot=field-left]>[data-slot=field-button]:first-of-type]:ps-2 has-[>[data-slot=field-right]>[data-slot=field-button]:last-of-type]:pe-2",
        ],
      },
      md: {
        frame: [
          "h-8 px-2.5 has-data-[slot=field-icon]:ps-2 has-data-[slot=field-icon-right]:pe-2 has-data-[slot=field-kbd]:pe-2 has-[>[data-slot=field-counter]:last-child]:pe-2",
          "has-[>[data-slot=field-left]>[data-slot=field-button]:first-of-type]:ps-1 has-[>[data-slot=field-right]>[data-slot=field-button]:last-of-type]:pe-1",
        ],
      },
      sm: {
        frame: [
          "h-6 gap-1 rounded-sm px-2 typography-button-small has-data-[slot=field-icon]:ps-1.5 has-data-[slot=field-icon-right]:pe-1.5 has-data-[slot=field-kbd]:pe-1 has-[>[data-slot=field-counter]:last-child]:pe-1.5 [&_svg]:size-icons-md",
          "has-[>[data-slot=field-left]>[data-slot=field-button]:first-of-type]:ps-0.5 has-[>[data-slot=field-right]>[data-slot=field-button]:last-of-type]:pe-0.5",
        ],
      },
    },
    // Ghost: no edge, fill or shadow until hovered or typed in, then Select ghost's hover fill, for a
    // field inside a row or a container that is its frame.
    variant: {
      default: {},
      ghost: {
        frame: [
          "border-transparent bg-transparent shadow-none hover:bg-interactive-neutral-normal-hover hover:transition-none focus-within:bg-interactive-neutral-normal-hover",
          "hover:not-focus-within:border-transparent focus-within:border-transparent data-[popup-open]:border-transparent",
          "has-[:disabled]:border-transparent has-[:disabled]:bg-transparent",
        ],
      },
    },
    // Read only: it looks like a field but takes no input.
    readOnly: { true: { frame: "pointer-events-none shadow-none" } },
  },
  defaultVariants: { validationState: "default", size: "lg", variant: "default", readOnly: false },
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

export type InputLabelProps = ComponentPropsWithoutRef<"label"> & {
  /** A red asterisk after the text. */
  required?: boolean;
  /** At the label's right, outside it: a small ghost Button that adds what the field picks from, like New vendor. */
  action?: ReactNode;
};

function Label({ required, action, className, children, htmlFor, id, ...props }: InputLabelProps) {
  const ctx = useInputRoot();
  const s = fieldStyles();
  // The id names a control that isn't an input, like a date field's parts, through aria-labelledby.
  const label = (
    <label id={id ?? (ctx ? `${ctx.id}-label` : undefined)} htmlFor={htmlFor ?? ctx?.id} className={s.label({ className: action == null ? className : undefined })} {...props}>
      {children}
      {required ? (
        <span aria-hidden className={s.required()}>
          *
        </span>
      ) : null}
    </label>
  );
  if (action == null) return label;
  // A button in a label would name the field; it sits beside it instead.
  return (
    <div className={s.labelRow({ className })}>
      {label}
      {action}
    </div>
  );
}

/** Before the text, for anything the prefix prop doesn't cover. */
function Left({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span data-slot="field-left" className={fieldStyles().slot({ className })}>
      {children}
    </span>
  );
}

/** After the text: a suffix, like a unit, or an Input.Button, like copy or show. */
function Right({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span data-slot="field-right" className={fieldStyles().slot({ className })}>
      {children}
    </span>
  );
}

// The field's size, for the buttons inside it.
const FieldSizeContext = createContext<FieldSize>("lg");

export const inputButtonStyles = tv({
  base: [
    "flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-sm text-neutral-normal-default",
    "transition-colors duration-100 ease-out hover:bg-interactive-neutral-normal-hover hover:text-neutral-prominent-default hover:transition-none",
    "data-[popup-open]:bg-interactive-neutral-normal-hover disabled:pointer-events-none disabled:text-neutral-subtle-disabled",
    "[&_svg]:size-icons-md!",
    focusRing,
  ],
  variants: {
    // 24px in lg and md fields, 20px in sm; it sits as far in from the edge as from the top.
    size: {
      lg: "h-6 px-1.5 typography-button-small",
      md: "h-6 px-1.5 typography-button-small",
      sm: "h-5 rounded-xs px-1 typography-button-small",
    },
    iconOnly: { true: "aspect-square px-0" },
  },
  defaultVariants: { size: "lg", iconOnly: false },
});

export type InputButtonProps = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
  /** A Phosphor icon before the text, or alone; give an icon-only button an `aria-label`. */
  icon?: PhosphorIcon;
  /** A caret after the text, for a button that opens a menu. */
  caret?: boolean;
  children?: ReactNode;
};

/** A button at the field's edge, in Input.Left or Input.Right. Wrap it in a Menu.Trigger to open a menu. */
const Button = forwardRef<HTMLButtonElement, InputButtonProps>(function Button({ icon: Icon, caret, className, children, type, ...props }, ref) {
  const size = useContext(FieldSizeContext);
  return (
    <button
      ref={ref}
      type={type ?? "button"}
      data-slot="field-button"
      className={cn(inputButtonStyles({ size, iconOnly: !children && !caret }), className)}
      {...props}
    >
      {Icon ? <Icon aria-hidden /> : null}
      {children}
      {caret ? <CaretDown aria-hidden /> : null}
    </button>
  );
});

export type InputFieldProps = Omit<ComponentPropsWithoutRef<"input">, "size" | "prefix"> &
  Partial<Pick<FieldVariants, "validationState" | "size" | "variant">> & {
    /** Text before the input, like `$`. For a picker, like a currency, join a Select in an InputGroup. */
    prefix?: ReactNode;
    /** After the text, like a unit: `USD` or `%`. */
    suffix?: ReactNode;
    /** An icon at the left edge for what the field holds: a Phosphor icon, `iconLeft={MagnifyingGlass}`, or an element. The left padding tightens around it. */
    iconLeft?: OptionIconValue;
    /** An icon at the right edge, like a lock on a field that can't change. The right padding tightens around it. */
    iconRight?: OptionIconValue;
    /** A button at the right edge, always last: an Input.Button, like copy or show. */
    button?: ReactNode;
    /** A Counter after the text, like an account's balance: text, `counter="$5,582,494.65"`, or a Counter. */
    counter?: ReactNode;
    /** An X that empties the field, shown while it has text. Off by default. */
    clearable?: boolean;
    /** Called after the X empties the field. */
    onClear?: () => void;
    /** The shortcut that focuses it, at its right end: text, `kbd="/"`, or a Kbd, `kbd={<Kbd meta>K</Kbd>}`. Text is sized to the field. */
    kbd?: ReactNode;
    /** Input.Left and Input.Right, for anything the props don't cover. */
    children?: ReactNode;
    /** Classes for the input element itself; className goes on the frame. */
    inputClassName?: string;
  };

// Empties an input so React's onChange still hears it, controlled or not.
function clearInput(input: HTMLInputElement) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
}

const Field = forwardRef<HTMLInputElement, InputFieldProps>(function Field(
  {
    prefix,
    suffix,
    iconLeft,
    iconRight,
    variant,
    button,
    counter,
    clearable,
    onClear,
    kbd,
    validationState,
    size,
    readOnly,
    className,
    inputClassName,
    children,
    id,
    disabled,
    value,
    defaultValue,
    onChange,
    ...props
  },
  ref,
) {
  const ctx = useInputRoot();
  const state = validationState ?? ctx?.validationState ?? "default";
  const fieldSize = size ?? ctx?.size ?? "lg";
  const s = fieldStyles({ validationState: state, size: fieldSize, variant, readOnly: Boolean(readOnly) });
  const parts = Children.toArray(children).filter(isValidElement);
  const left = parts.filter((c) => c.type === Left);
  const right = parts.filter((c) => c.type === Right);

  // Whether there's text, for the clear X: from value when controlled, tracked when not.
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [typed, setTyped] = useState(() => String(defaultValue ?? "").length > 0);
  const hasText = value !== undefined ? String(value).length > 0 : typed;
  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <FieldSizeContext.Provider value={fieldSize}>
      <div data-slot="field" className={s.frame({ className })}>
        {iconLeft ? (
          <span data-slot="field-icon" className={s.icon()}>
            <OptionIcon icon={iconLeft} />
          </span>
        ) : null}
        {prefix != null ? <Left>{prefix}</Left> : null}
        {left}
        <input
          ref={setRefs}
          id={id ?? ctx?.id}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onChange={(event) => {
            setTyped(event.currentTarget.value.length > 0);
            onChange?.(event);
          }}
          aria-invalid={state === "error" || undefined}
          aria-describedby={ctx ? ctx.messageId : undefined}
          className={s.control({ className: inputClassName })}
          {...props}
        />
        {counter != null ? (
          <span data-slot="field-counter" className="flex shrink-0 items-center">
            {typeof counter === "string" || typeof counter === "number" ? <Counter size={fieldSize === "sm" ? "sm" : "md"}>{counter}</Counter> : counter}
          </span>
        ) : null}
        {clearable && hasText && !disabled && !readOnly ? (
          <button
            type="button"
            aria-label="Clear"
            className={s.clear()}
            onClick={() => {
              if (inputRef.current) clearInput(inputRef.current);
              setTyped(false);
              onClear?.();
            }}
          >
            <X aria-hidden />
          </button>
        ) : null}
        {suffix != null ? <Right>{suffix}</Right> : null}
        {right}
        {kbd ? (
          <span data-slot="field-kbd" className="flex shrink-0 items-center">
            {typeof kbd === "string" ? <Kbd size={fieldSize === "lg" ? "md" : "sm"}>{kbd}</Kbd> : kbd}
          </span>
        ) : null}
        {iconRight ? (
          <span data-slot="field-icon-right" className={s.icon()}>
            <OptionIcon icon={iconRight} />
          </span>
        ) : null}
        {button ? <Right>{button}</Right> : null}
      </div>
    </FieldSizeContext.Provider>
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
export const Input = { Root, Label, Field, Left, Right, Button, Caption, ErrorMessage, SuccessMessage };
