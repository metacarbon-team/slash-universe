"use client";

// Calendar: a month of days to pick a date from, or a range of dates with
// `range`. Arrow keys move between days, Page Up and Page Down between months.
// Date picker opens one under a field. Use Calendar alone when the month stays
// on screen, like a filter beside a list.
//
//   <Calendar aria-label="Due date" value={due} onValueChange={setDue} />
//   <Calendar range months={2} aria-label="Review window" defaultValue={{ start, end }} />
//
// Dates are @internationalized/date values, not JavaScript Dates: a day is
// parseDate("2026-12-18"), and today is today(getLocalTimeZone()). The system
// exports both, and a date's toString() gives the ISO string back.

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridBody as AriaCalendarGridBody,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  CalendarHeading as AriaCalendarHeading,
  RangeCalendar as AriaRangeCalendar,
  type CalendarCellRenderProps,
  type DateRange,
  type DateValue,
} from "react-aria-components";
import { ariaFocusRing } from "../lib/styles";
import { cn } from "../lib/tv";
import { iconButtonStyles } from "./icon-button";

export { getLocalTimeZone, parseDate, today } from "@internationalized/date";
export type { DateRange, DateValue } from "react-aria-components";

// A day: 32px square, quiet until hovered. Days of the next and last month keep their place but
// don't show. Today has a dot under its number, in the text's color, so it shows on a pick too.
const day = cn(
  "relative flex size-8 cursor-default items-center justify-center rounded-sm text-label-13 text-primary tabular-nums transition-colors",
  "data-hovered:bg-muted data-pressed:bg-selected",
  "data-outside-month:invisible",
  // Unavailable days can still be reached with the arrow keys, so screen readers say why they can't be picked.
  "data-unavailable:line-through",
  "data-today:after:absolute data-today:after:bottom-1 data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current",
  ariaFocusRing,
);

// Gray text for days that can't be picked. Not on a pick's fill, which sets its own text color.
const quiet = "data-disabled:text-disabled data-unavailable:text-disabled";

/** A picked day takes the inverse fill; a range fills its ends and puts a band behind the days between. */
const dayClasses =
  (range: boolean) =>
  ({ isSelected, isSelectionStart, isSelectionEnd, isInvalid }: CalendarCellRenderProps) => {
    const end = isSelected && (!range || isSelectionStart || isSelectionEnd);
    return cn(
      day,
      !end && quiet,
      end &&
        (isInvalid
          ? "bg-danger-solid text-on-solid data-hovered:bg-danger-solid data-pressed:bg-danger-solid"
          : "bg-inverse-primary text-inverse-primary data-hovered:bg-inverse-tertiary data-pressed:bg-inverse-secondary"),
      isSelected && !end && (isInvalid ? "bg-danger text-danger data-hovered:bg-danger" : "bg-muted data-hovered:bg-selected"),
      // The band runs square through the range, and rounds where a week starts or ends.
      range && isSelected && "rounded-none [td:first-child>&]:rounded-l-sm [td:last-child>&]:rounded-r-sm",
      range && isSelectionStart && "rounded-l-sm",
      range && isSelectionEnd && "rounded-r-sm",
    );
  };

type CommonProps = {
  /** Two months side by side, for a range that runs into the next month. One by default. */
  months?: 1 | 2;
  /** The earliest day that can be picked. Days before it are grayed out, and Previous stops there. */
  min?: DateValue;
  /** The latest day that can be picked. */
  max?: DateValue;
  /** Days that can't be picked, like weekends. They're struck through, and the arrow keys still reach them. */
  isDateUnavailable?: (date: DateValue) => boolean;
  /** The day each week starts on. The locale's by default. */
  firstDayOfWeek?: "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
  disabled?: boolean;
  /** Shows the pick, but it can't be changed. */
  readOnly?: boolean;
  /** Marks the pick in red, like a range that runs over an unavailable day. Say why nearby. */
  invalid?: boolean;
  /** Names the calendar, like "Due date". Screen readers hear it with the month. */
  "aria-label"?: string;
  className?: string;
};

export type CalendarProps =
  | (CommonProps & {
      range?: false;
      value?: DateValue | null;
      defaultValue?: DateValue | null;
      onValueChange?: (value: DateValue) => void;
    })
  | (CommonProps & {
      /** Pick a start and an end. The first click sets the start, the second the end. */
      range: true;
      value?: DateRange | null;
      defaultValue?: DateRange | null;
      onValueChange?: (value: DateRange) => void;
    });

export function Calendar(props: CalendarProps) {
  const { months = 1, min, max, isDateUnavailable, firstDayOfWeek, disabled, readOnly, invalid, className } = props;
  const shared = {
    minValue: min,
    maxValue: max,
    isDateUnavailable,
    firstDayOfWeek,
    isDisabled: disabled,
    isReadOnly: readOnly,
    isInvalid: invalid,
    visibleDuration: { months },
    "aria-label": props["aria-label"],
    className: cn("w-fit text-primary", className),
  };
  const content = <Months count={months} range={Boolean(props.range)} />;

  if (props.range) {
    return (
      <AriaRangeCalendar {...shared} value={props.value} defaultValue={props.defaultValue} onChange={props.onValueChange}>
        {content}
      </AriaRangeCalendar>
    );
  }
  return (
    <AriaCalendar {...shared} value={props.value} defaultValue={props.defaultValue} onChange={props.onValueChange}>
      {content}
    </AriaCalendar>
  );
}

/** Each month with its name over it. Previous sits over the first month, Next over the last. */
function Months({ count, range }: { count: number; range: boolean }) {
  const nav = (slot: "previous" | "next", icon: ReactNode) => (
    <AriaButton slot={slot} className={iconButtonStyles({ variant: "ghost", size: "sm" })}>
      {icon}
    </AriaButton>
  );
  // Holds a button's place over the other month, so both names stay centered.
  const spacer = <span aria-hidden className="size-control-sm" />;
  return (
    <div className="flex items-start gap-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <header className="flex items-center justify-between gap-2">
            {i === 0 ? nav("previous", <CaretLeft aria-hidden />) : spacer}
            <AriaCalendarHeading offset={{ months: i }} className="text-label-14-medium text-primary" />
            {i === count - 1 ? nav("next", <CaretRight aria-hidden />) : spacer}
          </header>
          {/* Weeks sit 2px apart, so a range's band reads as one row at a time. */}
          <AriaCalendarGrid offset={{ months: i }} className="border-separate border-spacing-x-0 border-spacing-y-0.5">
            <AriaCalendarGridHeader>
              {(weekday) => <AriaCalendarHeaderCell className="h-7 w-8 text-label-12 text-tertiary">{weekday}</AriaCalendarHeaderCell>}
            </AriaCalendarGridHeader>
            <AriaCalendarGridBody>{(date) => <AriaCalendarCell date={date} className={dayClasses(range)} />}</AriaCalendarGridBody>
          </AriaCalendarGrid>
        </div>
      ))}
    </div>
  );
}
