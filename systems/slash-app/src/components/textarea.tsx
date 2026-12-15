"use client";

// Textarea: Slash's multi-line text field, for a note, a memo or a reason. It goes in an Input.Root
// like Input.Field does, and takes the field's label, size and validation state from it. It grows
// with what's typed, from `rows` lines to `maxRows`, then scrolls. With a `maxLength`, a count shows
// in its bottom corner.
//
//   <Input.Root>
//     <Input.Label>Note to Maya</Input.Label>
//     <Textarea placeholder="Optional" maxLength={280} />
//     <Input.Caption>Maya sees this with the decision.</Input.Caption>
//   </Input.Root>

import { forwardRef, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { cn, tv } from "../lib/tv";
import { fieldStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";

// Laid over Input's field styles, which give the border, fill, states and sizes' sides.
export const textareaStyles = tv({
  slots: {
    frame: "h-auto cursor-text flex-col items-stretch gap-0",
    control: "h-auto w-full flex-none resize-none",
    count: "pointer-events-none self-end typography-caption-regular text-neutral-subtle-default tabular-nums select-none",
  },
  variants: {
    size: {
      regular: { control: "py-2", count: "pb-2" },
      sm: { control: "py-1.5", count: "pb-1.5" },
      xs: { control: "py-1", count: "pb-1" },
    },
    // The count sits right under the last line.
    counted: { true: { control: "pb-0" } },
  },
  defaultVariants: { size: "regular", counted: false },
});

export type TextareaProps = Omit<ComponentPropsWithoutRef<"textarea">, "className"> & {
  /** Colors the field. In an Input.Root, set it there instead. */
  validationState?: ValidationState;
  /** The text size and padding: regular, sm or xs. In an Input.Root, set it there instead. */
  size?: FieldSize;
  /** How many lines it grows to before it scrolls. */
  maxRows?: number;
  /** Classes for the frame. */
  className?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { validationState, size, rows = 3, maxRows = 8, maxLength, readOnly, value, defaultValue, onChange, onInput, id, className, ...props },
  ref,
) {
  const ctx = useInputRoot();
  const own = useRef<HTMLTextAreaElement | null>(null);
  const state = validationState ?? ctx?.validationState ?? "default";
  const fieldSize = size ?? ctx?.size ?? "regular";
  const counted = maxLength !== undefined;
  const f = fieldStyles({ validationState: state, size: fieldSize, readOnly: Boolean(readOnly) });
  const s = textareaStyles({ size: fieldSize, counted });
  const controlId = id ?? ctx?.id;
  const countId = controlId ? `${controlId}-count` : undefined;

  // The count follows `value` when it's controlled, and what's typed when it isn't.
  const [typed, setTyped] = useState(() => String(defaultValue ?? "").length);
  const length = value !== undefined ? String(value).length : typed;

  // Grows with its text: as tall as its lines, at least `rows`, until `maxRows`, then it scrolls.
  const fit = () => {
    const el = own.current;
    if (!el) return;
    const style = getComputedStyle(el);
    const max = (parseFloat(style.lineHeight) || 20) * maxRows + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  };
  useLayoutEffect(fit, [value, maxRows, rows, fieldSize]);

  return (
    <div
      className={cn(f.frame(), s.frame(), className)}
      onMouseDown={(e) => {
        // A click on the padding or the count still puts the caret in the text.
        if (e.target !== own.current) {
          e.preventDefault();
          own.current?.focus();
        }
      }}
    >
      <textarea
        ref={(el) => {
          own.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        id={controlId}
        rows={rows}
        maxLength={maxLength}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={state === "error" || undefined}
        aria-describedby={[ctx?.messageId, counted ? countId : undefined].filter(Boolean).join(" ") || undefined}
        onChange={(e) => {
          setTyped(e.target.value.length);
          onChange?.(e);
        }}
        onInput={(e) => {
          fit();
          onInput?.(e);
        }}
        className={cn(f.control(), s.control())}
        {...props}
      />
      {counted ? (
        <span id={countId} className={s.count()}>
          {length}/{maxLength}
        </span>
      ) : null}
    </div>
  );
});
