"use client";

// Timestamp: one date, written the same way everywhere in the product. Absolute by default, like
// Dec 17, 2026, 2:30 PM. Relative says how long ago, like 5 minutes ago, and turns into the date
// from 3 days on; it keeps itself current, and shows the exact date and time on hover and focus.
// Accounting writes dates the way accountants read them, 12/17/2026 in even-width figures, and is
// always absolute. It takes the text style and color around it.
//
//   <Timestamp date={bill.createdAt} />
//   <Timestamp date={comment.createdAt} relative />
//   <Timestamp date={entry.postedOn} format="accounting" />

import { useEffect, useState } from "react";
import { focusRing } from "../lib/styles";
import { tv } from "../lib/tv";
import { Tooltip } from "./tooltip";

export const timestampStyles = tv({
  base: "whitespace-nowrap",
  variants: {
    format: {
      default: "",
      // Even-width figures, so dates line up in a column.
      accounting: "tabular-nums",
    },
    // Relative takes focus, so its exact time can be read from the keyboard.
    relative: { true: ["rounded-xs", focusRing] },
  },
  defaultVariants: { format: "default" },
});

const LOCALE = "en-US";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** From 3 days away, relative shows the date. */
const RELATIVE_LIMIT = 3 * DAY;

const formats = {
  date: new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", year: "numeric" }),
  dateTime: new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }),
  accountingDate: new Intl.DateTimeFormat(LOCALE, { month: "2-digit", day: "2-digit", year: "numeric" }),
  accountingDateTime: new Intl.DateTimeFormat(LOCALE, { month: "2-digit", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" }),
  exact: new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", timeZoneName: "short" }),
};
const relativeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: "always" });

type DateInput = Date | string | number;

/** The date and time as the default format writes it: Dec 17, 2026, 2:30 PM, or Dec 17, 2026 without the time. */
export function formatDate(date: DateInput, { time = true, format = "default" }: { time?: boolean; format?: "default" | "accounting" } = {}) {
  const d = new Date(date);
  if (format === "accounting") return (time ? formats.accountingDateTime : formats.accountingDate).format(d);
  return (time ? formats.dateTime : formats.date).format(d);
}

/** How long ago, or how far off: Just now, 5 minutes ago, in 2 hours, 2 days ago; the date from 3 days on. */
export function formatRelative(date: DateInput, now: number = Date.now()) {
  const diff = new Date(date).getTime() - now;
  const away = Math.abs(diff);
  if (away < MINUTE) return "Just now";
  if (away >= RELATIVE_LIMIT) return formats.date.format(new Date(date));
  const sign = diff < 0 ? -1 : 1;
  if (away < HOUR) return relativeFormat.format(sign * Math.floor(away / MINUTE), "minute");
  if (away < DAY) return relativeFormat.format(sign * Math.floor(away / HOUR), "hour");
  return relativeFormat.format(sign * Math.floor(away / DAY), "day");
}

/** The exact date and time, with seconds and the time zone: Dec 17, 2026, 2:30:15 PM GMT+1. */
export function formatExact(date: DateInput) {
  return formats.exact.format(new Date(date));
}

/** The current time, moving on every 30 seconds while `on`. */
function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [on]);
  return now;
}

type Common = {
  /** The moment: a Date, an ISO string or a time in milliseconds. */
  date: DateInput;
  className?: string;
};

export type TimestampProps = Common &
  (
    | {
        /** The default: Dec 17, 2026, 2:30 PM, for everything but accounting. */
        format?: "default";
        /** How long ago, like 5 minutes ago, turning into the date from 3 days on. The exact time shows on hover and focus. */
        relative?: boolean;
        /** Shows the time after an absolute date. On by default; relative ignores it. */
        time?: boolean;
      }
    | {
        /** For accounting: 12/17/2026, in even-width figures. Always absolute. */
        format: "accounting";
        relative?: never;
        /** Shows the time after the date, like 12/17/2026, 2:30 PM. Off by default. */
        time?: boolean;
      }
  );

/** A date, written the product's one way: absolute, relative, or for accounting. */
export function Timestamp({ date, format = "default", relative = false, time, className }: TimestampProps) {
  const isRelative = relative && format === "default";
  const now = useNow(isRelative);
  const d = new Date(date);
  const iso = Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  const cls = timestampStyles({ format, relative: isRelative, className });

  if (!isRelative) {
    const text = formatDate(d, { format, time: time ?? format === "default" });
    // The text is the same on the server and in the browser only in the same time zone.
    return (
      <time dateTime={iso} className={cls} suppressHydrationWarning>
        {text}
      </time>
    );
  }

  return (
    <Tooltip.Root>
      <Tooltip.Trigger>
        <time dateTime={iso} tabIndex={0} className={cls} suppressHydrationWarning>
          {formatRelative(d, now)}
        </time>
      </Tooltip.Trigger>
      <Tooltip.Popup>{formatExact(d)}</Tooltip.Popup>
    </Tooltip.Root>
  );
}
