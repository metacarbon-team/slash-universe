"use client";

// FilterPill: Slash's quick filters, a row of pills in the toolbar above a table. A pill reads
// "Status" and opens a list; once something is picked it reads "Status: Settled, Pending" with a
// button to clear it. FilterPill.Search opens a text field, FilterPill.Date picks a range like
// Last 30 days, and FilterPill.Sort always has a value, so it has no clear button.
//
//   <div className="flex flex-wrap items-center gap-2">
//     <FilterPill.Search label="Search" value={query} onValueChange={setQuery} />
//     <FilterPill.Date value={range} onValueChange={setRange} />
//     <FilterPill label="Status" icon={CircleDashed} multiple options={statuses} value={status} onValueChange={setStatus} />
//     <FilterPill.Sort label="Sort by" options={sorts} value={sort} onValueChange={setSort} className="ml-auto" />
//   </div>
//
// Each is controlled with value and onValueChange, or uncontrolled with defaultValue.

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { CalendarBlank, CaretDown, Check, MagnifyingGlass, X, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { forwardRef, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { ListScroll } from "../lib/list-scroll";
import { floating, focusRing, listItem, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { buttonStyles } from "./button";
import { Calendar, type DateRange } from "./calendar";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { Select } from "./select";

export const filterPillStyles = tv({
  slots: {
    root: "inline-flex max-w-full items-center",
    // Button's solid-filter, at Slash's 28px filter size: body text and no shadow.
    trigger: "group/pill h-7 min-w-0 gap-1.5 px-2 typography-body-regular hover:shadow-none data-popup-open:border-neutral-normal-active",
    icon: "size-icons-md shrink-0",
    // Once something is picked, only what's picked turns prominent; the pill keeps its rest look.
    value: "relative flex max-w-40 min-w-0 items-baseline gap-1 text-neutral-prominent-default",
    valueText: "min-w-0 truncate",
    // How many picks didn't fit, after the ones that did.
    more: "shrink-0",
    measure: "invisible absolute whitespace-nowrap",
    caret: "size-icons-md shrink-0 transition-transform duration-200 ease-out group-data-popup-open/pill:rotate-180 motion-reduce:transition-none",
    // The clear button's left edge is the line between it and the pill.
    clear: "h-7 w-7 rounded-l-none p-0 hover:shadow-none",
    popup: [floating, popupMotion, "flex max-h-(--available-height) min-w-48 flex-col overflow-hidden"],
    search: "flex shrink-0 items-center gap-2 border-b border-neutral-normal-default px-3 text-neutral-subtle-default [&_svg]:size-icons-md",
    searchInput: "h-9 min-w-0 flex-1 bg-transparent typography-body-regular text-neutral-prominent-default outline-none placeholder:text-neutral-subtle-default",
    // Scrolls in a ListScroll, which holds its padding.
    list: "flex flex-col outline-none",
    // The shared row, as a grid so the check keeps its column; a multiple list's checkbox comes first.
    item: [listItem, "grid grid-cols-[1fr_0.75rem]"],
    checkItem: [listItem, "grid grid-cols-[auto_1fr] gap-2"],
    // A conditional pill's is / is not, a medium Select above the list.
    operator: "shrink-0 border-b border-neutral-normal-default p-1.5",
    operatorText: "shrink-0 text-neutral-normal-default",
    // The date pill: ranges beside a month.
    datePopup: [floating, popupMotion, "flex"],
    presets: "flex w-36 shrink-0 flex-col gap-0.5 border-r border-neutral-normal-default p-1",
    preset: [listItem, "w-full cursor-pointer text-left hover:bg-interactive-neutral-normal-hover hover:transition-none", focusRing],
    calendar: "p-3",
    indicator: "flex items-center justify-center text-accent-normal-default [&_svg]:size-icons-xs",
    empty: "px-2.5 py-2 typography-body-regular text-neutral-subtle-default",
    // The popover is the search field's frame; the field inside is ghost.
    field: "w-72",
  },
});

/** One choice in a pill's list. */
export type FilterOption = { value: string; label: string };

/** A pill controlled with value, or uncontrolled with defaultValue. */
function useValue<T>(value: T | undefined, defaultValue: T, onValueChange?: (value: T) => void) {
  const [own, setOwn] = useState(defaultValue);
  const current = value !== undefined ? value : own;
  const set = (next: T) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  return [current, set] as const;
}

// ---- The pill ---------------------------------------------------------------------------------

type PillTriggerProps = Omit<ComponentPropsWithoutRef<"button">, "value"> & {
  label: string;
  icon?: PhosphorIcon;
  /** What's picked, as text; empty when nothing is. */
  value: string;
  /** Each pick's label, for a multiple pill: the ones that don't fit read as "+2". */
  picks?: string[];
  /** A conditional pill's operator, like "is not": it reads "Type is not Card request". */
  operator?: string;
  /** "Label value" with no colon, like Sort by Newest. */
  bare?: boolean;
  /** The pill is joined to its clear button. */
  clearable: boolean;
};

/** What's picked, at most 160px wide. With several picks, the ones that fit, then "+2" for the rest; the
 *  first pick truncates when even it doesn't fit beside its "+N". */
function PillValue({ value, picks, className }: { value: string; picks?: string[]; className?: string }) {
  const s = filterPillStyles();
  const box = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(picks?.length ?? 0);
  const key = picks?.join("\u0000") ?? "";
  useLayoutEffect(() => {
    if (!picks || picks.length < 2 || !box.current || !measure.current) return setShown(picks?.length ?? 0);
    const max = parseFloat(getComputedStyle(box.current).maxWidth) || Infinity;
    const [line, plus] = Array.from(measure.current.children) as HTMLElement[];
    const width = (text: string, el: HTMLElement) => ((el.textContent = text), el.getBoundingClientRect().width);
    const gap = 4;
    let fit = 1;
    for (let n = picks.length; n >= 1; n--) {
      const rest = picks.length - n;
      const w = width(picks.slice(0, n).join(", "), line) + (rest ? gap + width(`+${rest}`, plus) : 0);
      if (w <= max) {
        fit = n;
        break;
      }
    }
    setShown(fit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const rest = picks ? picks.length - shown : 0;
  return (
    <span ref={box} className={s.value({ className })}>
      {rest > 0 ? (
        <>
          {/* Screen readers hear every pick; the eye gets the ones that fit and the count of the rest. */}
          <span className="sr-only">{value}</span>
          <span aria-hidden className={s.valueText()}>
            {picks!.slice(0, shown).join(", ")}
          </span>
          <span aria-hidden className={s.more()}>
            +{rest}
          </span>
        </>
      ) : (
        <span className={s.valueText()}>{value}</span>
      )}
      {picks && picks.length > 1 ? (
        <span ref={measure} aria-hidden className={s.measure()}>
          <span />
          <span />
        </span>
      ) : null}
    </span>
  );
}

/** The pill's face: icon, "Label" or "Label: value", and the caret while there's nothing to clear. */
const PillFace = forwardRef<HTMLButtonElement, PillTriggerProps & { as: "menu" | "popover" }>(function PillFace(
  { as, label, icon: Icon, value, picks, operator, bare, clearable, className, ...props },
  ref,
) {
  const s = filterPillStyles();
  const picked = value !== "";
  const classes = cn(buttonStyles({ variant: "solid-filter", cutoffRight: clearable }), s.trigger(), className);
  const face = (
    <>
      {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
      <span className="shrink-0">{picked && !operator && !bare ? `${label}:` : label}</span>
      {picked && operator ? <span className={cn(s.operatorText(), "-ms-0.5")}>{operator}</span> : null}
      {/* With no colon, the label and value read as one phrase, a word space apart: Sort by Newest. */}
      {picked ? <PillValue value={value} picks={picks} className={bare || operator ? "-ms-0.5" : undefined} /> : null}
      {clearable ? null : <CaretDown aria-hidden className={s.caret()} />}
    </>
  );
  return as === "menu" ? (
    <BaseMenu.Trigger ref={ref} className={classes} {...props}>
      {face}
    </BaseMenu.Trigger>
  ) : (
    <BasePopover.Trigger ref={ref} className={classes} {...props}>
      {face}
    </BasePopover.Trigger>
  );
});

function Clear({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button type="button" aria-label={`Clear ${label}`} onClick={onClear} className={cn(buttonStyles({ variant: "solid-filter" }), filterPillStyles().clear())}>
      <X aria-hidden className="size-icons-md" />
    </button>
  );
}

type ListPillCommon = {
  /** What it filters, like "Status". Reads "Status: Settled" once something is picked. */
  label: string;
  /** Before the label, like the column's icon. */
  icon?: PhosphorIcon;
  options: FilterOption[];
  /** A search field over the list. On by default; Sort has none. */
  searchable?: boolean;
  /** Offer is and is not, above the list. The pill reads "Type is not Card request". */
  conditional?: boolean;
  /** "is" or "is-not". Controlled with onOperatorChange, or uncontrolled with defaultOperator. */
  operator?: FilterOperator;
  defaultOperator?: FilterOperator;
  onOperatorChange?: (operator: FilterOperator) => void;
  disabled?: boolean;
  className?: string;
};

/** A conditional pill's operator. */
export type FilterOperator = "is" | "is-not";
const OPERATORS: Record<FilterOperator, string> = { is: "is", "is-not": "is not" };
const OPERATOR_ITEMS = (Object.keys(OPERATORS) as FilterOperator[]).map((value) => ({ value, label: OPERATORS[value] }));

export type FilterPillProps =
  | (ListPillCommon & {
      multiple?: false;
      /** The picked option's value; "" for none. */
      value?: string;
      defaultValue?: string;
      onValueChange?: (value: string) => void;
    })
  | (ListPillCommon & {
      /** Pick any number; the list stays open while people pick. */
      multiple: true;
      value?: string[];
      defaultValue?: string[];
      onValueChange?: (value: string[]) => void;
    });

type ListPillInternal = FilterPillProps & { required?: boolean };

function ListPill(props: ListPillInternal) {
  const { label, icon, options, disabled, className, required = false } = props;
  const s = filterPillStyles();
  const trigger = useRef<HTMLButtonElement>(null);
  const [single, setSingle] = useValue(props.multiple ? undefined : props.value, props.multiple ? "" : (props.defaultValue ?? ""), props.multiple ? undefined : props.onValueChange);
  const [many, setMany] = useValue(props.multiple ? props.value : undefined, props.multiple ? (props.defaultValue ?? []) : [], props.multiple ? props.onValueChange : undefined);

  const picked = props.multiple ? options.filter((o) => many.includes(o.value)) : options.filter((o) => o.value === single);
  const text = picked.map((o) => o.label).join(", ");
  const clearable = text !== "" && !required;
  const searchable = props.searchable ?? true;
  const [operator, setOperator] = useValue<FilterOperator>(props.operator, props.defaultOperator ?? "is", props.onOperatorChange);

  const clear = () => {
    if (props.multiple) setMany([]);
    else setSingle("");
    trigger.current?.focus();
  };

  const items = props.multiple
    ? options.map((o) => (
        <BaseMenu.CheckboxItem
          key={o.value}
          label={o.label}
          checked={many.includes(o.value)}
          onCheckedChange={(on) => setMany(on ? [...many, o.value] : many.filter((v) => v !== o.value))}
          className={s.checkItem()}
        >
          <BaseMenu.CheckboxItemIndicator keepMounted render={<Checkbox.Box />} />
          <span className="min-w-0 truncate">{o.label}</span>
        </BaseMenu.CheckboxItem>
      ))
    : [
        <BaseMenu.RadioGroup key="group" value={single} onValueChange={(v: string) => setSingle(v)}>
          {options.map((o) => (
            <BaseMenu.RadioItem key={o.value} value={o.value} label={o.label} closeOnClick className={s.item()}>
              <span className="min-w-0 truncate">{o.label}</span>
              <BaseMenu.RadioItemIndicator className={s.indicator()}>
                <Check aria-hidden />
              </BaseMenu.RadioItemIndicator>
            </BaseMenu.RadioItem>
          ))}
        </BaseMenu.RadioGroup>,
      ];

  const menu = (
    <BaseMenu.Root disabled={disabled}>
      <PillFace
        as="menu"
        ref={trigger}
        label={label}
        icon={icon}
        value={text}
        picks={props.multiple ? picked.map((o) => o.label) : undefined}
        operator={props.conditional ? OPERATORS[operator] : undefined}
        bare={required}
        clearable={clearable}
        disabled={disabled}
      />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
          <BaseMenu.Popup className={s.popup()}>
            {props.conditional ? (
              <div className={s.operator()}>
                <Select.Root size="md" items={OPERATOR_ITEMS} value={operator} onValueChange={(v) => v && setOperator(v as FilterOperator)}>
                  <Select.Trigger aria-label={`${label} condition`} />
                  <Select.Popup>
                    {OPERATOR_ITEMS.map((o) => (
                      <Select.Item key={o.value} value={o.value}>
                        {o.label}
                      </Select.Item>
                    ))}
                  </Select.Popup>
                </Select.Root>
              </div>
            ) : null}
            {searchable ? (
              <>
                <div className={s.search()}>
                  <MagnifyingGlass aria-hidden />
                  <BaseMenu.Input aria-label={`Search ${label.toLowerCase()}`} placeholder="Search" className={s.searchInput()} />
                </div>
                <BaseMenu.Empty className={s.empty()}>No matches</BaseMenu.Empty>
                <ListScroll className="max-h-72">
                  <BaseMenu.List className={s.list()}>{items}</BaseMenu.List>
                </ListScroll>
              </>
            ) : (
              <ListScroll>{items}</ListScroll>
            )}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );

  return (
    <div className={s.root({ className })}>
      {searchable ? <BaseMenu.FilterProvider autoHighlight>{menu}</BaseMenu.FilterProvider> : menu}
      {clearable ? <Clear label={label} onClear={clear} /> : null}
    </div>
  );
}

/** A pill that filters by a list: one value, or several with `multiple`. */
function FilterPillRoot(props: FilterPillProps) {
  return <ListPill {...props} />;
}

// ---- Sort -------------------------------------------------------------------------------------

export type FilterPillSortProps = Omit<ListPillCommon, "searchable" | "conditional" | "operator" | "defaultOperator" | "onOperatorChange"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/** How the table is sorted: one value, always set, so there's nothing to clear. */
function Sort(props: FilterPillSortProps) {
  return <ListPill {...props} searchable={false} required />;
}

// ---- Date -------------------------------------------------------------------------------------

/** Slash's date ranges. Values count days back from today. */
const DATE_RANGES: FilterOption[] = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

/** A preset's value, like "30", or a range picked on the calendar. */
export type FilterDateValue = string | DateRange;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The days a preset covers, ending today. */
function presetRange(days: string): DateRange | null {
  const n = Number(days);
  if (!Number.isFinite(n) || n <= 0) return null;
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - (n - 1));
  return { start: iso(start), end: iso(end) };
}

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const dayYearFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const parse = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "Dec 1 – Dec 18", with years only when the range leaves this one. */
function formatRange({ start, end }: DateRange) {
  const a = parse(start);
  const b = parse(end);
  const thisYear = new Date().getFullYear();
  const f = a.getFullYear() === thisYear && b.getFullYear() === thisYear ? dayFormat : dayYearFormat;
  return start === end ? f.format(a) : `${f.format(a)} – ${f.format(b)}`;
}

export type FilterPillDateProps = Partial<Pick<ListPillCommon, "label" | "options" | "icon">> &
  Pick<ListPillCommon, "disabled" | "className"> & {
    /** A preset's value, like "30", a range like { start: "2026-12-01", end: "2026-12-18" }, or "" for any date. */
    value?: FilterDateValue;
    defaultValue?: FilterDateValue;
    onValueChange?: (value: FilterDateValue) => void;
  };

/** A date range: presets like Last 30 days beside a calendar for any range. Reads "Date" with a calendar icon. */
function DatePill({ label = "Date", icon = CalendarBlank, options = DATE_RANGES, value, defaultValue = "", onValueChange, disabled, className }: FilterPillDateProps) {
  const s = filterPillStyles();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useValue<FilterDateValue>(value, defaultValue, onValueChange);
  const preset = typeof current === "string" ? options.find((o) => o.value === current) : undefined;
  const range = typeof current === "string" ? presetRange(current) : current;
  const text = preset ? preset.label : typeof current === "string" ? "" : formatRange(current);
  const clearable = text !== "";
  const pick = (next: FilterDateValue) => {
    setCurrent(next);
    setOpen(false);
  };
  return (
    <div className={s.root({ className })}>
      <BasePopover.Root open={open} onOpenChange={setOpen}>
        <PillFace as="popover" ref={trigger} label={label} icon={icon} value={text} clearable={clearable} disabled={disabled} />
        <BasePopover.Portal>
          <BasePopover.Positioner side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
            <BasePopover.Popup className={s.datePopup()}>
              <div className={s.presets()} role="group" aria-label="Ranges">
                {options.map((o) => (
                  <button key={o.value} type="button" aria-pressed={current === o.value} data-selected={current === o.value ? "" : undefined} onClick={() => pick(o.value)} className={s.preset()}>
                    {o.label}
                  </button>
                ))}
              </div>
              <div className={s.calendar()}>
                <Calendar range aria-label={label} value={range} onValueChange={pick} />
              </div>
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {clearable ? (
        <Clear
          label={label}
          onClear={() => {
            setCurrent("");
            trigger.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

// ---- Search -----------------------------------------------------------------------------------

export type FilterPillSearchProps = {
  /** What it searches, like "Search" or "Merchant". Reads "Merchant: figma" once something is typed. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

/** A text filter: a pill that opens a search field. The table filters as people type; Enter closes it. */
function Search({ label, value, defaultValue = "", onValueChange, placeholder = "Search", disabled, className }: FilterPillSearchProps) {
  const s = filterPillStyles();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useValue(value, defaultValue, onValueChange);
  const shown = text.trim();
  const clearable = shown !== "";
  return (
    <div className={s.root({ className })}>
      <BasePopover.Root open={open} onOpenChange={setOpen}>
        <PillFace as="popover" ref={trigger} label={label} icon={MagnifyingGlass} value={shown} clearable={clearable} disabled={disabled} />
        <BasePopover.Portal>
          <BasePopover.Positioner side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
            <BasePopover.Popup className={cn(s.popup(), s.field())}>
              <Input.Root size="md">
                <Input.Field
                  variant="ghost"
                  // The popover is the frame and the field has focus while it's open, so no fill.
                  className="hover:bg-transparent focus-within:bg-transparent"
                  iconLeft={MagnifyingGlass}
                  aria-label={label}
                  placeholder={placeholder}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setOpen(false);
                  }}
                />
              </Input.Root>
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {clearable ? (
        <Clear
          label={label}
          onClear={() => {
            setText("");
            trigger.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

/** Quick filters: a list pill, with Search, Date and Sort. */
export const FilterPill = Object.assign(FilterPillRoot, { Search, Date: DatePill, Sort });
