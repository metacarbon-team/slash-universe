"use client";

// Timestamp: when something happened, said the way people say it. Relative for the last week
// ("Just now", "5m ago", "3h ago", "Yesterday", "4d ago"), then a date ("Dec 7", or "Dec 7, 2025"
// in another year). The exact date and time are in a tooltip and in the <time> element's
// datetime. Every timestamp on the page moves on together, once a minute, from one shared clock.

import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "../lib/tv";
import { Tooltip } from "./tooltip";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** Past this many days, a date reads better than "Nd ago". */
const RELATIVE_DAYS = 7;

const dayOfYear = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const dayAndYear = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const exactTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const exactDay = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export type TimestampPrecision = "minute" | "day";

/** Whole calendar days from one date to another, in the reader's time zone. */
function daysBetween(from: Date, to: Date) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
  return Math.round((end - start) / (24 * HOUR));
}

/**
 * The words for a moment, from `now`: "Just now", "5m ago", "3h ago", "Yesterday", "4d ago",
 * "Dec 7", "Dec 7, 2025". With day precision, for dates kept to the day: "Today" in place of the
 * first three. A moment in the future reads as now.
 */
export function formatTimestamp(date: Date | string | number, now: number = Date.now(), precision: TimestampPrecision = "minute") {
  const at = new Date(date);
  const today = new Date(now);
  const since = Math.max(0, now - at.getTime());
  const days = Math.max(0, daysBetween(at, today));
  if (precision === "minute") {
    if (since < MINUTE) return "Just now";
    if (since < HOUR) return `${Math.floor(since / MINUTE)}m ago`;
    if (since < 24 * HOUR) return `${Math.floor(since / HOUR)}h ago`;
  } else if (days === 0) {
    return "Today";
  }
  if (days <= 1) return "Yesterday";
  if (days < RELATIVE_DAYS) return `${days}d ago`;
  return (at.getFullYear() === today.getFullYear() ? dayOfYear : dayAndYear).format(at);
}

/** The exact moment, for a tooltip: "Dec 17, 2026, 2:41 PM", or "Dec 17, 2026" with day precision. */
export function formatExactTimestamp(date: Date | string | number, precision: TimestampPrecision = "minute") {
  return (precision === "day" ? exactDay : exactTime).format(new Date(date));
}

// One clock for the whole page: it ticks on each minute while any timestamp is showing.
let clock = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

function tick() {
  clock = Date.now();
  for (const listener of listeners) listener();
  timer = setTimeout(tick, MINUTE - (clock % MINUTE));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    clock = Date.now();
    timer = setTimeout(tick, MINUTE - (clock % MINUTE));
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearTimeout(timer);
  };
}

/** Now, to the minute, shared by every timestamp on the page. */
export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => clock,
    () => clock,
  );
}

export type TimestampProps = {
  /** The moment: a Date, an ISO string or milliseconds. */
  date: Date | string | number;
  /** Day for dates kept to the day, like when someone was last active: "Today" in place of minutes and hours. */
  precision?: TimestampPrecision;
  /** Words before it, inside the element, like "Invited" or "changed". Lowercase after them. */
  prefix?: ReactNode;
  /** Leave out the tooltip, like inside a menu item, where the item's own label is enough. */
  noTooltip?: boolean;
  className?: string;
};

export function Timestamp({ date, precision = "minute", prefix, noTooltip, className }: TimestampProps) {
  const now = useNow();
  const at = new Date(date);
  let words = formatTimestamp(at, now, precision);
  // After words like "Invited", "Just now" and "Yesterday" go lowercase.
  if (prefix && /^(Just now|Yesterday|Today)$/.test(words)) words = words.toLowerCase();
  const time = (
    // The server's render and the browser's can differ by a minute.
    <time dateTime={at.toISOString()} className={cn("whitespace-nowrap tabular-nums", className)} suppressHydrationWarning>
      {prefix ? <>{prefix} </> : null}
      {words}
    </time>
  );
  if (noTooltip) return time;
  return <Tooltip content={formatExactTimestamp(at, precision)}>{time}</Tooltip>;
}
