"use client";

// DatePicker: a field for a date, like a canvas's due date. People type it a
// part at a time, with the arrow keys or digits, or pick it from a calendar
// that opens under the field. With `range`, a start and an end, like a review
// window, picked from two months side by side.
//
//   <DatePicker label="Due date" defaultValue={parseDate("2026-12-18")} />
//   <DatePicker range label="Review window" min={today(getLocalTimeZone())} />
//
// Its label, hint and error are its own, as a checkbox group's are: don't put
// it in a Field. Dates are @internationalized/date values; see Calendar.

import { CalendarBlank } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import {
  Button as AriaButton,
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  FieldError as AriaFieldError,
  Group as AriaGroup,
  Label as AriaLabel,
  Popover as AriaPopover,
  Text as AriaText,
  type DateRange,
  type DateSegmentRenderProps,
  type DateValue,
} from "react-aria-components";
import { ariaPopupMotion, fieldError, fieldFocus, fieldFrame, fieldHint, fieldLabel, fieldSize, floating } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Calendar } from "./calendar";

type Size = keyof typeof fieldSize;

// The Input frame, with React Aria's states. Its only native control is the calendar button, which
// React Aria also disables when the field is read only, so the frame's :disabled look is undone and
// data-disabled grays it out instead.
const frame = tv({
  base: [
    fieldFrame,
    fieldFocus,
    "has-[:disabled]:bg-primary has-[:disabled]:text-primary",
    "data-disabled:border-tertiary data-disabled:bg-secondary data-disabled:text-disabled data-disabled:hover:border-tertiary",
  ],
  variants: {
    // The calendar button sits 4px in from the right, like a combobox's caret.
    size: { sm: [fieldSize.sm, "pr-1"], md: [fieldSize.md, "pr-1"], lg: [fieldSize.lg, "pr-1.5"] },
  },
  defaultVariants: { size: "md" },
});

// Quiet until hovered, like a ghost icon button. Its ring hugs it, inside the field's.
const calendarButton = tv({
  base: "ml-auto flex shrink-0 items-center justify-center rounded-xs text-tertiary transition hover:bg-muted hover:text-primary focus-visible:outline-offset-0 data-pressed:bg-selected data-disabled:text-disabled data-disabled:hover:bg-transparent [&_svg]:size-icon-md",
  variants: { size: { sm: "size-5", md: "size-6", lg: "size-6" } },
  defaultVariants: { size: "md" },
});

// One part of the date, like the month. The part being typed in takes the inverse fill, as selected
// text does; the slashes between parts are tertiary.
const segment = ({ isFocused, isPlaceholder, type }: DateSegmentRenderProps) =>
  cn(
    "rounded-xs px-0.5 tabular-nums caret-transparent outline-none",
    type === "literal" && "px-0 text-tertiary",
    isPlaceholder && "text-tertiary",
    isFocused && "bg-inverse-primary text-inverse-primary",
  );

const segments = (slot?: "start" | "end", className?: string) => (
  <AriaDateInput slot={slot} className={cn("flex min-w-0 items-center", className)}>
    {(part) => <AriaDateSegment segment={part} className={segment} />}
  </AriaDateInput>
);

type CommonProps = {
  /** Always visible. Says what the date is for: "Due date". Without one, pass aria-label. */
  label?: ReactNode;
  /** A hint under the field. Hidden while an error shows. */
  description?: ReactNode;
  /**
   * What's wrong and how to fix it, shown with `invalid`. A date outside min and max, or on an
   * unavailable day, shows React Aria's own message when people leave the field.
   */
  error?: ReactNode;
  invalid?: boolean;
  /** Marks it required. In a Form, check it on submit and set `invalid` and `error`: the Form doesn't check it. */
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  size?: Size;
  /** The earliest date allowed. */
  min?: DateValue;
  /** The latest date allowed. */
  max?: DateValue;
  /** Days that can't be picked, like weekends. */
  isDateUnavailable?: (date: DateValue) => boolean;
  /** The day each week starts on in the calendar. The locale's by default. */
  firstDayOfWeek?: "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
  /** Names the field when there's no label, like in a filter bar. */
  "aria-label"?: string;
  className?: string;
};

export type DatePickerProps =
  | (CommonProps & {
      range?: false;
      value?: DateValue | null;
      defaultValue?: DateValue | null;
      onValueChange?: (value: DateValue | null) => void;
      /** The form field name. Submits the date as an ISO string, like 2026-12-18. */
      name?: string;
    })
  | (CommonProps & {
      /** A start and an end, picked from two months side by side. */
      range: true;
      value?: DateRange | null;
      defaultValue?: DateRange | null;
      onValueChange?: (value: DateRange | null) => void;
      /** The form field name for the start date. */
      startName?: string;
      /** The form field name for the end date. */
      endName?: string;
    });

export function DatePicker(props: DatePickerProps) {
  const { label, description, error, invalid, required, disabled, readOnly, size = "md", min, max, isDateUnavailable, firstDayOfWeek, className } = props;
  const shared = {
    minValue: min,
    maxValue: max,
    isDateUnavailable,
    firstDayOfWeek,
    isInvalid: invalid,
    isRequired: required,
    isDisabled: disabled,
    isReadOnly: readOnly,
    "aria-label": props["aria-label"],
    // Fills its width, like Input; give it a width beside other fields in a row.
    className: cn("flex w-full min-w-0 flex-col gap-1.5", className),
  };

  // The label, the field, the hint or error, and the calendar's popover: the same for one date or two.
  const parts = (field: ReactNode, isInvalid: boolean, isDisabled: boolean) => (
    <>
      {label ? (
        <AriaLabel data-disabled={isDisabled || undefined} className={cn(fieldLabel, "self-start")}>
          {label}
        </AriaLabel>
      ) : null}
      <AriaGroup className={frame({ size })}>
        {field}
        <AriaButton className={calendarButton({ size })}>
          <CalendarBlank aria-hidden />
        </AriaButton>
      </AriaGroup>
      {description && !isInvalid ? (
        <AriaText slot="description" className={fieldHint}>
          {description}
        </AriaText>
      ) : null}
      {/* With no text of ours, React Aria's message for a date out of range shows. */}
      <AriaFieldError className={fieldError}>{invalid && error ? error : undefined}</AriaFieldError>
      <AriaPopover placement="bottom start" offset={4} className={cn(floating, ariaPopupMotion, "p-3")}>
        <AriaDialog className="outline-none">{props.range ? <Calendar range months={2} /> : <Calendar />}</AriaDialog>
      </AriaPopover>
    </>
  );

  if (props.range) {
    return (
      <AriaDateRangePicker
        {...shared}
        value={props.value}
        defaultValue={props.defaultValue}
        onChange={props.onValueChange}
        startName={props.startName}
        endName={props.endName}
      >
        {({ isInvalid, isDisabled }) =>
          parts(
            <>
              {segments("start")}
              <span aria-hidden className="px-1 text-tertiary">
                –
              </span>
              {segments("end")}
            </>,
            isInvalid,
            isDisabled,
          )
        }
      </AriaDateRangePicker>
    );
  }
  return (
    <AriaDatePicker {...shared} value={props.value} defaultValue={props.defaultValue} onChange={props.onValueChange} name={props.name}>
      {({ isInvalid, isDisabled }) => parts(segments(undefined, "flex-1"), isInvalid, isDisabled)}
    </AriaDatePicker>
  );
}
