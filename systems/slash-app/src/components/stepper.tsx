"use client";

// Stepper: a number field with a minus at its left and a plus at its right, to nudge a small count
// up or down, like how many cards to issue. Typing works too. The buttons stop at min and max, and
// repeat while held; the arrow keys step by one, Page Up and Down by ten, Home and End jump to min
// and max. Built on Base UI's NumberField, in the field's own frame and sizes.
//
//   <Input.Root>
//     <Input.Label required>No. of cards</Input.Label>
//     <Stepper defaultValue={1} min={1} max={50} />
//   </Input.Root>

import { NumberField as Base } from "@base-ui/react/number-field";
import { Minus, Plus } from "@phosphor-icons/react";
import { cn, tv } from "../lib/tv";
import { fieldStyles, inputButtonStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";

export const stepperStyles = tv({
  slots: {
    // As wide as a few digits and its two buttons; className widens it.
    root: "flex",
    // The number sits in the middle, in tabular figures so it doesn't shift as it changes.
    input: "text-center tabular-nums",
    // The buttons fade at min and max, where they stop.
    button: "data-disabled:pointer-events-none data-disabled:text-neutral-subtle-disabled",
  },
  variants: {
    // 104, 96 and 80px wide, like the demo's No. of cards: room for three digits between the buttons.
    size: {
      lg: { root: "w-26" },
      md: { root: "w-24" },
      sm: { root: "w-20" },
    },
  },
  defaultVariants: { size: "lg" },
});

// A button at the frame's edge pulls the padding in to match the button's gap from the top.
const EDGE: Record<FieldSize, string> = { lg: "px-2", md: "px-1", sm: "px-0.5" };

export type StepperProps = {
  /** The number, when you hold it. `null` while the field is empty. */
  value?: number | null;
  /** The number it starts at, when it holds its own. */
  defaultValue?: number;
  /** Called with each new number, or `null` once emptied. */
  onValueChange?: (value: number | null) => void;
  /** The lowest it goes; minus stops here. */
  min?: number;
  /** The highest it goes; plus stops here. */
  max?: number;
  /** How much a click or an arrow key moves it. 1 by default. */
  step?: number;
  /** How the number shows, as Intl.NumberFormat options: `{ style: "percent" }`. */
  format?: Intl.NumberFormatOptions;
  /** The field's height: lg 40px, md 32px, sm 24px. From Input.Root when inside one. */
  size?: FieldSize;
  /** Colors it like an Input. From Input.Root when inside one. */
  validationState?: ValidationState;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** The name it sends with a form. */
  name?: string;
  /** The input's id; Input.Root gives one, so its label points here. */
  id?: string;
  /** Without an Input.Label: what it counts. */
  "aria-label"?: string;
  /** The minus button's name for screen readers. "Decrease" by default. */
  decrementLabel?: string;
  /** The plus button's name for screen readers. "Increase" by default. */
  incrementLabel?: string;
  className?: string;
};

export function Stepper({
  size,
  validationState,
  id,
  className,
  "aria-label": ariaLabel,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  step = 1,
  ...props
}: StepperProps) {
  const ctx = useInputRoot();
  const fieldSize = size ?? ctx?.size ?? "lg";
  const state = validationState ?? ctx?.validationState ?? "default";
  const field = fieldStyles({ validationState: state, size: fieldSize, readOnly: Boolean(props.readOnly) });
  const s = stepperStyles({ size: fieldSize });
  const button = cn(inputButtonStyles({ size: fieldSize, iconOnly: true }), s.button());
  return (
    <Base.Root id={id ?? ctx?.id} step={step} className={s.root({ className })} {...props}>
      <Base.Group data-slot="field" className={cn(field.frame(), EDGE[fieldSize])}>
        <Base.Decrement aria-label={decrementLabel} className={button}>
          <Minus aria-hidden />
        </Base.Decrement>
        <Base.Input
          aria-label={ariaLabel}
          aria-invalid={state === "error" || undefined}
          aria-describedby={ctx ? ctx.messageId : undefined}
          className={field.control({ className: s.input() })}
        />
        <Base.Increment aria-label={incrementLabel} className={button}>
          <Plus aria-hidden />
        </Base.Increment>
      </Base.Group>
    </Base.Root>
  );
}
