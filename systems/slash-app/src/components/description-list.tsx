"use client";

// Description list: a record's details as label-value pairs, like a transaction's in its panel.
// Side by side, the labels in a column as wide as the widest; or stacked, each label above its value.
// A value holds text, a badge or a link; DescriptionList.Copy after it copies an id or a number.
//
//   <DescriptionList.Root dividers>
//     <DescriptionList.Item>
//       <DescriptionList.Label>Status</DescriptionList.Label>
//       <DescriptionList.Value><Badge color="success">Settled</Badge></DescriptionList.Value>
//     </DescriptionList.Item>
//     <DescriptionList.Item>
//       <DescriptionList.Label>Transaction ID</DescriptionList.Label>
//       <DescriptionList.Value>txn_8KQ2M4<DescriptionList.Copy value="txn_8KQ2M4" /></DescriptionList.Value>
//     </DescriptionList.Item>
//   </DescriptionList.Root>

import { Check, Copy as CopyIcon } from "@phosphor-icons/react";
import { createContext, useContext, useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { IconButton } from "./icon-button";

export const descriptionListStyles = tv({
  slots: {
    root: "w-full min-w-0",
    item: "min-w-0 first:pt-0 last:pb-0",
    // A row's label and value are at least 24px tall, centered in it, so a line of text, a badge and a
    // copy button line up; a value that wraps grows down, and its label stays at the top.
    label: "flex min-h-6 min-w-0 items-center typography-body-regular text-neutral-normal-default",
    value: "flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 typography-body-medium wrap-anywhere text-neutral-prominent-default",
  },
  variants: {
    layout: {
      // Labels in a column as wide as the widest; values take the rest.
      row: { root: "grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4", item: "col-span-2 grid grid-cols-subgrid items-start py-2" },
      stacked: { root: "flex flex-col", item: "flex flex-col gap-0.5 py-2" },
    },
    align: {
      start: {},
      // Values to the right edge, like a record's panel.
      end: {},
    },
    dividers: {
      true: { item: "border-b border-neutral-subtle-default py-3 last:border-b-0" },
    },
  },
  compoundVariants: [{ layout: "row", align: "end", class: { value: "justify-end text-right" } }],
  defaultVariants: { layout: "row", align: "start", dividers: false },
});

type DescriptionListVariants = VariantProps<typeof descriptionListStyles>;

const DescriptionListContext = createContext<DescriptionListVariants>({});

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
  return <div className={descriptionListStyles(useContext(DescriptionListContext)).item({ className })} {...props} />;
}

/** What the value is, in sentence case: "Transaction ID". */
function Label({ className, ...props }: ComponentPropsWithoutRef<"dt">) {
  return <dt className={descriptionListStyles(useContext(DescriptionListContext)).label({ className })} {...props} />;
}

/** The value: text, a badge, a link, an avatar and a name, and a copy button after it. */
function Value({ className, ...props }: ComponentPropsWithoutRef<"dd">) {
  return <dd className={descriptionListStyles(useContext(DescriptionListContext)).value({ className })} {...props} />;
}

export type DescriptionListCopyProps = {
  /** The text it copies, like the id the value shows. */
  value: string;
  /** Its name, for screen readers and its tooltip. "Copy" by default; say what, like "Copy transaction ID". */
  label?: string;
  className?: string;
};

/** A small copy button, after a value's text. It shows a check for a moment once it has copied. */
function Copy({ value, label = "Copy", className }: DescriptionListCopyProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // A frame without clipboard access still shows the check: the value is on screen to select.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };
  // Not the promise itself: Button would spin while it runs.
  return <IconButton icon={copied ? Check : CopyIcon} label={copied ? "Copied" : label} size="sm" onClick={() => void copy()} className={className} />;
}

export const DescriptionList = { Root, Item, Label, Value, Copy };
