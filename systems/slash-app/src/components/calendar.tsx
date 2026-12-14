"use client";

// Calendar: a month of days to pick a date from, or a range of dates with `range`. Arrow keys
// move between days, Page Up and Page Down between months. Date picker opens one under a field;
// use Calendar alone when the month stays on screen, like a filter beside a list.
//
//   <Calendar aria-label="Due date" value={due} onValueChange={setDue} />
//   <Calendar range months={2} aria-label="Statement period" defaultValue={{ start: "2026-12-01", end: "2026-12-18" }} />
//
// Dates are ISO strings, like "2026-12-18", in and out: the same strings a prototype's mock data
// holds. Days read in US English, Sunday first, as in Slash.

import { parseDate, type CalendarDate } from "@internationalized/date";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useMemo, type ReactNode } from "react";
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridBody as AriaCalendarGridBody,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  CalendarHeading as AriaCalendarHeading,
  I18nProvider,
  RangeCalendar as AriaRangeCalendar,
  type CalendarCellRenderProps,
  type DateValue,
} from "react-aria-components";
import { cn, tv } from "../lib/tv";
import { buttonStyles } from "./button";
import { iconButtonStyles } from "./icon-button";

/** A start and an end, as ISO strings. */
export type DateRange = { start: string; end: string };

/** Days that can't be picked: a list of ISO dates, or a test for one, like weekends. */
export type UnavailableDates = string[] | ((date: string) => boolean);

// ---- Strings in, dates out --------------------------------------------------------------------

/** An ISO string as React Aria's date; undefined stays undefined, so a context's value wins. */
export const toDate = (value: string | null | undefined): CalendarDate | null | undefined => (value ? parseDate(value) : value === null ? null : undefined);

export const toRange = (value: DateRange | null | undefined) => (value ? { start: parseDate(value.start), end: parseDate(value.end) } : value === null ? null : undefined);

export const toUnavailable = (unavailable: UnavailableDates | undefined) =>
  unavailable === undefined
    ? undefined
    : typeof unavailable === "function"
      ? (date: DateValue) => unavailable(date.toString())
      : (date: DateValue) => unavailable.includes(date.toString());

/** Every calendar and date field reads US English: month, day, year, and Sunday first. */
export function SlashLocale({ children }: { children: ReactNode }) {
  return <I18nProvider locale="en-US">{children}</I18nProvider>;
}

// ---- Styles -----------------------------------------------------------------------------------

export const calendarStyles = tv({
  slots: {
    root: "w-fit select-none text-neutral-prominent-default data-disabled:opacity-50",
    months: "flex items-start gap-6",
    month: "flex flex-col gap-2",
    header: "flex items-center justify-between gap-2",
    heading: "typography-body-medium text-neutral-prominent-default",
    // Holds a button's place over the other month, so both names stay centered.
    spacer: "size-8",
    // Weeks sit 4px apart; days touch, so a range's band runs unbroken along a week.
    grid: "border-separate border-spacing-x-0 border-spacing-y-1",
    weekday: "size-8 typography-body-regular text-neutral-subtle-default",
    // The cell carries a range's band; the day inside it the fill, the number and the ring.
    cell: "relative size-8 outline-none",
    day: [
      "relative flex size-full cursor-pointer items-center justify-center rounded-xs typography-body-regular tabular-nums",
      "transition-colors duration-100 ease-out",
    ],
  },
});

const band = "bg-accent-subtle-default [td:first-child>&]:rounded-l-xs [td:last-child>&]:rounded-r-xs";
// An end's half of the band, behind the day, toward the rest of the range.
const startBand = "before:absolute before:inset-y-0 before:right-0 before:left-1/2 before:bg-accent-subtle-default [td:last-child>&]:before:hidden";
const endBand = "before:absolute before:inset-y-0 before:right-1/2 before:left-0 before:bg-accent-subtle-default [td:first-child>&]:before:hidden";

type Look = { range: boolean; twoMonths: boolean; calendarDisabled: boolean };

const cellClasses =
  ({ range, twoMonths }: Look) =>
  ({ isSelected, isSelectionStart, isSelectionEnd, isOutsideMonth }: CalendarCellRenderProps) => {
    if (isOutsideMonth) return cn(calendarStyles().cell(), twoMonths && "invisible");
    if (!range || !isSelected) return calendarStyles().cell();
    const single = isSelectionStart && isSelectionEnd;
    return cn(
      calendarStyles().cell(),
      !isSelectionStart && !isSelectionEnd && band,
      isSelectionStart && !single && startBand,
      isSelectionEnd && !single && endBand,
    );
  };

const dayClasses = ({ range, calendarDisabled }: Look, p: CalendarCellRenderProps) => {
  const end = !p.isOutsideMonth && p.isSelected && (!range || p.isSelectionStart || p.isSelectionEnd);
  // Days before min, after max or marked unavailable. A disabled calendar fades as a whole instead.
  const closed = !p.isOutsideMonth && (p.isUnavailable || (p.isDisabled && !calendarDisabled));
  return calendarStyles().day({
    className: cn(
      "text-neutral-prominent-default",
      p.isOutsideMonth && "cursor-default text-neutral-subtle-default",
      closed && "cursor-not-allowed text-neutral-normal-disabled line-through",
      !p.isOutsideMonth && !closed && !end && p.isHovered && "bg-interactive-neutral-normal-hover transition-none",
      !p.isOutsideMonth && !closed && !end && p.isPressed && "bg-interactive-neutral-normal-active",
      end && "bg-accent-prominent-active text-accent-prominent-default",
      end && p.isHovered && "bg-accent-prominent-hover transition-none",
      p.isFocusVisible && "outline-2 outline-offset-1 outline-focus",
      // Today: a 4px dot under the number, in the text's color, so it shows on a pick too.
      p.isToday && !p.isOutsideMonth && "after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-current",
    ),
  });
};

// ---- Calendar ---------------------------------------------------------------------------------

type CommonProps = {
  /** Two months side by side, for a range that runs into the next month. One by default. */
  months?: 1 | 2;
  /** The earliest day that can be picked, like "2026-12-01". Days before it are struck through. */
  min?: string;
  /** The latest day that can be picked. */
  max?: string;
  /** Days that can't be picked, struck through. The arrow keys still reach them, so screen readers say why. */
  unavailable?: UnavailableDates;
  disabled?: boolean;
  /** Names the calendar, like "Due date". Screen readers hear it with the month. */
  "aria-label"?: string;
  className?: string;
};

export type CalendarProps =
  | (CommonProps & {
      range?: false;
      value?: string | null;
      defaultValue?: string | null;
      onValueChange?: (value: string) => void;
    })
  | (CommonProps & {
      /** Pick a start and an end. The first click sets the start, the second the end. */
      range: true;
      value?: DateRange | null;
      defaultValue?: DateRange | null;
      onValueChange?: (value: DateRange) => void;
    });

export function Calendar(props: CalendarProps) {
  const { months = 1, min, max, unavailable, disabled, className } = props;
  const s = calendarStyles();
  const look: Look = { range: Boolean(props.range), twoMonths: months === 2, calendarDisabled: Boolean(disabled) };
  const isDateUnavailable = useMemo(() => toUnavailable(unavailable), [unavailable]);

  // Left undefined when not given, so a date picker's context fills them in.
  const shared = {
    minValue: toDate(min),
    maxValue: toDate(max),
    isDateUnavailable,
    isDisabled: disabled,
    visibleDuration: { months },
    "aria-label": props["aria-label"],
    className: s.root({ className }),
  };
  const content = <Months count={months} look={look} />;

  if (props.range) {
    const { onValueChange } = props;
    return (
      <SlashLocale>
        <AriaRangeCalendar
          {...shared}
          value={toRange(props.value)}
          defaultValue={toRange(props.defaultValue)}
          onChange={onValueChange ? (r) => onValueChange({ start: r.start.toString(), end: r.end.toString() }) : undefined}
        >
          {content}
        </AriaRangeCalendar>
      </SlashLocale>
    );
  }
  const { onValueChange } = props;
  return (
    <SlashLocale>
      <AriaCalendar
        {...shared}
        value={toDate(props.value)}
        defaultValue={toDate(props.defaultValue)}
        onChange={onValueChange ? (d) => onValueChange(d.toString()) : undefined}
      >
        {content}
      </AriaCalendar>
    </SlashLocale>
  );
}

/** Each month with its name over it. Previous sits over the first month's first column, Next over the last's last. */
function Months({ count, look }: { count: number; look: Look }) {
  const s = calendarStyles();
  const nav = (slot: "previous" | "next", icon: ReactNode) => (
    <AriaButton slot={slot} className={cn(buttonStyles({ variant: "ghost-neutral", size: "md" }), iconButtonStyles({ size: "md" }))}>
      {icon}
    </AriaButton>
  );
  return (
    <div className={s.months()}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={s.month()}>
          <header className={s.header()}>
            {i === 0 ? nav("previous", <CaretLeft aria-hidden className="size-icons-md" />) : <span aria-hidden className={s.spacer()} />}
            <AriaCalendarHeading offset={{ months: i }} className={s.heading()} />
            {i === count - 1 ? nav("next", <CaretRight aria-hidden className="size-icons-md" />) : <span aria-hidden className={s.spacer()} />}
          </header>
          <AriaCalendarGrid offset={{ months: i }} className={s.grid()}>
            <AriaCalendarGridHeader>{(weekday) => <AriaCalendarHeaderCell className={s.weekday()}>{weekday}</AriaCalendarHeaderCell>}</AriaCalendarGridHeader>
            <AriaCalendarGridBody>
              {(date) => (
                <AriaCalendarCell date={date} className={cellClasses(look)}>
                  {(p) => <span className={dayClasses(look, p)}>{p.formattedDate}</span>}
                </AriaCalendarCell>
              )}
            </AriaCalendarGridBody>
          </AriaCalendarGrid>
        </div>
      ))}
    </div>
  );
}
