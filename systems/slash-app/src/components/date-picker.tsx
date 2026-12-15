"use client";

// DatePicker: a field for a date, like a bill's due date. People type it a part at a time, with
// digits or the arrow keys, or pick it from a Calendar that opens under the field. With `range`,
// a start and an end, picked from two months side by side; presets, like Last 30 days, sit beside
// the calendar. It goes in an Input.Root, as Input.Field and Select do, and takes the field's
// label, size and state.
//
//   <Input.Root>
//     <Input.Label>Due date</Input.Label>
//     <DatePicker defaultValue="2026-12-18" />
//     <Input.Caption>We pay the bill on this day.</Input.Caption>
//   </Input.Root>
//
// Dates are ISO strings, like Calendar's: "2026-12-18", or { start, end } for a range.

import { Popover as BasePopover } from "@base-ui/react/popover";
import { CalendarBlank } from "@phosphor-icons/react";
import { useMemo, useState, type ReactNode } from "react";
import {
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateSegment as AriaDateSegment,
  FieldError as AriaFieldError,
  Group as AriaGroup,
  type DatePickerState,
  type DateRangePickerState,
  type DateSegmentRenderProps,
} from "react-aria-components";
import { floating, focusRing, hoverMotion, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Calendar, SlashLocale, toDate, toRange, toUnavailable, type DateRange, type UnavailableDates } from "./calendar";
import { fieldStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";

export const datePickerStyles = tv({
  slots: {
    root: "flex w-full min-w-0 flex-col gap-1",
    // The calendar button sits as far in from the right as from the top and bottom.
    frame: "cursor-text",
    segments: "flex min-w-0 items-center",
    dash: "px-1 text-neutral-subtle-default",
    trigger: [
      "ml-auto flex shrink-0 cursor-pointer items-center justify-center rounded-xs text-neutral-normal-default",
      "hover:bg-interactive-neutral-normal-hover hover:text-neutral-normal-hover data-popup-open:bg-interactive-neutral-normal-active",
      "disabled:cursor-not-allowed disabled:bg-transparent disabled:text-neutral-normal-disabled",
      hoverMotion,
      focusRing,
    ],
    popup: [floating, popupMotion, "flex gap-3 p-3"],
    presets: "flex w-36 flex-col gap-0.5 border-r border-neutral-normal-default pr-3",
    preset: [
      "flex cursor-pointer items-center rounded-sm px-2.5 py-2 text-left typography-body-regular text-neutral-prominent-default",
      "hover:bg-interactive-neutral-normal-hover aria-pressed:bg-neutral-normal-default",
      hoverMotion,
      focusRing,
    ],
  },
  variants: {
    size: {
      regular: { frame: "pr-2", trigger: "size-6 [&_svg]:size-icons-md" },
      sm: { frame: "pr-1", trigger: "size-6 [&_svg]:size-icons-md" },
      xs: { frame: "pr-0.5", trigger: "size-5 [&_svg]:size-icons-sm" },
    },
  },
  defaultVariants: { size: "regular" },
});

// One part of the date, like the month. The part being typed in takes the neutral fill; the
// slashes between parts are subtle, and so are empty parts, which show their format (mm/dd/yyyy).
const segment = ({ isFocused, isPlaceholder, isDisabled, type }: DateSegmentRenderProps) =>
  cn(
    "rounded-xs px-0.5 tabular-nums caret-transparent outline-none",
    type === "literal" && "px-0 text-neutral-subtle-default",
    isPlaceholder && "text-neutral-subtle-default",
    isFocused && "bg-neutral-prominent-default text-neutral-prominent-default",
    isDisabled && "text-neutral-normal-disabled",
  );

const segments = (slot?: "start" | "end") => (
  <AriaDateInput slot={slot} className={datePickerStyles().segments()}>
    {(part) => <AriaDateSegment segment={part} className={segment} />}
  </AriaDateInput>
);

/** A quick pick beside the calendar, like Last 30 days. */
export type DatePreset<T> = { label: string; value: T };

type CommonProps = {
  /** The earliest date allowed, like "2026-12-01". Earlier dates show as invalid when people leave the field. */
  min?: string;
  /** The latest date allowed. */
  max?: string;
  /** Days that can't be picked: a list of ISO dates, or a test for one. */
  unavailable?: UnavailableDates;
  disabled?: boolean;
  /** The field's height, if it isn't in an Input.Root: regular 40px, sm 32px, xs 24px. */
  size?: FieldSize;
  validationState?: ValidationState;
  /** Names the field when there's no Input.Label, like in a toolbar. */
  "aria-label"?: string;
  className?: string;
};

export type DatePickerProps =
  | (CommonProps & {
      range?: false;
      value?: string | null;
      defaultValue?: string | null;
      onValueChange?: (value: string | null) => void;
      /** Quick picks beside the calendar, like "End of month". */
      presets?: DatePreset<string>[];
    })
  | (CommonProps & {
      /** A start and an end, typed in one field or picked from two months side by side. */
      range: true;
      value?: DateRange | null;
      defaultValue?: DateRange | null;
      onValueChange?: (value: DateRange | null) => void;
      /** Quick picks beside the calendar, like "Last 30 days". */
      presets?: DatePreset<DateRange>[];
    });

export function DatePicker(props: DatePickerProps) {
  const { min, max, unavailable, disabled, className } = props;
  const field = useInputRoot();
  const size = props.size ?? field?.size ?? "regular";
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);
  const isDateUnavailable = useMemo(() => toUnavailable(unavailable), [unavailable]);
  const s = datePickerStyles({ size });

  const shared = {
    minValue: toDate(min),
    maxValue: toDate(max),
    isDateUnavailable,
    isDisabled: disabled,
    isOpen: open,
    onOpenChange: setOpen,
    shouldForceLeadingZeros: true,
    // The Input.Label around it names it; its parts aren't inputs a <label for> could reach.
    "aria-label": props["aria-label"],
    "aria-labelledby": props["aria-label"] || !field ? undefined : `${field.id}-label`,
    "aria-describedby": field?.messageId,
    className: s.root({ className }),
  };

  // The frame, the calendar's popover and React Aria's message for a date out of range: the same for one date or two.
  const parts = (input: ReactNode, isInvalid: boolean, picker: { range: boolean; presets: ReactNode }) => {
    const validationState = isInvalid ? "error" : (props.validationState ?? field?.validationState ?? "default");
    return (
      <BasePopover.Root open={open} onOpenChange={setOpen}>
        <AriaGroup ref={setAnchor} className={cn(fieldStyles({ size, validationState }).frame(), s.frame())}>
          {input}
          <BasePopover.Trigger disabled={disabled} aria-label={picker.range ? "Choose dates" : "Choose a date"} className={s.trigger()}>
            <CalendarBlank aria-hidden />
          </BasePopover.Trigger>
        </AriaGroup>
        <AriaFieldError className={fieldStyles().error()} />
        <BasePopover.Portal>
          <BasePopover.Positioner anchor={anchor} side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
            {/* Focus goes to the calendar's day, which React Aria moves it to as it opens. */}
            <BasePopover.Popup initialFocus={false} className={s.popup()}>
              {picker.presets}
              {picker.range ? <Calendar range months={2} /> : <Calendar />}
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
    );
  };

  const presetList = <T,>(presets: DatePreset<T>[] | undefined, isPicked: (v: T) => boolean, pick: (v: T) => void) =>
    presets?.length ? (
      <div role="group" aria-label="Presets" className={s.presets()}>
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={isPicked(p.value)}
            className={s.preset()}
            onClick={() => {
              pick(p.value);
              setOpen(false);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
    ) : null;

  if (props.range) {
    const { onValueChange, presets } = props;
    const rangePresets = (state: DateRangePickerState) =>
      presetList(
        presets,
        (v) => state.value?.start?.toString() === v.start && state.value?.end?.toString() === v.end,
        (v) => state.setValue(toRange(v) ?? null),
      );
    return (
      <SlashLocale>
        <AriaDateRangePicker
          {...shared}
          value={toRange(props.value)}
          defaultValue={toRange(props.defaultValue)}
          onChange={onValueChange ? (r) => onValueChange(r ? { start: r.start.toString(), end: r.end.toString() } : null) : undefined}
        >
          {({ isInvalid, state }) =>
            parts(
              <>
                {segments("start")}
                <span aria-hidden className={s.dash()}>
                  –
                </span>
                {segments("end")}
              </>,
              isInvalid,
              { range: true, presets: rangePresets(state) },
            )
          }
        </AriaDateRangePicker>
      </SlashLocale>
    );
  }

  const { onValueChange, presets } = props;
  const singlePresets = (state: DatePickerState) =>
    presetList(
      presets,
      (v) => state.value?.toString() === v,
      (v) => state.setValue(toDate(v) ?? null),
    );
  return (
    <SlashLocale>
      <AriaDatePicker
        {...shared}
        value={toDate(props.value)}
        defaultValue={toDate(props.defaultValue)}
        onChange={onValueChange ? (d) => onValueChange(d ? d.toString() : null) : undefined}
      >
        {({ isInvalid, state }) => parts(segments(), isInvalid, { range: false, presets: singlePresets(state) })}
      </AriaDatePicker>
    </SlashLocale>
  );
}
