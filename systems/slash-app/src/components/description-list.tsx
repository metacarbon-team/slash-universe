"use client";

// Description list: a record's details as label-value pairs, like a transaction's in its panel.
// Side by side, the labels in a column as wide as the widest; or stacked, each label above its value.
// A label and its value share a text baseline, whatever the value holds. Values wrap, or truncate one by
// one, and can have an icon before them.
// Sections group items under a title, More hides the rest behind Show more, a Slot is a whole row of
// anything, and an Action makes a value one clickable area that copies it or does something.
//
//   <DescriptionList.Root align="end" dividers>
//     <DescriptionList.Item>
//       <DescriptionList.Label>Status</DescriptionList.Label>
//       <DescriptionList.Value><Badge color="success">Settled</Badge></DescriptionList.Value>
//     </DescriptionList.Item>
//     <DescriptionList.Item>
//       <DescriptionList.Label>Transaction ID</DescriptionList.Label>
//       <DescriptionList.Value>
//         <DescriptionList.Action copy="txn_8KQ2M4" label="Copy transaction ID">txn_8KQ2M4</DescriptionList.Action>
//       </DescriptionList.Value>
//     </DescriptionList.Item>
//     <DescriptionList.Section title="Card">…</DescriptionList.Section>
//     <DescriptionList.More>…</DescriptionList.More>
//   </DescriptionList.Root>

import { CaretDown, CaretRight, Check, Copy as CopyIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import {
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { focusRing } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";

// The first item of a list or section has nothing above it, the last nothing below it nor a divider.
const edges = [
  "[&>[data-slot=description-list-item]:first-child]:pt-0",
  "[&>[data-slot=description-list-item]:last-child]:pb-0",
  "[&>[data-slot=description-list-item]:last-child]:border-b-0",
];

export const descriptionListStyles = tv({
  slots: {
    root: ["w-full min-w-0", ...edges, "[&>[data-slot=description-list-section]:first-child]:pt-0"],
    item: "min-w-0 py-2.5",
    // Label and value line up by their first line's baseline, so a badge, an icon or a hover fill never
    // moves one against the other.
    label: "min-w-0 typography-body-regular text-neutral-normal-default",
    value: "flex min-w-0 items-baseline typography-body-medium text-neutral-prominent-default",
    // The icon and the text together; an Action's hover fill is drawn around all of it.
    box: "relative isolate flex min-w-0 items-baseline gap-2",
    // A 20px slot as tall as a line, the icon centred in it: a zero-width space gives it the text's baseline.
    icon: "pointer-events-none relative w-5 shrink-0",
    // The icon takes the value's color, like any icon beside text.
    iconArt: "absolute inset-0 flex items-center justify-center [&>svg]:size-4",
    content: "min-w-0",
    section: ["min-w-0 pt-6", ...edges, "[&>[data-slot=description-list-item]:nth-child(2)]:pt-1.5"],
    sectionTitle: "pb-1 typography-body-semibold text-neutral-prominent-default",
    more: "min-w-0",
    moreContent: ["min-w-0", ...edges.slice(1)],
    moreToggle: [
      "inline-flex items-center gap-1 rounded-xs typography-body-medium text-neutral-normal-default hover:text-neutral-normal-hover",
      "cursor-pointer",
      focusRing,
    ],
    slot: "min-w-0",
  },
  variants: {
    layout: {
      // Labels in a column as wide as the widest; values take the rest. Sections, More and Slots span both.
      row: {
        root: "grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4",
        item: "col-span-2 grid grid-cols-subgrid items-baseline",
        section: "col-span-2 grid grid-cols-subgrid",
        sectionTitle: "col-span-2",
        more: "col-span-2 grid grid-cols-subgrid",
        moreContent: "col-span-2 grid grid-cols-subgrid",
        slot: "col-span-2",
      },
      stacked: {
        root: "flex flex-col",
        item: "flex flex-col gap-0.5",
        section: "flex flex-col",
        more: "flex flex-col",
        moreContent: "flex flex-col",
      },
    },
    align: {
      start: {},
      // Values to the right edge, like a record's panel.
      end: {},
    },
    dividers: {
      true: { item: "border-b border-neutral-subtle-default py-3" },
    },
    truncate: {
      true: { content: "truncate has-[[data-slot=description-list-action]]:overflow-visible" },
      false: { content: "wrap-anywhere" },
    },
  },
  compoundVariants: [{ layout: "row", align: "end", class: { value: "justify-end text-right", moreToggle: "col-start-2 justify-self-end" } }],
  defaultVariants: { layout: "row", align: "start", dividers: false, truncate: false },
});

type DescriptionListVariants = Omit<VariantProps<typeof descriptionListStyles>, "truncate">;

const DescriptionListContext = createContext<DescriptionListVariants>({});
const ValueContext = createContext<{ truncate: boolean }>({ truncate: false });

export type DescriptionListRootProps = ComponentPropsWithoutRef<"dl"> & DescriptionListVariants;

/** The list. Sets the layout, where values align and the dividers, for every item. */
function Root({ layout, align, dividers, className, ...props }: DescriptionListRootProps) {
  return (
    <DescriptionListContext.Provider value={{ layout, align, dividers }}>
      <dl className={descriptionListStyles({ layout, align, dividers }).root({ className })} {...props} />
    </DescriptionListContext.Provider>
  );
}

/** One pair: a Label, then its Value. */
function Item({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="description-list-item" className={descriptionListStyles(useContext(DescriptionListContext)).item({ className })} {...props} />;
}

/** What the value is, in sentence case: "Transaction ID". */
function Label({ className, ...props }: ComponentPropsWithoutRef<"dt">) {
  return <dt className={descriptionListStyles(useContext(DescriptionListContext)).label({ className })} {...props} />;
}

export type DescriptionListValueProps = ComponentPropsWithoutRef<"dd"> & {
  /** A Phosphor icon by its component, or a 20px picture like an xs Avatar or Entity icon, before the text. */
  icon?: PhosphorIcon | ReactNode;
  /** One line, cut with an ellipsis, instead of wrapping. The full text shows on hover when it's plain text. */
  truncate?: boolean;
};

/** The value: text, a badge, a link, an avatar and a name, or an Action. Wraps unless it truncates. */
function Value({ icon, truncate = false, className, children, ...props }: DescriptionListValueProps) {
  const s = descriptionListStyles({ ...useContext(DescriptionListContext), truncate });
  const art = icon == null ? null : isValidElement(icon) ? icon : typeof icon === "function" || typeof icon === "object" ? <IconOf icon={icon as PhosphorIcon} /> : icon;
  return (
    <dd className={s.value({ className })} {...props}>
      <span className={s.box()}>
        {art ? (
          <span data-slot="description-list-icon" className={s.icon()}>
            {"​"}
            <span className={s.iconArt()}>{art}</span>
          </span>
        ) : null}
        <span className={s.content()} title={truncate && typeof children === "string" ? children : undefined}>
          <ValueContext.Provider value={{ truncate }}>{children}</ValueContext.Provider>
        </span>
      </span>
    </dd>
  );
}

function IconOf({ icon: Shown }: { icon: PhosphorIcon }) {
  return <Shown aria-hidden />;
}

export type DescriptionListSectionProps = ComponentPropsWithoutRef<"div"> & {
  /** What the items under it are about: "Card details". */
  title: ReactNode;
};

/** A group of items under a title, in the same list, so the label column stays one width. */
function Section({ title, className, children, ...props }: DescriptionListSectionProps) {
  const s = descriptionListStyles(useContext(DescriptionListContext));
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} data-slot="description-list-section" className={s.section({ className })} {...props}>
      <div id={id} className={s.sectionTitle()}>
        {title}
      </div>
      {children}
    </div>
  );
}

export type DescriptionListMoreProps = {
  /** The items, or sections, hidden until Show more. */
  children: ReactNode;
  /** The button while they're hidden. "Show more" by default; say how many, like "Show 4 more". */
  showLabel?: string;
  /** The button once they show. "Show less" by default. */
  hideLabel?: string;
  /** Shown from the start. */
  defaultOpen?: boolean;
  className?: string;
};

/** The rest of the list, behind a Show more button at its end. Last in the root. */
function More({ children, showLabel = "Show more", hideLabel = "Show less", defaultOpen = false, className }: DescriptionListMoreProps) {
  const s = descriptionListStyles(useContext(DescriptionListContext));
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div data-slot="description-list-more" className={s.more({ className })}>
      <div id={id} hidden={!open} className={s.moreContent()}>
        {children}
      </div>
      <div className="col-span-2 grid grid-cols-subgrid pt-3">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={s.moreToggle({ className: "w-fit" })}>
          {open ? hideLabel : showLabel}
          <CaretDown aria-hidden className={`size-4 transition-transform duration-100 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
    </div>
  );
}

/** A whole row of anything, like a balance card or a chart, with the list's spacing and dividers. */
function Slot({ className, children, ...props }: ComponentPropsWithoutRef<"div">) {
  const s = descriptionListStyles(useContext(DescriptionListContext));
  return (
    <div data-slot="description-list-item" className={s.item({ className: "block" })} {...props}>
      <dd className={s.slot({ className })}>{children}</dd>
    </div>
  );
}

export type DescriptionListActionProps = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
  children: ReactNode;
  /** Text to copy on click, like the id the value shows. Shows a copy icon, then a check for 1.5s. */
  copy?: string;
  /** For screen readers, after the value: "Copy transaction ID", or what a click does, like "Open card". */
  label?: string;
  /** The icon at the end. A copy icon when it copies; a caret otherwise; null for none. */
  icon?: PhosphorIcon | null;
};

const actionStyles = tv({
  slots: {
    // The fill is drawn 6px around the whole value, its icon too, behind it, so nothing moves; the icon lets
    // clicks through to it, so the icon is part of the button.
    root: [
      "group/action inline-flex max-w-full cursor-pointer items-baseline gap-1.5 text-start align-baseline outline-none",
      "before:absolute before:-inset-x-1.5 before:-inset-y-0.5 before:-z-10 before:rounded-sm before:transition-colors before:duration-100 before:ease-out",
      "hover:before:bg-interactive-neutral-normal-hover active:before:bg-interactive-neutral-prominent-hover",
      "focus-visible:before:outline-2 focus-visible:before:outline-offset-1 focus-visible:before:outline-focus",
    ],
    text: "min-w-0",
    icon: "size-4 shrink-0 self-center text-neutral-subtle-default group-hover/action:text-neutral-normal-default",
  },
  variants: { truncate: { true: { text: "truncate" }, false: { text: "wrap-anywhere" } } },
});

/** The value as one button: a fill on hover, a copy icon or a caret at its end. Copies, or runs onClick. */
function Action({ copy, label, icon, onClick, className, children, type = "button", ...props }: DescriptionListActionProps) {
  const { truncate } = useContext(ValueContext);
  const s = actionStyles({ truncate });
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const click = async (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (copy == null || event.defaultPrevented) return;
    try {
      await navigator.clipboard.writeText(copy);
    } catch {
      // A frame without clipboard access still shows the check: the value is on screen to select.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };
  const Shown = icon === null ? null : copied ? Check : (icon ?? (copy != null ? CopyIcon : CaretRight));
  return (
    <button type={type} data-slot="description-list-action" onClick={(e) => void click(e)} className={s.root({ className })} {...props}>
      <span className={s.text()}>{children}</span>
      {label ?? (copy != null ? "Copy" : null) ? <span className="sr-only">, {label ?? "Copy"}</span> : null}
      {Shown ? <Shown aria-hidden className={s.icon()} /> : null}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

export const DescriptionList = { Root, Item, Label, Value, Section, More, Slot, Action };
