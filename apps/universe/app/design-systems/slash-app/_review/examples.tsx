"use client";

// Slash app's examples and playgrounds, on the same canvases as Internal app's. What's on a canvas
// renders in a frame that loads Slash app's published version (see ../../_review/frame), so its
// styles never meet the page's. Each canvas's id is "example-" plus the id its spec tree links to.

import { Playground, control } from "@slash-universe/internal-app";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { treeIcons } from "../../_review/frame/frame-document";
import { SystemFrame } from "../../_review/frame/system-frame";
import { h, icon, itemsJsx, noop, toJsx, wait, type FrameItem, type PropValue, type Tree, type TreeElement } from "../../_review/frame/tree";

const SYSTEM = "slash-app";

type Canvas = {
  id: string;
  title: string;
  description: string;
  items: FrameItem[];
  layout?: "row" | "fill";
  /** For things that open over the canvas, like a select's list or a drawer. */
  minHeight?: number;
  /** A handle to narrow what's on the canvas, to see how it truncates and scrolls, like a table. */
  resizable?: boolean;
  /** Below 1, for a whole screen: drawn at 1/scale the canvas's width, then zoomed out to fit. */
  scale?: number;
  /**
   * The footer's code, instead of the items' JSX: for a canvas with hundreds of rows, whose JSX
   * would be thousands of lines the page draws, open or not.
   */
  code?: string;
};

// ---- Examples ------------------------------------------------------------------------------

const BUTTON: Canvas[] = [
  {
    id: "variants",
    title: "Solid",
    description: "CTA for the one main action, neutral for most, filter in a toolbar, accent for a brand moment, danger to delete or reject.",
    items: [
      { caption: "solid-cta", tree: h("Button", { variant: "solid-cta" }, "Approve") },
      { caption: "solid-neutral", tree: h("Button", { variant: "solid-neutral" }, "Export") },
      { caption: "solid-filter", tree: h("Button", { variant: "solid-filter" }, "Created") },
      { caption: "solid-accent", tree: h("Button", { variant: "solid-accent" }, "Upgrade") },
      { caption: "solid-danger", tree: h("Button", { variant: "solid-danger" }, "Delete card") },
      { caption: "solid-danger-subtle", tree: h("Button", { variant: "solid-danger-subtle" }, "Reject") },
    ],
  },
  {
    id: "ghost-and-link",
    title: "Ghost and link",
    description: "Quiet actions in rows and toolbars; links inside text, with no height of their own.",
    items: [
      { caption: "ghost-neutral", tree: h("Button", { variant: "ghost-neutral" }, "Clear filters") },
      { caption: "ghost-accent", tree: h("Button", { variant: "ghost-accent" }, "See all") },
      { caption: "ghost-danger", tree: h("Button", { variant: "ghost-danger" }, "Remove") },
      { caption: "link-neutral", tree: h("Button", { variant: "link-neutral" }, "Details") },
      { caption: "link-accent", tree: h("Button", { variant: "link-accent" }, "View the policy") },
      { caption: "link-danger", tree: h("Button", { variant: "link-danger" }, "Cancel request") },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Medium, 32px, is the default. Small for rows, large beside a 40px input, extra large for a hero action.",
    items: (["sm", "md", "lg", "xl"] as const).map((size) => ({ caption: size, tree: h("Button", { variant: "solid-cta", size }, h("Button.Icon", { icon: icon("Check") }), "Approve") })),
  },
  {
    id: "states",
    title: "States",
    description: "A filter that's on, loading, disabled, and an action that returns a promise: it spins until it settles.",
    items: [
      { caption: "isSelected", tree: h("Button", { variant: "solid-filter", isSelected: true }, h("Button.Icon", { icon: icon("ListBullets") }), "Type: Card request") },
      { caption: "loading", tree: h("Button", { variant: "solid-neutral", loading: true }, "Saving") },
      { caption: "disabled", tree: h("Button", { variant: "solid-cta", disabled: true }, "Approve") },
      { caption: "onClick promise", tree: h("Button", { variant: "solid-cta", onClick: wait(1500) }, "Click me") },
    ],
  },
];

const ICON_BUTTON: Canvas[] = [
  {
    id: "variants",
    title: "Variants",
    description: "Ghost by default, for actions in rows and toolbars; solid where it needs an edge, like the close button beside a drawer.",
    items: [
      { caption: "ghost-neutral", tree: h("IconButton", { icon: icon("DotsThree"), label: "More actions" }) },
      { caption: "solid-neutral", tree: h("IconButton", { icon: icon("X"), label: "Close", variant: "solid-neutral" }) },
      { caption: "solid-cta", tree: h("IconButton", { icon: icon("Plus"), label: "New request", variant: "solid-cta" }) },
      { caption: "solid-filter", tree: h("IconButton", { icon: icon("Funnel"), label: "Filters", variant: "solid-filter" }) },
      { caption: "ghost-danger", tree: h("IconButton", { icon: icon("Trash"), label: "Delete", variant: "ghost-danger" }) },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Squares of 24, 32 and 40px, with a 14, 16 or 20px icon. Hover one for its tooltip.",
    items: (["sm", "md", "lg"] as const).map((size) => ({ caption: size, tree: h("IconButton", { icon: icon("Gear"), label: "Settings", variant: "solid-neutral", size }) })),
  },
];

const BADGE_COLORS = ["neutral", "accent", "info", "success", "warning", "danger", "muted"] as const;
const BADGE_LABEL: Record<string, string> = { neutral: "Draft", accent: "New", info: "Processing", success: "Approved", warning: "Needs approval", danger: "Declined", muted: "Archived" };

const BADGE: Canvas[] = [
  {
    id: "filled",
    title: "Filled",
    description: "The default: the color's prominent fill. A color is a state.",
    items: BADGE_COLORS.map((color) => ({ caption: color, tree: h("Badge", { color }, BADGE_LABEL[color]) })),
  },
  {
    id: "outlined",
    title: "Outlined",
    description: "A border over the subtle fill. Quieter, like a date beside a status.",
    items: BADGE_COLORS.filter((c) => c !== "muted").map((color) => ({ caption: color, tree: h("Badge", { color, type: "outlined" }, BADGE_LABEL[color]) })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Extra small in dense rows, with 4px corners; small and medium, a chip to act on, with 6px. Rounded makes any size a pill.",
    items: [
      { caption: "xs", tree: h("Badge", { size: "xs", color: "info" }, "Processing") },
      { caption: "sm", tree: h("Badge", { color: "info" }, "Processing") },
      { caption: "md", tree: h("Badge", { size: "md", type: "outlined" }, "Maya Chen") },
      { caption: "xs · rounded", tree: h("Badge", { size: "xs", color: "info", rounded: true }, "Processing") },
      { caption: "sm · rounded", tree: h("Badge", { color: "info", rounded: true }, "Processing") },
      { caption: "md · rounded", tree: h("Badge", { size: "md", type: "outlined", rounded: true }, "Maya Chen") },
    ],
  },
  {
    id: "slots",
    title: "Slots",
    description: "Something before or after the label, and a remove button. Icons and the × take the label's color.",
    items: [
      { caption: "leftSlot", tree: h("Badge", { color: "success", leftSlot: h("Icon.CheckCircle", { weight: "fill" }) }, "Approved") },
      { caption: "rightSlot", tree: h("Badge", { color: "info", rightSlot: h("Icon.ArrowUpRight") }, "Processing") },
      { caption: "removable · color", tree: h("Badge", { color: "warning", type: "outlined", removable: true }, "Over budget") },
      { caption: "removable", tree: h("Badge", { size: "md", type: "outlined", removable: true }, "Ops team") },
      { caption: "disabled", tree: h("Badge", { color: "neutral", disabled: true }, "Draft") },
    ],
  },
];

const CURRENCIES = [
  { value: "usd", label: "USD" },
  { value: "eur", label: "EUR" },
  { value: "gbp", label: "GBP" },
];
const LIMIT_PERIODS = [
  { value: "day", label: "per day" },
  { value: "month", label: "per month" },
  { value: "year", label: "per year" },
];
const picker = (items: { value: string; label: string }[], defaultValue: string, label: string) =>
  h("Select.Root", { items, defaultValue }, h("Select.Trigger", { "aria-label": label }), h("Select.Popup", null, ...items.map((o) => h("Select.Item", { value: o.value }, o.label))));
const grouped = (label: string, children: Tree[], rootProps: Record<string, string> = {}, extra: Tree[] = []) =>
  h("Input.Root", Object.keys(rootProps).length ? rootProps : null, h("Input.Label", null, label), h("InputGroup", null, ...children), ...extra);

const INPUT_GROUP: Canvas[] = [
  {
    id: "pickers",
    title: "Pickers",
    description: "A picker joined to the field it qualifies: a currency before an amount, a period after a limit. The picker keeps its width; the field takes the rest.",
    minHeight: 220,
    items: [
      { caption: "before", width: 260, tree: grouped("Amount", [picker(CURRENCIES, "usd", "Currency"), h("Input.Field", { placeholder: "0.00", inputMode: "decimal" })]) },
      { caption: "after", width: 260, tree: grouped("Spend limit", [h("Input.Field", { defaultValue: "5,000", inputMode: "decimal", prefix: "$" }), picker(LIMIT_PERIODS, "month", "Period")]) },
    ],
  },
  {
    id: "states",
    title: "Sizes and states",
    description: "The fields take the Input.Root's size and state together, like one field.",
    minHeight: 220,
    items: [
      { caption: "md", width: 260, tree: grouped("Amount", [picker(CURRENCIES, "eur", "Currency"), h("Input.Field", { placeholder: "0.00" })], { size: "md" }) },
      {
        caption: "error",
        width: 300,
        tree: grouped("Amount", [picker(CURRENCIES, "usd", "Currency"), h("Input.Field", { defaultValue: "250000" })], { validationState: "error" }, [h("Input.ErrorMessage", null, "Over the account's limit of $100,000.")]),
      },
    ],
  },
];

const KBD: Canvas[] = [
  {
    id: "keys",
    title: "Keys",
    description: "A single key, or modifiers as their symbols before it, in Apple's order. Screen readers hear the names, like Command K.",
    items: [
      { caption: "/", tree: h("Kbd", null, "/") },
      { caption: "meta", tree: h("Kbd", { meta: true }, "K") },
      { caption: "shift meta", tree: h("Kbd", { shift: true, meta: true }, "P") },
      { caption: "ctrl alt", tree: h("Kbd", { ctrl: true, alt: true }, "Delete") },
      { caption: "esc", tree: h("Kbd", null, "Esc") },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "md, 20px, the default; sm, 16px, in a medium or small field or beside a caption.",
    items: (["md", "sm"] as const).map((size) => ({ caption: size, tree: h("Kbd", { meta: true, size: size === "md" ? undefined : size }, "K") })),
  },
];

const COUNTER: Canvas[] = [
  {
    id: "default",
    title: "Colors",
    description: "Neutral for a count to know, accent for things that need the person, a status color for things all in that state. Its width follows the number.",
    items: [
      { caption: "neutral", tree: h("Counter", null, "12") },
      { caption: "accent", tree: h("Counter", { color: "accent" }, "3") },
      { caption: "success", tree: h("Counter", { color: "success" }, "24") },
      { caption: "warning", tree: h("Counter", { color: "warning" }, "5") },
      { caption: "danger", tree: h("Counter", { color: "danger" }, "2") },
      { caption: "info", tree: h("Counter", { color: "info" }, "7") },
      { caption: "wide", tree: h("Counter", { color: "accent" }, "128") },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "md on a tab or an item, sm beside small text, lg beside large text. The width follows the number at every size.",
    items: [
      { caption: "sm", tree: h("Counter", { size: "sm", color: "accent" }, "3") },
      { caption: "md", tree: h("Counter", { color: "accent" }, "3") },
      { caption: "lg", tree: h("Counter", { size: "lg", color: "accent" }, "3") },
      { caption: "sm", tree: h("Counter", { size: "sm" }, "$5,582,494.65") },
      { caption: "md", tree: h("Counter", null, "$5,582,494.65") },
      { caption: "lg", tree: h("Counter", { size: "lg" }, "$5,582,494.65") },
    ],
  },
  {
    id: "in-tabs",
    title: "After a tab's label",
    description: "Where counters live: after a label, through Tabs.Tab's counter and counterColor; neutral by default, accent where something waits on the person. Hover a tab: its counter's border darkens.",
    items: [{ tree: h("Tabs.Root", { defaultValue: "action", divider: true }, h("Tabs.List", null, h("Tabs.Tab", { value: "action", counter: 3, counterColor: "accent" }, "Action required"), h("Tabs.Tab", { value: "done", counter: 48 }, "Completed"))) }],
  },
  {
    id: "disabled",
    title: "Disabled",
    description: "In a disabled tab it fades on its own; the disabled prop does the same beside something else that's off.",
    items: [
      { caption: "in a disabled tab", tree: h("Tabs.Root", { defaultValue: "action", divider: true }, h("Tabs.List", null, h("Tabs.Tab", { value: "action", counter: 3, counterColor: "accent" }, "Action required"), h("Tabs.Tab", { value: "failed", disabled: true, counter: 2, counterColor: "danger" }, "Failed"))) },
      { caption: "neutral", tree: h("Counter", { disabled: true }, "12") },
      { caption: "accent", tree: h("Counter", { color: "accent", disabled: true }, "3") },
      { caption: "info", tree: h("Counter", { color: "info", disabled: true }, "7") },
    ],
  },
];

const field = (label: string, control: Tree, extra: Tree[] = [], rootProps: Record<string, string> = {}) =>
  h("Input.Root", Object.keys(rootProps).length ? rootProps : null, h("Input.Label", null, label), control, ...extra);

const INPUT: Canvas[] = [
  {
    id: "states",
    title: "Validation states",
    description: "Default, error and success, each with its message under the field.",
    items: [
      { caption: "default", width: 240, tree: field("Name on card", h("Input.Field", { placeholder: "Maya Chen" }), [h("Input.Caption", null, "As it appears on the card.")]) },
      {
        caption: "error",
        width: 240,
        tree: field("Limit", h("Input.Field", { defaultValue: "250000", prefix: "$" }), [h("Input.ErrorMessage", null, "Over the account's limit of $100,000.")], { validationState: "error" }),
      },
      {
        caption: "success",
        width: 240,
        tree: field("Routing number", h("Input.Field", { defaultValue: "021000021" }), [h("Input.SuccessMessage", null, "JPMorgan Chase Bank")], { validationState: "success" }),
      },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "lg, 40px, the default, in forms and drawers; md, 32px, in a toolbar; sm, 24px, inline in a row.",
    items: (["lg", "md", "sm"] as const).map((size) => ({
      caption: size,
      width: 220,
      tree: h("Input.Root", { size }, h("Input.Field", { placeholder: "Search", "aria-label": "Search", iconLeft: icon("MagnifyingGlass") })),
    })),
  },
  {
    id: "prefix-suffix",
    title: "Prefix and suffix",
    description: "Text before and after the input, like a currency sign and its code. They keep the field's full padding.",
    items: [
      { caption: "prefix · suffix", width: 240, tree: field("Amount", h("Input.Field", { placeholder: "0.00", inputMode: "decimal", prefix: "$", suffix: "USD" })) },
      { caption: "suffix", width: 240, tree: field("Cashback", h("Input.Field", { defaultValue: "1.5", inputMode: "decimal", suffix: "%" })) },
    ],
  },
  {
    id: "icon",
    title: "Icons",
    description: "An icon at either edge. The padding on that side tightens, so the icon sets the edge.",
    items: [
      { caption: "iconLeft", width: 240, tree: field("Search", h("Input.Field", { placeholder: "Search transactions", iconLeft: icon("MagnifyingGlass") })) },
      { caption: "iconRight", width: 240, tree: field("Routing number", h("Input.Field", { defaultValue: "021000021", disabled: true, iconRight: icon("LockSimple") })) },
    ],
  },
  {
    id: "buttons",
    title: "Buttons",
    description: "A button always goes last, at the right edge, as far in as from the top. For a picker beside the field, like a currency, use Input group.",
    items: [{ caption: "button", width: 260, tree: field("Account number", h("Input.Field", { defaultValue: "8829 1047 3365", readOnly: true, button: h("Input.Button", { icon: icon("Copy"), "aria-label": "Copy" }) })) }],
  },
  {
    id: "ghost",
    title: "Ghost",
    description: "No edge, fill or shadow, so its container is the frame: a filter pill's search popover is one field. Open the pill to see it.",
    minHeight: 200,
    items: [
      { caption: "in a popover", width: 288, tree: h("FilterPill.Search", { label: "Merchant", placeholder: "Search merchants" }) },
      { caption: "ghost", width: 288, tree: h("Input.Field", { variant: "ghost", iconLeft: icon("MagnifyingGlass"), placeholder: "Search", "aria-label": "Search" }) },
    ],
  },
  {
    id: "counter",
    title: "Counter",
    description: "A Counter after the text, like the balance of the account a transfer draws from.",
    items: [{ caption: "counter", width: 320, tree: field("Amount", h("Input.Field", { placeholder: "0.00", inputMode: "decimal", prefix: "$", counter: "$5,582,494.65" })) }],
  },
  {
    id: "clearable",
    title: "Clearable",
    description: "An X that empties the field, shown while it has text. Off by default; turn it on for search and filters.",
    items: [
      { caption: "with text", width: 240, tree: field("Search", h("Input.Field", { defaultValue: "Figma", iconLeft: icon("MagnifyingGlass"), clearable: true })) },
      { caption: "empty", width: 240, tree: field("Search", h("Input.Field", { placeholder: "Search", iconLeft: icon("MagnifyingGlass"), clearable: true })) },
    ],
  },
  {
    id: "shortcut",
    title: "Shortcut",
    description: "The key that focuses the field, at its right end. Text becomes a Kbd sized to the field.",
    items: (["lg", "md", "sm"] as const).map((size) => ({
      caption: size,
      width: 240,
      tree: h("Input.Root", { size }, h("Input.Field", { placeholder: "Search", "aria-label": "Search", iconLeft: icon("MagnifyingGlass"), kbd: "/" })),
    })),
  },
  {
    id: "parts",
    title: "Required, disabled, anything else",
    description: "A required star and a field that can't be changed. Input.Left and Input.Right take what the props don't cover, like a unit picker. For a count with minus and plus, use Stepper.",
    items: [
      { caption: "required", width: 220, tree: h("Input.Root", null, h("Input.Label", { required: true }, "Merchant"), h("Input.Field", { placeholder: "Figma" })) },
      { caption: "disabled", width: 220, tree: field("Account", h("Input.Field", { defaultValue: "Operating · 4821", disabled: true })) },
    ],
  },
];

const CARDS = [
  { value: "ops", label: "Operations card" },
  { value: "travel", label: "Travel card" },
  { value: "ads", label: "Ads card" },
];
const select = (rootProps: Record<string, unknown> = {}, placeholder?: string) =>
  h(
    "Select.Root",
    { items: CARDS, ...rootProps },
    h("Select.Trigger", null, h("Select.Value", placeholder ? { placeholder } : null), h("Select.Icon")),
    h("Select.Popup", null, ...CARDS.map((c) => h("Select.Item", { value: c.value }, c.label))),
  );

const SELECT: Canvas[] = [
  {
    id: "default",
    title: "In a field",
    description: "Inside an Input.Root, the trigger takes the field's label, size and state. Open it: the pick has a gold check.",
    minHeight: 230,
    items: [
      { caption: "picked", width: 240, tree: h("Input.Root", null, h("Input.Label", null, "Charge to"), select({ defaultValue: "ops" })) },
      { caption: "placeholder", width: 240, tree: h("Input.Root", null, h("Input.Label", null, "Charge to"), select({}, "Pick a card")) },
      { caption: "error", width: 240, tree: h("Input.Root", { validationState: "error" }, h("Input.Label", null, "Charge to"), select({}, "Pick a card"), h("Input.ErrorMessage", null, "Pick a card to charge.")) },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "lg, md and sm, like Input's.",
    minHeight: 200,
    items: (["lg", "md", "sm"] as const).map((size) => ({ caption: size, width: 200, tree: select({ size, defaultValue: "travel", "aria-label": "Card" }) })),
  },
];

const tabs = (rootProps: Record<string, unknown> = {}, counts = true, disabled = false, danger = false, opts: { icons?: boolean; counterColor?: string } = {}) => {
  // The waiting counts take counterColor, accent unless told; neutral is the default, so it's left out.
  const waiting = opts.counterColor ?? "accent";
  const count = (n: number, color: string) => (counts ? { counter: n, ...(color === "neutral" ? {} : { counterColor: color }) } : {});
  const ic = (name: string) => (opts.icons ? { icon: icon(name) } : {});
  return h(
    "Tabs.Root",
    { defaultValue: "action", ...rootProps },
    h(
      "Tabs.List",
      rootProps.orientation === "vertical" ? { className: "w-48" } : null,
      h("Tabs.Tab", { value: "action", ...ic("Lightning"), ...count(3, waiting) }, "Action required"),
      h("Tabs.Tab", { value: "pending", ...ic("Clock"), ...count(2, waiting) }, "Pending"),
      h("Tabs.Tab", { value: "completed", ...ic("CheckCircle"), ...count(48, "neutral") }, "Completed"),
      danger ? h("Tabs.Tab", { value: "declined", color: "danger", ...ic("XCircle"), ...count(4, "danger") }, "Declined") : null,
      disabled ? h("Tabs.Tab", { value: "archived", disabled: true, ...ic("Archive") }, "Archived") : null,
    ),
  );
};
const settingsTabs = (rootProps: Record<string, unknown> = {}) =>
  h(
    "Tabs.Root",
    { defaultValue: "general", orientation: "vertical", ...rootProps },
    h(
      "Tabs.List",
      { className: "w-48" },
      h("Tabs.Tab", { value: "general", icon: icon("Gear") }, "General"),
      h("Tabs.Tab", { value: "members", icon: icon("Users"), counter: 12 }, "Members"),
      h("Tabs.Tab", { value: "cards", icon: icon("CreditCard") }, "Cards"),
      h("Tabs.Tab", { value: "billing", icon: icon("Receipt") }, "Billing"),
    ),
    h("Tabs.Panel", { keepMounted: true, value: "general" }, h("div", { className: "typography-body-regular text-neutral-normal-default" }, "Company name, address and time zone.")),
    h("Tabs.Panel", { keepMounted: true, value: "members" }, h("div", { className: "typography-body-regular text-neutral-normal-default" }, "Who can sign in, and what they can do.")),
    h("Tabs.Panel", { keepMounted: true, value: "cards" }, h("div", { className: "typography-body-regular text-neutral-normal-default" }, "Default limits for new cards.")),
    h("Tabs.Panel", { keepMounted: true, value: "billing" }, h("div", { className: "typography-body-regular text-neutral-normal-default" }, "Statements and the plan.")),
  );

const TABS: Canvas[] = [
  { id: "default", title: "Page tabs", description: "The usual tabs: an icon and a label, 48px, 8px apart, over a divider. Hovering fills the label; the underline slides to the current tab.", layout: "fill", items: [{ tree: tabs({ divider: true }, false, false, false, { icons: true }) }] },
  { id: "counts", title: "With counts", description: "A count only where it matters, like items waiting in accounting. Neutral by default; accent for items that need attention is rare.", layout: "fill", items: [{ tree: tabs({ divider: true }, true, false, false, { counterColor: "neutral" }) }] },
  { id: "tones", title: "Danger, and a disabled tab", description: "A danger tab for things that failed, with a danger counter and underline. A disabled tab fades.", layout: "fill", items: [{ tree: tabs({ divider: true }, true, true, true) }] },
  { id: "filled", title: "Without a divider", description: "Filled, like ghost buttons: no line, the current tab takes a fill and prominent text. For tabs inside a popover, a card or a drawer. Page tabs keep the underline.", items: [{ width: 480, tree: tabs({}, false, false, false, { icons: true }) }] },
  { id: "vertical", title: "Vertical", description: "A column beside its panel, like settings' sections: filled tabs like ghost buttons: the fill hugs the icon, label and count, and hovering anywhere on the row fills it. No rail or line.", minHeight: 200, items: [{ width: 480, tree: settingsTabs() }] },
];

const ROWS = [
  ["New card for Maya Chen", "Card request", "Maya Chen", "warning", "Needs approval", "$2,000.00"],
  ["Pay Figma invoice INV-2291", "Payment approval", "Sam Ortiz", "warning", "Needs approval", "$14,250.00"],
  ["ACH authorization for Gusto", "ACH authorization", "Finance", "info", "Processing", "$48,912.33"],
] as const;

const table = (rootProps: Record<string, unknown> = {}, opts: { clickable?: boolean; selected?: number; empty?: boolean } = {}) =>
  h(
    "Table.Root",
    { "aria-label": "Requests", ...rootProps },
    h("Table.Header", null, h("Table.HeaderCell", null, "Request"), h("Table.HeaderCell", null, "Requested by"), h("Table.HeaderCell", null, "Status"), h("Table.HeaderCell", { align: "end" }, "Amount")),
    h(
      "Table.Body",
      opts.empty ? { empty: h("Table.Empty", { icon: icon("Tray"), title: "Nothing needs you", description: "Requests that need your approval show up here." }) } : null,
      ...(opts.empty
        ? []
        : ROWS.map(([title, type, who, color, status, amount], i) =>
            h(
              "Table.Row",
              { id: `request-${i}`, textValue: title, ...(opts.clickable !== false ? { onClick: noop(), current: opts.selected === i || undefined } : {}) },
              h("Table.Cell", rootProps.lines === "single" ? null : { subtitle: type }, title),
              h("Table.Cell", { onClick: noop() }, who),
              h("Table.Cell", null, h("Badge", { color }, status)),
              h("Table.Cell", { align: "end", numeric: true }, amount),
            ),
          )),
    ),
  );

const BILLS = [
  { id: "figma", vendor: "Figma", category: "Software", icon: "Storefront", due: "Dec 18", amount: "$14,250.00", picked: true },
  { id: "gusto", vendor: "Gusto", category: "Payroll", icon: "Users", due: "Dec 20", amount: "$48,912.33", picked: true },
  { id: "aws", vendor: "Amazon Web Services", category: "Cloud hosting", icon: "Cloud", due: "Dec 28", amount: "$6,104.87", picked: false },
] as const;

/** Bills, highest amount first: the order a table sorted by amount, descending, shows. */
const billsByAmount = [BILLS[1], BILLS[0], BILLS[2]];

const billsTable = (opts: { sortable?: boolean; selection?: "hover" | "always"; picked?: boolean; actions?: boolean; clickable?: boolean } = {}) =>
  h(
    "Table.Root",
    {
      "aria-label": "Bills",
      ...(opts.selection ? { selectionMode: "multiple" } : {}),
      ...(opts.selection && opts.picked !== false ? { defaultSelectedKeys: BILLS.filter((b) => b.picked).map((b) => b.id) } : {}),
      ...(opts.selection === "always" ? { selection: "always" } : {}),
      ...(opts.sortable ? { defaultSort: { column: "amount", direction: "descending" } } : {}),
    },
    h(
      "Table.Header",
      null,
      h("Table.HeaderCell", opts.sortable ? { sortKey: "vendor" } : null, "Vendor"),
      h("Table.HeaderCell", opts.sortable ? { sortKey: "due" } : null, "Due"),
      h("Table.HeaderCell", opts.sortable ? { sortKey: "amount", align: "end" } : { align: "end" }, "Amount"),
      opts.actions ? h("Table.HeaderCell", null, h("span", { className: "sr-only" }, "Actions")) : null,
    ),
    h(
      "Table.Body",
      null,
      ...billsByAmount.map((b) =>
        h(
          "Table.Row",
          { id: b.id, textValue: b.vendor, ...(opts.clickable !== false ? { onClick: noop() } : {}) },
          h("Table.Cell", { icon: icon(b.icon), subtitle: b.category }, b.vendor),
          h("Table.Cell", { onClick: noop() }, b.due),
          h("Table.Cell", { align: "end", numeric: true, onClick: noop() }, b.amount),
          opts.actions
            ? h(
                "Table.ActionsCell",
                null,
                h("IconButton", { size: "md", icon: icon("PencilSimple"), label: `Edit ${b.vendor} bill` }),
                h("IconButton", { size: "md", icon: icon("Trash"), label: `Delete ${b.vendor} bill`, variant: "ghost-danger" }),
              )
            : null,
        ),
      ),
    ),
  );

/** Each kind of visual a name cell takes, at the size its table's lines give it. */
const nameCellsTable = (lines: "single" | "double") =>
  h(
    "Table.Root",
    { "aria-label": "Payees and accounts", lines },
    h("Table.Header", null, h("Table.HeaderCell", null, "Name"), h("Table.HeaderCell", null, "Kind"), h("Table.HeaderCell", { align: "end" }, "Balance")),
    h(
      "Table.Body",
      null,
      ...(
        [
          [{ icon: icon("Storefront") }, "Figma", "Vendor", "icon", "$14,250.00"],
          [{ avatar: { name: "Brex", icon: icon("Buildings") } }, "Brex", "Customer", "avatar, icon", "$9,300.00"],
          [{ avatar: { name: "Maya Chen" } }, "Maya Chen", "Cardholder", "avatar, initials", "$2,000.00"],
          [{ entity: { type: "card", variant: "gold" }, last4: "4821" }, "Operations card", "Physical card", "entity", "$8,412.90"],
          [{ entity: { type: "account" } }, "Operating account", "Checking", "entity", "$5,582,494.65"],
          [{ crypto: "usdc" }, "USDC on Base", "Stablecoin", "crypto", "$120,000.00"],
        ] as const
      ).map(([lead, name, sub, kind, amount]) =>
        h(
          "Table.Row",
          { id: name, onClick: noop() },
          h("Table.Cell", { ...lead, ...(lines === "double" ? { subtitle: sub } : {}) }, name),
          h("Table.Cell", { onClick: noop() }, kind),
          h("Table.Cell", { align: "end", numeric: true, onClick: noop() }, amount),
        ),
      ),
    ),
  );

const TRANSACTIONS = [
  { merchant: "Figma", category: "Software", card: "Design team", last4: "4021", account: "Operating", memo: "Annual seats for the design team, renewed", date: "Dec 14", amount: "$14,250.00" },
  { merchant: "Amazon Web Services", category: "Cloud hosting", card: "Engineering", last4: "1187", account: "Operating", memo: "November compute and storage", date: "Dec 12", amount: "$6,104.87" },
  { merchant: "United Airlines", category: "Travel", card: "Maya Chen", last4: "7750", account: "Travel", memo: "SFO to JFK for the customer summit", date: "Dec 9", amount: "$842.10" },
] as const;

/** A table wider than its frame: the merchant and the box pinned on the left, actions on the right. */
const pinnedTable = (opts: { pinEnd?: number } = {}) =>
  h(
    "Table.Root",
    { "aria-label": "Transactions", lines: "single", selectionMode: "multiple" },
    h(
      "Table.Header",
      null,
      h("Table.HeaderCell", { pin: "start" }, "Merchant"),
      h("Table.HeaderCell", null, "Category"),
      h("Table.HeaderCell", null, "Card"),
      h("Table.HeaderCell", null, "Account"),
      h("Table.HeaderCell", null, "Memo"),
      h("Table.HeaderCell", opts.pinEnd === 2 ? { pin: "end" } : null, "Date"),
      h("Table.HeaderCell", { align: "end", ...(opts.pinEnd === 2 ? { pin: "end" } : {}) }, "Amount"),
      h("Table.HeaderCell", { pin: "end" }, h("span", { className: "sr-only" }, "Actions")),
    ),
    h(
      "Table.Body",
      null,
      ...TRANSACTIONS.map((t) =>
        h(
          "Table.Row",
          { id: t.merchant, onClick: noop() },
          h("Table.Cell", null, t.merchant),
          h("Table.Cell", { onClick: noop(), actionLabel: `Filter by ${t.category}` }, t.category),
          h("Table.Cell", { entity: { type: "card" }, last4: t.last4, onClick: noop() }, t.card),
          h("Table.Cell", { onClick: noop() }, t.account),
          h("Table.Cell", { onClick: noop() }, t.memo),
          h("Table.Cell", { onClick: noop() }, t.date),
          h("Table.Cell", { align: "end", numeric: true, onClick: noop() }, t.amount),
          h("Table.ActionsCell", null, h("IconButton", { size: "md", icon: icon("DotsThree"), label: `More for ${t.merchant}` })),
        ),
      ),
    ),
  );

const LONG_MERCHANTS = ["Figma", "Amazon Web Services", "United Airlines", "Notion", "Hilton", "Starbucks", "Waymo", "Gusto", "Linear", "Delta"];
const LONG_CATEGORIES = ["Software", "Cloud hosting", "Travel", "Software", "Lodging", "Meals", "Travel", "Payroll", "Software", "Travel"];
const LONG_CARDS = ["Design team", "Engineering", "Maya Chen", "Operations", "Sales team", "Office", "Maya Chen", "Finance", "Engineering", "Sales team"];

/** 2,000 made-up transactions: the same ten merchants, amounts and dates spread out. */
const LONG_TRANSACTIONS = Array.from({ length: 2000 }, (_, i) => {
  const m = i % 10;
  const cents = ((i * 7919) % 900000) + 1200;
  return {
    id: `tx-${i + 1}`,
    merchant: LONG_MERCHANTS[m],
    category: LONG_CATEGORIES[m],
    card: LONG_CARDS[m],
    last4: String(1000 + ((i * 37) % 9000)),
    date: `Dec ${18 - Math.floor(i / 120)}`,
    amount: `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
  };
});

/** A long list in a fixed height: only the rows in view are drawn, and the header stays on top. */
const virtualTable = () =>
  h(
    "div",
    { style: { display: "flex", flexDirection: "column", height: 480 } },
    h(
      "Table.Root",
      { "aria-label": "Transactions", lines: "single", virtualized: true, selectionMode: "multiple" },
      h(
        "Table.Header",
        null,
        h("Table.HeaderCell", { width: 240, pin: "start" }, "Merchant"),
        h("Table.HeaderCell", { width: 160 }, "Category"),
        h("Table.HeaderCell", { minWidth: 200 }, "Card"),
        h("Table.HeaderCell", { width: 120 }, "Date"),
        h("Table.HeaderCell", { width: 140, align: "end" }, "Amount"),
      ),
      h(
        "Table.Body",
        null,
        ...LONG_TRANSACTIONS.map((t) =>
          h(
            "Table.Row",
            { id: t.id, onClick: noop(), textValue: t.merchant },
            h("Table.Cell", null, t.merchant),
            h("Table.Cell", null, t.category),
            h("Table.Cell", { entity: { type: "card" }, last4: t.last4 }, t.card),
            h("Table.Cell", null, t.date),
            h("Table.Cell", { align: "end", numeric: true }, t.amount),
          ),
        ),
      ),
    ),
  );

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;

/** Transactions by day, newest first: two scheduled days, then a day's divider over each day's rows. */
const GROUPED_TRANSACTIONS = (() => {
  const items: ({ kind: "day"; id: string; label: string } | { kind: "row"; id: string; merchant: string; category: string; amount: string })[] = [];
  const days = [
    { id: "2027-01-01", label: "Scheduled for Jan 1st, 2027" },
    { id: "2026-12-25", label: "Scheduled for Dec 25th, 2026" },
    ...Array.from({ length: 60 }, (_, d) => {
      const date = new Date(Date.UTC(2026, 11, 18 - d));
      const month = date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
      return { id: date.toISOString().slice(0, 10), label: `${month} ${ordinal(date.getUTCDate())}, ${date.getUTCFullYear()}` };
    }),
  ];
  days.forEach((day, d) => {
    items.push({ kind: "day", ...day });
    const count = d < 2 ? 1 : 2 + ((d * 7) % 5);
    for (let i = 0; i < count; i++) {
      const m = (d * 3 + i) % 10;
      const cents = ((d * 131 + i * 7919) % 90000) + 1200;
      items.push({ kind: "row", id: `${day.id}-${i}`, merchant: LONG_MERCHANTS[m], category: LONG_CATEGORIES[m], amount: `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}` });
    }
  });
  return items;
})();

/** Days over their transactions, virtualized: the day in view sticks under the header. */
const groupedTable = () =>
  h(
    "div",
    { style: { display: "flex", flexDirection: "column", height: 480 } },
    h(
      "Table.Root",
      { "aria-label": "Transactions", virtualized: true },
      h(
        "Table.Header",
        null,
        h("Table.HeaderCell", { minWidth: 280 }, "Transaction"),
        h("Table.HeaderCell", { width: 200 }, "Category"),
        h("Table.HeaderCell", { width: 160, align: "end" }, "Amount"),
      ),
      h(
        "Table.Body",
        null,
        ...GROUPED_TRANSACTIONS.map((t) =>
          t.kind === "day"
            ? h("Table.GroupRow", { id: t.id }, t.label)
            : h(
                "Table.Row",
                { id: t.id, onClick: noop(), textValue: t.merchant },
                h("Table.Cell", { icon: icon("Storefront"), subtitle: "Card transaction" }, t.merchant),
                h("Table.Cell", null, t.category),
                h("Table.Cell", { align: "end", numeric: true }, t.amount),
              ),
        ),
      ),
    ),
  );

/** Transactions by status: a header over each group, one folded to start, and a long group to scroll through. */
const STATUS_GROUPS = [
  { id: "needs-receipt", name: "Needs receipt", count: 24 },
  { id: "pending", name: "Pending", count: 6, folded: true },
  { id: "in-review", name: "In review", count: 12 },
  { id: "settled", name: "Settled", count: 180 },
  { id: "declined", name: "Declined", count: 4 },
].map((g, gi) => ({
  ...g,
  rows: Array.from({ length: g.count }, (_, i) => {
    const m = (gi * 3 + i) % 10;
    const cents = ((gi * 131 + i * 7919) % 90000) + 1200;
    return { id: `${g.id}-${i}`, merchant: LONG_MERCHANTS[m], category: LONG_CATEGORIES[m], card: LONG_CARDS[m], last4: String(1000 + ((gi * 7 + i * 37) % 9000)), amount: `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}` };
  }),
}));

/** Groups over their transactions, virtualized: the headers scrolled past pile up under the column header. */
const groupHeadersTable = () =>
  h(
    "div",
    { style: { display: "flex", flexDirection: "column", height: 480 } },
    h(
      "Table.Root",
      { "aria-label": "Transactions", lines: "single", virtualized: true, selectionMode: "multiple" },
      h(
        "Table.Header",
        null,
        h("Table.HeaderCell", { minWidth: 280 }, "To or from"),
        h("Table.HeaderCell", { width: 180 }, "Category"),
        h("Table.HeaderCell", { width: 240 }, "Card"),
        h("Table.HeaderCell", { width: 160, align: "end" }, "Amount"),
      ),
      h(
        "Table.Body",
        null,
        ...STATUS_GROUPS.flatMap((g) => [
          h(
            "Table.GroupHeader",
            { id: g.id, count: g.count, defaultExpanded: !g.folded, actions: h("IconButton", { size: "sm", icon: icon("DotsThree"), label: `${g.name} actions`, onClick: noop() }) },
            g.name,
          ),
          ...g.rows.map((t) =>
            h(
              "Table.Row",
              { id: t.id, onClick: noop(), textValue: t.merchant },
              h("Table.Cell", { icon: icon("Storefront") }, t.merchant),
              h("Table.Cell", null, t.category),
              h("Table.Cell", { entity: { type: "card" }, last4: t.last4 }, t.card),
              h("Table.Cell", { align: "end", numeric: true }, t.amount),
            ),
          ),
        ]),
      ),
    ),
  );

// ---- Spreadsheet ----

const LEDGER_ACCOUNTS = [
  { value: "6000", label: "6000 · Advertising & Marketing" },
  { value: "6100", label: "6100 · Software & Subscriptions" },
  { value: "6300", label: "6300 · Professional Services" },
  { value: "6400", label: "6400 · Travel" },
  { value: "6500", label: "6500 · Meals & Entertainment" },
  { value: "7600", label: "7600 · Media & Creative" },
  { value: "2000", label: "2000 · Accounts Payable" },
  { value: "1002", label: "1002 · External Bank Account" },
];

const LEDGER_VENDORS = ["Amazon", "Anthropic", "Figma", "Hilton", "Netflix", "Starbucks", "United Airlines", "Waymo"].map((v) => ({ value: v.toLowerCase().replace(/ /g, "-"), label: v }));

const LEDGER = [
  { party: "To Amazon", lead: { avatar: { name: "Amazon", icon: icon("Storefront") } }, amount: "-$5,786.94", method: { entity: { type: "card" }, last4: "1234", text: "Business debit" }, account: null, mark: null, vendor: "amazon", memo: "" },
  { party: "To Bessie Cooper", lead: { avatar: { name: "Bessie Cooper" } }, amount: "-$1,690.90", method: { icon: icon("Bank"), text: "ACH" }, account: "6000", mark: null, vendor: "figma", memo: "Launch campaign assets" },
  { party: "From ACME Corp.", lead: { avatar: { name: "ACME Corp.", icon: icon("Buildings") } }, amount: "$10,110.00", method: { icon: icon("Bank"), text: "Inbound ACH credit" }, account: "6300", mark: "ai", vendor: "anthropic", memo: "" },
  { party: "To Netflix", lead: { avatar: { name: "Netflix", icon: icon("Television") } }, amount: "-$124.50", method: { entity: { type: "card", variant: "black" }, last4: "3567", text: "Subscriptions" }, account: null, mark: null, vendor: null, memo: "" },
  { party: "From Etsy Partnership Network", lead: { avatar: { name: "Etsy", icon: icon("Storefront") } }, amount: "$3,274.84", method: { icon: icon("Globe"), text: "International wire" }, account: "6000", mark: "auto", vendor: "amazon", memo: "Q4 affiliate payout" },
  { party: "From Amazon Associates", lead: { avatar: { name: "Amazon", icon: icon("Storefront") } }, amount: "$10,375.48", method: { icon: icon("Lightning"), text: "Instant transfer" }, account: "7600", mark: "ai", vendor: "waymo", memo: "" },
  { party: "To Starbucks", lead: { avatar: { name: "Starbucks", icon: icon("Coffee") } }, amount: "-$131.23", method: { entity: { type: "card", variant: "gold" }, last4: "0000", text: "Office lunches" }, account: "6500", mark: "auto", vendor: "starbucks", memo: "" },
  { party: "To United Airlines", lead: { avatar: { name: "United Airlines", icon: icon("Airplane") } }, amount: "-$842.10", method: { entity: { type: "card" }, last4: "7750", text: "Maya Chen" }, account: null, mark: null, vendor: "united-airlines", memo: "Customer summit" },
] as const;

const LEDGER_MARKS = {
  ai: { icon: icon("Sparkle"), label: "AI-coded. Click to create a mapping.", onClick: noop() },
  auto: { icon: icon("Link"), label: "Auto-mapped. Click to edit the mapping.", onClick: noop() },
  create: { icon: icon("PlusCircle"), label: "Create a new mapping.", onClick: noop() },
};

const methodProps = (method: (typeof LEDGER)[number]["method"]) => Object.fromEntries(Object.entries(method).filter(([k]) => k !== "text")) as Record<string, PropValue>;

/** Accounting's In review view: the party pinned on the left, the review and more actions on the right. */
type SheetVisual = "logo" | "icon" | "avatar icon" | "avatar initials" | "entity" | "crypto" | "none";

/** The name column's visual: 32px, like Accounting's logos and initials, or one kind for every row. */
const partyVisual = (r: (typeof LEDGER)[number], visual: SheetVisual, name: string): Record<string, PropValue> => {
  const glyph = "icon" in r.lead.avatar ? r.lead.avatar.icon : icon("User");
  const lead: Record<string, PropValue> =
    visual === "logo" ? r.lead
    : visual === "icon" ? { icon: glyph }
    : visual === "avatar icon" ? { avatar: { name, icon: glyph } }
    : visual === "avatar initials" ? { avatar: { name } }
    : visual === "entity" ? { entity: { type: "account" } }
    : visual === "crypto" ? { crypto: "usdc" }
    : {};
  return visual === "none" ? lead : { ...lead, visualSize: "lg" };
};

const ledgerSheet = (opts: { marks?: boolean; pinned?: boolean; empty?: boolean; rows?: number; visual?: SheetVisual } = {}) => {
  const { marks = true, pinned = true, empty = false, visual = "logo" } = opts;
  const rows = LEDGER.slice(0, opts.rows ?? LEDGER.length);
  return h(
    "Spreadsheet.Root",
    { "aria-label": "Transactions in review" },
    h(
      "Spreadsheet.Header",
      null,
      h("Spreadsheet.SelectHeaderCell", { "aria-label": "Select all transactions" }),
      h("Spreadsheet.HeaderCell", { width: 280, ...(pinned ? { pin: "start" } : {}) }, "To or from"),
      h("Spreadsheet.HeaderCell", { width: 140, align: "end" }, "Amount"),
      h("Spreadsheet.HeaderCell", { width: 240 }, "Payment method"),
      h("Spreadsheet.HeaderCell", { width: 280 }, "QuickBooks account"),
      h("Spreadsheet.HeaderCell", { width: 200 }, "QuickBooks vendor"),
      h("Spreadsheet.HeaderCell", { width: 240 }, "Memo"),
      h("Spreadsheet.HeaderCell", { width: 96, resizable: false, ...(pinned ? { pin: "end" } : {}) }, h("span", { className: "sr-only" }, "Actions")),
    ),
    h(
      "Spreadsheet.Body",
      null,
      ...(empty
        ? [h("Spreadsheet.Empty", { colSpan: 8, title: "Nothing to review", description: "New transactions show up here to be coded before they sync." })]
        : rows.map((r) =>
            h(
              "Spreadsheet.Row",
              null,
              h("Spreadsheet.SelectCell", { "aria-label": `Select ${r.party}` }),
              (() => {
                // To or From isn't part of the name: it goes before it, in the subtle color.
                const [dir, ...rest] = r.party.split(" ");
                const name = rest.join(" ");
                return h("Spreadsheet.Cell", { ...partyVisual(r, visual, name), before: dir }, name);
              })(),
              h("Spreadsheet.Cell", { align: "end", numeric: true }, r.amount),
              h("Spreadsheet.Cell", methodProps(r.method), r.method.text),
              h("Spreadsheet.ComboboxCell", {
                items: LEDGER_ACCOUNTS,
                defaultValue: r.account,
                placeholder: "Select account",
                searchPlaceholder: "Search accounts",
                empty: "No accounts match",
                ...(marks && r.mark ? { mark: LEDGER_MARKS[r.mark] } : {}),
              }),
              h("Spreadsheet.ComboboxCell", { items: LEDGER_VENDORS, defaultValue: r.vendor, placeholder: "Select vendor", searchPlaceholder: "Search vendors", empty: "No vendors match" }),
              h("Spreadsheet.InputCell", { defaultValue: r.memo, placeholder: "Add a memo" }),
              h(
                "Spreadsheet.ActionsCell",
                null,
                h("IconButton", { size: "md", icon: icon("CheckCircle"), label: `Mark ${r.party} reviewed` }),
                h("IconButton", { size: "md", icon: icon("DotsThree"), label: `More for ${r.party}` }),
              ),
            ),
          )),
    ),
  );
};

/** The three kinds of cell side by side, filled and empty. */
const sheetCells = () =>
  h(
    "Spreadsheet.Root",
    { "aria-label": "Cells" },
    h(
      "Spreadsheet.Header",
      null,
      h("Spreadsheet.HeaderCell", { width: 200 }, "Value"),
      h("Spreadsheet.HeaderCell", { width: 240 }, "Input"),
      h("Spreadsheet.HeaderCell", { width: 280 }, "Combobox"),
    ),
    h(
      "Spreadsheet.Body",
      null,
      h(
        "Spreadsheet.Row",
        null,
        h("Spreadsheet.Cell", null, "Figma"),
        h("Spreadsheet.InputCell", { defaultValue: "Annual seats", placeholder: "Add a memo" }),
        h("Spreadsheet.ComboboxCell", { items: LEDGER_ACCOUNTS, defaultValue: "6100", placeholder: "Select account", searchPlaceholder: "Search accounts" }),
      ),
      h(
        "Spreadsheet.Row",
        null,
        h("Spreadsheet.Cell", null, "Netflix"),
        h("Spreadsheet.InputCell", { placeholder: "Add a memo" }),
        h("Spreadsheet.ComboboxCell", { items: LEDGER_ACCOUNTS, placeholder: "Select account", searchPlaceholder: "Search accounts" }),
      ),
      h(
        "Spreadsheet.Row",
        null,
        h("Spreadsheet.Cell", null, "Starbucks"),
        h("Spreadsheet.InputCell", { defaultValue: "Locked by a rule", readOnly: true }),
        h("Spreadsheet.ComboboxCell", { items: LEDGER_ACCOUNTS, defaultValue: "6500", readOnly: true }),
      ),
    ),
  );

/** One account column, filled three ways. */
const sheetMarks = () =>
  h(
    "Spreadsheet.Root",
    { "aria-label": "Account marks" },
    h("Spreadsheet.Header", null, h("Spreadsheet.HeaderCell", { width: 200 }, "How it was filled"), h("Spreadsheet.HeaderCell", { width: 300 }, "QuickBooks account")),
    h(
      "Spreadsheet.Body",
      null,
      ...(
        [
          ["By hand", "create"],
          ["By AI", "ai"],
          ["By a mapping rule", "auto"],
        ] as const
      ).map(([how, mark]) =>
        h(
          "Spreadsheet.Row",
          null,
          h("Spreadsheet.Cell", null, how),
          h("Spreadsheet.ComboboxCell", { items: LEDGER_ACCOUNTS, defaultValue: "6000", placeholder: "Select account", searchPlaceholder: "Search accounts", mark: LEDGER_MARKS[mark] }),
        ),
      ),
    ),
  );

const SPREADSHEET: Canvas[] = [
  {
    id: "default",
    title: "Transactions in review",
    description: "Accounting's In review view. Click a cell, then use the arrows; Shift and a drag pick a range; copy and paste it. Click an account to pick one, or type in a memo. Drag a header's edge to resize its column.",
    layout: "fill",
    resizable: true,
    items: [{ tree: ledgerSheet() }],
  },
  {
    id: "cells",
    title: "Cells",
    description: "A value, text and a pick, filled, empty and read-only. Typing over an input cell replaces it; Enter or a double click edits it. Enter commits and moves down, Esc cancels.",
    layout: "fill",
    items: [{ tree: sheetCells() }],
  },
  { id: "marks", title: "Marks", description: "How a value was filled, at the cell's end in place of the caret, with a tooltip that says what a click does.", layout: "fill", items: [{ tree: sheetMarks() }] },
  { id: "empty", title: "Empty", description: "Why it's empty, and what shows up here.", layout: "fill", items: [{ tree: ledgerSheet({ empty: true }) }] },
];

const TABLE: Canvas[] = [
  { id: "default", title: "Clickable rows", description: "A double-line table: 56px rows, so a cell can carry a second line. A click on a row opens its record, and the open one stays selected. A click on a value, like who asked, does its own thing and fills only that value.", layout: "fill", items: [{ tree: table({}, { clickable: true, selected: 1 }) }] },
  { id: "single", title: "Single line", description: "40px rows, one line in every cell.", layout: "fill", items: [{ tree: table({ lines: "single" }) }] },
  { id: "bordered", title: "Bordered", description: "Rules between rows and columns, like an accounting table.", layout: "fill", items: [{ tree: table({ bordered: true, lines: "single" }) }] },
  { id: "empty", title: "Empty", description: "Why it's empty, and what shows up here.", layout: "fill", items: [{ tree: table({}, { empty: true }) }] },
  {
    id: "sorting",
    title: "Sortable columns",
    description: "Sorted by amount, highest first. Click a header: ascending, descending, then off. In a prototype, useSort reorders the rows; here they stay put.",
    layout: "fill",
    items: [{ tree: billsTable({ sortable: true }) }],
  },
  {
    id: "selection",
    title: "Row selection",
    description: "Boxes show on a row's hover, in the gutter before the first column, so they take no room. Once a row is picked, every box shows; the header box is mixed while some are picked. Hover a row.",
    layout: "fill",
    items: [{ tree: billsTable({ selection: "hover", picked: false }) }],
  },
  {
    id: "selection-picked",
    title: "Row selection, some picked",
    description: "With a row picked, every box shows, and picked rows are selected.",
    layout: "fill",
    items: [{ tree: billsTable({ selection: "hover" }) }],
  },
  {
    id: "selection-always",
    title: "Row selection, always shown",
    description: "selection=\"always\": a column of boxes, all shown, for tables where picking rows is the main job, like approving bills in bulk.",
    layout: "fill",
    items: [{ tree: billsTable({ selection: "always" }) }],
  },
  {
    id: "pinned",
    title: "Pinned columns",
    description: "Wider than its space, it scrolls sideways. The merchant stays on the left, with its box, and the actions on the right, each with a rule on its inner edge. Scroll it.",
    layout: "fill",
    items: [{ tree: pinnedTable() }],
  },
  {
    id: "pinned-more",
    title: "More pinned columns",
    description: "Pin as many as you need on each side: here the date and amount stay on the right with the actions.",
    layout: "fill",
    items: [{ tree: pinnedTable({ pinEnd: 2 }) }],
  },
  {
    id: "virtualized",
    title: "Long lists",
    description: "virtualized: 2,000 transactions in a fixed height. Only the rows in view are drawn, so it opens, picks and sorts as fast as 25 rows. Give every column a width, since rows come and go as you scroll. Scroll it, and pick a few.",
    layout: "fill",
    items: [{ tree: virtualTable() }],
    code: `<div className="flex h-[480px] flex-col">
  <Table.Root aria-label="Transactions" lines="single" virtualized selectionMode="multiple">
    <Table.Header>
      <Table.HeaderCell width={240} pin="start">Merchant</Table.HeaderCell>
      <Table.HeaderCell width={160}>Category</Table.HeaderCell>
      <Table.HeaderCell minWidth={200}>Card</Table.HeaderCell>
      <Table.HeaderCell width={120}>Date</Table.HeaderCell>
      <Table.HeaderCell width={140} align="end">Amount</Table.HeaderCell>
    </Table.Header>
    <Table.Body items={transactions}>
      {(t) => (
        <Table.Row id={t.id} onClick={() => open(t)} textValue={t.merchant}>
          <Table.Cell>{t.merchant}</Table.Cell>
          <Table.Cell>{t.category}</Table.Cell>
          <Table.Cell entity={{ type: "card" }} last4={t.last4}>{t.card}</Table.Cell>
          <Table.Cell>{t.date}</Table.Cell>
          <Table.Cell align="end" numeric>{t.amount}</Table.Cell>
        </Table.Row>
      )}
    </Table.Body>
  </Table.Root>
</div>`,
  },
  {
    id: "group-rows",
    title: "Date dividers",
    description: "Table.GroupRow over each day's transactions: a neutral badge across every column, never picked or opened. Scroll it: the day in view sticks under the header, over its rows, until the next day slides over it.",
    layout: "fill",
    items: [{ tree: groupedTable() }],
    code: `<div className="flex h-[480px] flex-col">
  <Table.Root aria-label="Transactions" virtualized>
    <Table.Header>
      <Table.HeaderCell minWidth={280}>Transaction</Table.HeaderCell>
      <Table.HeaderCell width={200}>Category</Table.HeaderCell>
      <Table.HeaderCell width={160} align="end">Amount</Table.HeaderCell>
    </Table.Header>
    <Table.Body items={daysAndTransactions}>
      {(item) =>
        item.kind === "day" ? (
          <Table.GroupRow id={item.id}>{item.label}</Table.GroupRow>
        ) : (
          <Table.Row id={item.id} onClick={() => open(item)} textValue={item.merchant}>
            <Table.Cell icon={Storefront} subtitle="Card transaction">{item.merchant}</Table.Cell>
            <Table.Cell>{item.category}</Table.Cell>
            <Table.Cell align="end" numeric>{item.amount}</Table.Cell>
          </Table.Row>
        )
      }
    </Table.Body>
  </Table.Root>
</div>`,
  },
  {
    id: "group-headers",
    title: "Groups",
    description: "Table.GroupHeader over each group's rows: a light band with a caret, the name, a Counter and its actions on hover. Press one to fold its group to the header, and again to open it; Pending starts folded. Scroll it: the headers you pass pile up under the column header.",
    layout: "fill",
    items: [{ tree: groupHeadersTable() }],
    code: `<div className="flex h-[480px] flex-col">
  <Table.Root aria-label="Transactions" lines="single" virtualized selectionMode="multiple">
    <Table.Header>
      <Table.HeaderCell minWidth={280}>To or from</Table.HeaderCell>
      <Table.HeaderCell width={180}>Category</Table.HeaderCell>
      <Table.HeaderCell width={240}>Card</Table.HeaderCell>
      <Table.HeaderCell width={160} align="end">Amount</Table.HeaderCell>
    </Table.Header>
    <Table.Body items={groupsAndTransactions}>
      {(item) =>
        item.kind === "group" ? (
          <Table.GroupHeader
            id={item.id}
            count={item.count}
            defaultExpanded={item.id !== "pending"}
            actions={<IconButton size="sm" icon={DotsThree} label={\`\${item.name} actions\`} />}
          >
            {item.name}
          </Table.GroupHeader>
        ) : (
          <Table.Row id={item.id} onClick={() => open(item)} textValue={item.merchant}>
            <Table.Cell icon={Storefront}>{item.merchant}</Table.Cell>
            <Table.Cell>{item.category}</Table.Cell>
            <Table.Cell entity={{ type: "card" }} last4={item.last4}>{item.card}</Table.Cell>
            <Table.Cell align="end" numeric>{item.amount}</Table.Cell>
          </Table.Row>
        )
      }
    </Table.Body>
  </Table.Root>
</div>`,
  },
  {
    id: "row-actions",
    title: "Row actions",
    description: "Medium icon buttons, 32px, at the row's end, their icons 24px from the edge. The rows open on click; the buttons never do.",
    layout: "fill",
    items: [{ tree: billsTable({ actions: true, clickable: true }) }],
  },
  {
    id: "name-cells",
    title: "Name cells",
    description: "One visual before the name: an icon on its own, an Avatar with an icon or with initials, a card or an account's Entity icon, or a token's mark. 32px beside two lines, the bare icon 20px, 12px from the name.",
    layout: "fill",
    items: [{ tree: nameCellsTable("double") }],
  },
  {
    id: "name-cells-single",
    title: "Name cells, single line",
    description: "The same visuals at 20px beside one line, the bare icon 14px, 8px from the name.",
    layout: "fill",
    items: [{ tree: nameCellsTable("single") }],
  },
  {
    id: "section-header",
    title: "Section header",
    description: "What the table lists, a line under it, and actions at the end, in line with the cells.",
    layout: "fill",
    items: [
      {
        tree: h(
          "div",
          null,
          h("Table.SectionHeader", { title: "Bills", description: "Due this month, from every account." }, h("Button", { variant: "solid-neutral" }, "Export"), h("Button", { variant: "solid-cta" }, h("Button.Icon", { icon: icon("Plus") }), "New bill")),
          billsTable({ sortable: true }),
        ),
      },
    ],
  },
];

const drawer = (placement: string, title: string, opts: { dots?: boolean; dividers?: boolean } = {}) =>
  h(
    "Drawer.Root",
    placement === "right" ? null : { placement },
    h("Drawer.Trigger", null, h("Button", { variant: "solid-neutral" }, "Open the drawer")),
    h(
      "Drawer.Popup",
      null,
      h("Drawer.XClose"),
      h(
        "Drawer.Card",
        opts.dividers === false ? { dividers: false } : null,
        h("Drawer.Header", opts.dots ? { dots: true } : null, h("Drawer.Title", null, title), h("Drawer.Description", null, "Card request · requested by Maya Chen")),
        h(
          "Drawer.Body",
          null,
          h("div", { style: { display: "flex", flexDirection: "column", gap: 16 } },
            h("div", { className: "typography-caption-regular text-neutral-subtle-default" }, "Amount"),
            h("div", { className: "typography-h2-medium text-neutral-prominent-default" }, "$2,000.00"),
            h("Input.Root", null, h("Input.Label", null, "Note to Maya"), h("Input.Field", { placeholder: "Optional" })),
          ),
        ),
        h("Drawer.Footer", null, h("Drawer.Close", null, h("Button", { variant: "solid-danger-subtle" }, "Reject")), h("Button", { variant: "solid-cta", onClick: wait(800) }, h("Button.Icon", { icon: icon("Check") }), "Approve")),
      ),
    ),
  );

const DRAWER: Canvas[] = [
  { id: "right", title: "From the right", description: "The default, for a record's details beside its list. Open it; Esc or the button beside it closes it.", minHeight: 480, items: [{ caption: "right", tree: drawer("right", "New card for Maya Chen") }] },
  { id: "left", title: "From the left", description: "The close button sits on the card's page side.", minHeight: 480, items: [{ caption: "left", tree: drawer("left", "New card for Maya Chen") }] },
  { id: "bottom", title: "From the bottom", description: "A sheet as wide as the window and as tall as its content, the close button in its header.", minHeight: 480, items: [{ caption: "bottom", tree: drawer("bottom", "New card for Maya Chen") }] },
  { id: "dots", title: "Dotted header", description: "For a transaction's or a card's panel; other drawers keep a plain header.", minHeight: 480, items: [{ caption: "dots", tree: drawer("right", "Figma · $14,250.00", { dots: true }) }] },
  { id: "full", title: "Full", description: "A flow over the whole window, 64px down from the top, like sending money. The close button sits in its header.", minHeight: 480, items: [{ caption: "full", tree: drawer("full", "Send money") }] },
];

// A card as the preview column shows it: what the form makes, as it'll look.
const cardPreview = () =>
  h(
    "div",
    { className: "flex flex-1 flex-col items-center justify-center gap-3" },
    h("PaymentCard", { label: "Marketing ads, virtual card", className: "w-full" }),
    h("span", { className: "typography-caption-regular text-neutral-subtle-default" }, "Marketing ads · Maya Chen"),
  );

// The cards to pick from, as List items on the frame: an icon, the card's name over its rates, and
// its cashback as the value. The picked one, All cards here, in List item's selected fill.
const cashbackList = () =>
  h(
    "List.Root",
    null,
    ...CASHBACK_CARDS.map((c) =>
      h(
        "ListItem.Root",
        { onClick: noop(), ...(c.value === "all" ? { isSelected: true } : {}) },
        h("ListItem.Leading", { icon: icon(c.icon) }),
        h("ListItem.Content", null, h("ListItem.Title", null, c.label), h("ListItem.Description", null, c.rate)),
        h("ListItem.Trailing", null, h("ListItem.Value", null, c.amount)),
      ),
    ),
  );

// The playground's extras: a small avatar by the title, and a list on the left that picks a card.
const dialogAvatar = () => h("Avatar", { size: "sm", variant: "borderless", name: "Virtual card", icon: icon("CreditCard") });
// A side column's size prop: md, the default, is left off.
const sideProps = (size?: string) => (size && size !== "md" ? { size } : null);
const dialogLeft = (size?: string) => h("Dialog.Left", sideProps(size), cashbackList());
const dialogRight = (size?: string) => h("Dialog.Right", sideProps(size), cardPreview());

const dialog = (p: { size?: string; height?: string; color?: string; dividers?: boolean; alert?: boolean; body?: boolean; avatar?: boolean; left?: boolean; preview?: boolean; sideSize?: string; trigger?: string; title: string }) =>
  h(
    "Dialog.Root",
    p.alert ? { alert: true } : null,
    h("Dialog.Trigger", null, h("Button", { variant: p.color === "danger" ? "solid-danger" : "solid-neutral" }, p.trigger ?? (p.color === "danger" ? "Delete card" : "Rename card"))),
    h(
      "Dialog.Popup",
      popupProps(p),
      p.left ? dialogLeft(p.sideSize) : null,
      h(
        "Dialog.Header",
        p.avatar ? { avatar: dialogAvatar() } : null,
        h("Dialog.Title", null, p.title),
        h("Dialog.Description", null, p.color === "danger" ? "Maya Chen's card ending 4242 stops working right away. You can't undo this." : "Card ending 4242 · Maya Chen"),
      ),
      p.body
        ? h("Dialog.Body", null, h("Input.Root", null, h("Input.Label", null, "Card name"), h("Input.Field", { defaultValue: "Marketing ads" })))
        : null,
      h(
        "Dialog.Footer",
        null,
        h("Dialog.Close", null, h("Button", { variant: "ghost-neutral" }, "Cancel")),
        p.color === "danger"
          ? h("Button", { variant: "solid-danger", onClick: wait(800) }, "Delete card")
          : h("Button", { variant: "solid-cta", onClick: wait(800) }, "Save"),
      ),
      p.preview ? dialogRight(p.sideSize) : null,
    ),
  );

function popupProps(p: { size?: string; height?: string; color?: string; dividers?: boolean }) {
  const props: Record<string, PropValue> = {};
  if (p.size && p.size !== "md") props.size = p.size;
  if (p.height && p.height !== "auto") props.height = p.height;
  if (p.color === "danger") props.color = "danger";
  if (p.dividers === false) props.dividers = false;
  return Object.keys(props).length ? props : null;
}

// ---- Payment card ----

const PAYMENT_CARD: Canvas[] = [
  {
    id: "materials",
    title: "Materials",
    description: "Slash's virtual card, and the metal physical cards in silver, gold and black.",
    items: (["virtual", "silver", "gold", "black"] as const).map((m) => ({ caption: m, tree: h("PaymentCard", m === "virtual" ? null : { material: m }) })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "208px for a dialog's preview, 280px, the card's own size, and 360px for a column. The height follows the card's shape.",
    items: (["sm", "md", "lg"] as const).map((size) => ({ caption: size, tree: h("PaymentCard", size === "md" ? null : { size }) })),
  },
];

// ---- New virtual card: Slash's own two-column dialog, rebuilt ----

/** The form's sections, a full-width segmented control, over the first section. A canvas can't
 * switch sections, so only the first one shows; the rest stay in the call for reading. */
function formTabs(...panels: Tree[]) {
  const control = h(
    "SegmentedControl.Root",
    { "aria-label": "Section", defaultValue: "details", fullWidth: true },
    h("SegmentedControl.Item", { value: "details", icon: icon("ListStar") }, "Main details"),
    h("SegmentedControl.Item", { value: "limits", icon: icon("ListChecks") }, "Limits"),
    h("SegmentedControl.Item", { value: "accounting", icon: icon("BookOpen") }, "Accounting"),
  );
  const first = panels[0];
  if (!first || typeof first !== "object" || Array.isArray(first)) return control;
  const className = first.p?.className;
  return h("div", { className: "flex flex-col gap-5" }, control, h("div", className ? { className } : null, ...(first.k ?? [])));
}

const VIRTUAL_ACCOUNTS = [
  { value: "primary", label: "Primary account", icon: h("EntityIcon", { type: "account", size: "sm", "aria-hidden": true }), detail: "$5,582,494.65" },
  { value: "slope", label: "Slope virtual account", icon: h("EntityIcon", { type: "account", size: "sm", "aria-hidden": true }), detail: "$248,120.00" },
  { value: "creative", label: "Creative team", icon: h("EntityIcon", { type: "account", size: "sm", "aria-hidden": true }), detail: "$36,904.18" },
];
const CARD_GROUPS = [
  { value: "affiliate", label: "Affiliate platforms", icon: h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true }) },
  { value: "team", label: "Team expenses", icon: h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true }) },
  { value: "design", label: "Design resources", icon: h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true }) },
];
const NEW_CARD_HOLDERS = [
  { value: "maya", label: "Maya Chen", icon: icon("User") },
  { value: "jordan", label: "Jordan Patel", icon: icon("User") },
  { value: "liam", label: "Liam O'Connor", icon: icon("User") },
];

type ExampleOption = { value: string; label: string; icon?: PropValue; detail?: string };
const selectField = (label: string, items: ExampleOption[], rootProps: Record<string, PropValue> = {}, placeholder?: string) =>
  h(
    "Input.Root",
    null,
    h("Input.Label", null, label),
    h(
      "Select.Root",
      { items, ...rootProps },
      h("Select.Trigger", null, h("Select.Value", placeholder ? { placeholder } : null), h("Select.Icon")),
      h("Select.Popup", null, ...items.map((i) => h("Select.Item", { value: i.value }, i.label))),
    ),
  );

const comboField = (label: string, items: ExampleOption[], opts: { required?: boolean; defaultValue?: string; placeholder: string; caption?: string; icon?: string | PropValue }) =>
  h(
    "Input.Root",
    null,
    h("Input.Label", opts.required ? { required: true } : null, label),
    h("Combobox.Root", { items, ...(opts.defaultValue ? { defaultValue: opts.defaultValue } : {}) }, h("Combobox.Field", { placeholder: opts.placeholder, ...(opts.icon ? { iconLeft: typeof opts.icon === "string" ? icon(opts.icon) : opts.icon } : {}) }), h("Combobox.Popup", { empty: "No matches" })),
    opts.caption ? h("Input.Caption", null, opts.caption) : null,
  );

const stepper = (label: string, opts: { required?: boolean; disabled?: boolean }) =>
  h(
    "Input.Root",
    { className: "w-auto shrink-0" },
    h("Input.Label", opts.required ? { required: true } : null, label),
    h("Stepper", { defaultValue: 1, min: 1, max: 50, ...(opts.disabled ? { disabled: true } : {}) }),
  );

const limitRow = (label: string, options: string[]) =>
  h(
    "DescriptionList.Item",
    null,
    h("DescriptionList.Label", null, label),
    h(
      "DescriptionList.Value",
      null,
      h("SegmentedControl.Root", { "aria-label": label, defaultValue: "off", size: "sm" }, ...options.map((o) => h("SegmentedControl.Item", { value: o.toLowerCase() }, o))),
    ),
  );

const summaryRow = (label: string, value: string, valueIcon?: string | PropValue) =>
  h("DescriptionList.Item", null, h("DescriptionList.Label", null, label), h("DescriptionList.Value", valueIcon ? { icon: typeof valueIcon === "string" ? icon(valueIcon) : valueIcon } : null, value));

const newVirtualCard = () =>
  h(
    "Dialog.Root",
    null,
    h("Dialog.Trigger", null, h("Button", { variant: "solid-neutral" }, h("Button.Icon", { icon: icon("Plus") }), "New virtual card")),
    h(
      "Dialog.Popup",
      { height: "lg" },
      h("Dialog.Header", { avatar: h("Avatar", { size: "sm", variant: "borderless", name: "New virtual card", icon: icon("CreditCard") }) }, h("Dialog.Title", null, "New virtual card")),
      h(
        "Dialog.Body",
        null,
        formTabs(
          h(
            "Tabs.Panel",
            { keepMounted: true, value: "details", className: "flex flex-col gap-4" },
            h(
              "div",
              { className: "flex items-start gap-3" },
              h("Input.Root", { className: "min-w-0 flex-1" }, h("Input.Label", { required: true }, "Card name"), h("Input.Field", { placeholder: "Card name" })),
              stepper("No. of cards", { required: true }),
            ),
            selectField("Virtual account", VIRTUAL_ACCOUNTS, { defaultValue: "primary" }),
            comboField("Card group", CARD_GROUPS, { placeholder: "No group", icon: h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true }) }),
            comboField("Cardholder", NEW_CARD_HOLDERS, { required: true, defaultValue: "maya", placeholder: "Pick a person", icon: "User", caption: "The cardholder gets the card's emails and texts." }),
          ),
          h(
            "Tabs.Panel",
            { keepMounted: true, value: "limits" },
            h(
              "DescriptionList.Root",
              { align: "end", dividers: true },
              limitRow("Transaction size limit", ["Off", "On"]),
              limitRow("Utilization limit", ["Off", "On"]),
              limitRow("Merchant categories", ["Off", "Blocked", "Allowed"]),
              limitRow("MCCs", ["Off", "Blocked", "Allowed"]),
              limitRow("Merchants", ["Off", "Blocked", "Allowed"]),
              limitRow("Countries", ["Off", "Blocked", "Allowed"]),
            ),
          ),
          h(
            "Tabs.Panel",
            { keepMounted: true, value: "accounting", className: "flex flex-col gap-4" },
            selectField("QuickBooks account", [{ value: "ads", label: "6100 Advertising" }, { value: "software", label: "6400 Software" }], {}, "Pick an account"),
            selectField("QuickBooks class", [{ value: "marketing", label: "Marketing" }, { value: "ops", label: "Operations" }], {}, "Pick a class"),
            selectField("QuickBooks department", [{ value: "growth", label: "Growth" }, { value: "brand", label: "Brand" }], {}, "Pick a department"),
            selectField("QuickBooks vendor", [{ value: "meta", label: "Meta" }, { value: "google", label: "Google" }], {}, "Pick a vendor"),
          ),
        ),
      ),
      h("Dialog.Footer", null, h("Dialog.Close", null, h("Button", { variant: "ghost-neutral" }, "Cancel")), h("Button", { variant: "solid-cta", onClick: wait(800) }, "Create card")),
      h(
        "Dialog.Right",
        null,
        h(
          "div",
          { className: "flex flex-col items-center pt-5" },
          h("PaymentCard"),
          h("Badge", { type: "outlined", size: "xs", className: "relative", style: { marginTop: -10 } }, "1 new card"),
          h(
            "DescriptionList.Root",
            { dividers: true, className: "w-full", style: { marginTop: 20 } },
            summaryRow("Card type", "Virtual"),
            summaryRow("Card name", "—"),
            summaryRow("No. of cards", "1"),
            summaryRow("Virtual account", "Primary account", h("EntityIcon", { type: "account", size: "sm", "aria-hidden": true })),
            summaryRow("Card group", "No group", h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true })),
            summaryRow("Cardholder", "Maya Chen", "User"),
          ),
        ),
      ),
    ),
  );

const SORT_BY = [
  { value: "newest", label: "Newest" },
  { value: "amount", label: "Amount" },
  { value: "merchant", label: "Merchant" },
];
const SELECT_PREFIX: Canvas = {
  id: "prefix",
  title: "Left icon and prefix",
  description: "An icon at the left edge for what it picks, and text before the value, like Sort by in a toolbar.",
  minHeight: 220,
  items: [
    {
      caption: "prefix",
      width: 220,
      tree: h("Select.Root", { items: SORT_BY, defaultValue: "newest", size: "md" }, h("Select.Trigger", { prefix: "Sort by", "aria-label": "Sort by" }), h("Select.Popup", null, ...SORT_BY.map((o) => h("Select.Item", { value: o.value }, o.label)))),
    },
    {
      caption: "iconLeft · prefix",
      width: 240,
      tree: h(
        "Select.Root",
        { items: SORT_BY, defaultValue: "amount", size: "md" },
        h("Select.Trigger", { iconLeft: icon("SortDescending"), prefix: "Sort by", "aria-label": "Sort by" }),
        h("Select.Popup", null, ...SORT_BY.map((o) => h("Select.Item", { value: o.value }, o.label))),
      ),
    },
  ],
};

const SELECT_ICONS: Canvas = {
  id: "icons",
  title: "Icons and details",
  description: "Options with an icon for what they are and a detail like a balance. The field shows the picked one's.",
  minHeight: 230,
  items: [
    { caption: "picked", width: 360, tree: selectField("Virtual account", VIRTUAL_ACCOUNTS, { defaultValue: "primary" }) },
    { caption: "empty", width: 300, tree: h("Input.Root", null, h("Input.Label", null, "Card group"), h("Select.Root", { items: CARD_GROUPS }, h("Select.Trigger", { iconLeft: h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true }) }, h("Select.Value", { placeholder: "No group" }), h("Select.Icon")), h("Select.Popup", null, ...CARD_GROUPS.map((o) => h("Select.Item", { value: o.value }, o.label))))) },
  ],
};

const COMBOBOX_ICONS: Canvas = {
  id: "icons",
  title: "Icons and details",
  description: "Options with icons, and the field's own icon while nothing is picked. A picked option's detail shows after its label.",
  minHeight: 230,
  items: [
    { caption: "picked", width: 320, tree: comboField("Cardholder", NEW_CARD_HOLDERS, { defaultValue: "maya", placeholder: "Pick a person", icon: "User" }) },
    { caption: "empty", width: 320, tree: comboField("Card group", CARD_GROUPS, { placeholder: "No group", icon: h("EntityIcon", { type: "card-group", size: "sm", "aria-hidden": true }) }) },
    { caption: "detail", width: 420, tree: comboField("Virtual account", VIRTUAL_ACCOUNTS, { defaultValue: "primary", placeholder: "Pick an account" }) },
  ],
};

// ---- Dialog with top-level tabs: the tabs in the header, the panels in the body, one footer ----

const sectionHead = (title: string, description: string) =>
  h("div", { className: "flex flex-col gap-0.5" }, h("span", { className: "typography-body-medium text-neutral-prominent-default" }, title), h("span", { className: "typography-body-regular text-neutral-normal-default" }, description));

const RULE_TABS = [
  { value: "global", label: "Global" },
  { value: "custom", label: "Custom" },
];
const MANY_TABS = ["Details", "Limits", "Spending", "Merchants", "Accounting", "Receipts", "Members", "Activity"].map((label) => ({ value: label.toLowerCase(), label }));

const ruleBody = (scope: string) =>
  h(
    "div",
    { className: "flex flex-col gap-6" },
    h(
      "div",
      { className: "flex flex-col gap-4" },
      sectionHead("Cashback policies", `The first matching policy applies. ${scope}`),
      h(
        "DescriptionList.Root",
        { align: "end", dividers: true },
        summaryRow("Merchant country is not United States", "0.00%"),
        summaryRow("Merchant group is Ignored merchants", "0.00%"),
      ),
    ),
    h("Separator"),
    h(
      "div",
      { className: "flex flex-col gap-4" },
      sectionHead("Default buckets", "For transactions no policy matches."),
      // Switching inside the body: a segmented control, never a second row of underline tabs.
      h(
        "DescriptionList.Root",
        { align: "end" },
        h(
          "DescriptionList.Item",
          null,
          h("DescriptionList.Label", null, "Bucket type"),
          h("DescriptionList.Value", null, h("SegmentedControl.Root", { "aria-label": "Bucket type", defaultValue: "increasing", size: "sm" }, h("SegmentedControl.Item", { value: "increasing" }, "Increasing"), h("SegmentedControl.Item", { value: "decreasing" }, "Decreasing"))),
        ),
        h(
          "DescriptionList.Item",
          null,
          h("DescriptionList.Label", null, "Rate type"),
          h("DescriptionList.Value", null, h("SegmentedControl.Root", { "aria-label": "Rate type", defaultValue: "fixed", size: "sm" }, h("SegmentedControl.Item", { value: "fixed" }, "Fixed"), h("SegmentedControl.Item", { value: "ic" }, "IC-relative"))),
        ),
      ),
      h(
        "RadioGroup.Root",
        { label: "Buckets", defaultValue: "pick" },
        h("RadioGroup.Item", { value: "pick" }, h("RadioGroup.Label", null, "Pick-a-bucket"), h("RadioGroup.Description", null, "The reached bucket's rate applies to all spend.")),
        h("RadioGroup.Item", { value: "fill" }, h("RadioGroup.Label", null, "Fill-a-bucket"), h("RadioGroup.Description", null, "Each bucket's rate applies to spend in its range.")),
      ),
    ),
  );

const tabbedDialog = (p: { size?: string; height?: string; dividers?: boolean; overflow?: boolean; avatar?: boolean; left?: boolean; right?: boolean; sideSize?: string; title?: string; trigger?: string }) => {
  const tabs = p.overflow ? MANY_TABS : RULE_TABS;
  return h(
    "Dialog.Root",
    null,
    h("Dialog.Trigger", null, h("Button", { variant: "solid-neutral" }, p.trigger ?? "Edit limit rule")),
    h(
      "Dialog.Popup",
      popupProps({ size: p.size, height: p.height ?? "md", dividers: p.dividers }),
      h(
        "Dialog.Tabs",
        { defaultValue: tabs[tabs.length > 2 ? 0 : 1].value },
        p.left ? dialogLeft(p.sideSize) : null,
        h(
          "Dialog.Header",
          { tabs: h("Tabs.List", null, ...tabs.map((t) => h("Tabs.Tab", { value: t.value }, t.label))), ...(p.avatar ? { avatar: dialogAvatar() } : {}) },
          h("Dialog.Title", null, p.title ?? "Edit limit rule · Secured card"),
        ),
        h(
          "Dialog.Body",
          null,
          ...tabs.map((t, i) =>
            h(
              "Tabs.Panel",
              { keepMounted: true, value: t.value },
              tabs.length > 2 && i > 0
                ? h("p", { className: "typography-body-regular text-neutral-normal-default" }, `${t.label} for this card.`)
                : ruleBody(t.value === "global" ? "Shared by every card." : "Only for this card."),
            ),
          ),
        ),
        h(
          "Dialog.Footer",
          null,
          h("span", { className: "typography-body-regular text-neutral-subtle-default" }, "No changes"),
          h("Button", { variant: "solid-cta", onClick: wait(800) }, "Save changes"),
        ),
        p.right ? dialogRight(p.sideSize) : null,
      ),
    ),
  );
};

// ---- Dialog with an aside at the start: a list that picks what the card shows ----

const CASHBACK_CARDS = [
  { value: "all", label: "All cards", icon: "Stack", amount: "$10,703.99", rate: "4 cards" },
  { value: "secured", label: "Secured", icon: "ShieldCheck", amount: "$6,418.22", rate: "2.00% – 2.30%" },
  { value: "charge", label: "Charge", icon: "Lightning", amount: "$2,259.03", rate: "1.00% – 2.00%" },
  { value: "debit", label: "Debit", icon: "CreditCard", amount: "$1,284.56", rate: "IC minus 0.2% – IC minus 0.05%" },
  { value: "stablecoin", label: "Stablecoin", icon: "CurrencyCircleDollar", amount: "$742.18", rate: "IC minus 0.2% – IC minus 0.05%" },
];

const cashbackDialog = () =>
  h(
    "Dialog.Root",
    null,
    h("Dialog.Trigger", null, h("Button", { variant: "solid-neutral" }, "Cashback")),
    h(
      "Dialog.Popup",
      { size: "lg", height: "lg" },
      h("Dialog.Header", { avatar: h("Avatar", { size: "sm", variant: "borderless", name: "Cashback", icon: icon("CurrencyCircleDollar") }) }, h("Dialog.Title", null, "Cashback")),
      h(
        "Dialog.Left",
        null,
        cashbackList(),
      ),
      h(
        "Dialog.Body",
        { className: "flex flex-col gap-5" },
        h(
          "div",
          { className: "flex flex-col gap-0.5" },
          h("span", { className: "typography-body-regular text-neutral-subtle-default" }, "Available to redeem"),
          h("span", { className: "typography-title-semibold text-neutral-prominent-default" }, "$10,703.99"),
        ),
        h(
          "DescriptionList.Root",
          { align: "end", dividers: true },
          summaryRow("Cards", "4"),
          summaryRow("Spent this month", "$746,599.04"),
          summaryRow("Pending", "$157.65"),
          summaryRow("Resets", "Nov 1"),
        ),
      ),
      h("Dialog.Footer", null, h("Dialog.Close", null, h("Button", { variant: "ghost-neutral" }, "Close")), h("Button", { variant: "solid-cta", onClick: wait(800) }, "Redeem funds")),
    ),
  );

const DIALOG: Canvas[] = [
  { id: "form", title: "A short form", description: "512px, with a body for the fields. Open it; Esc, Cancel or the close button closes it.", minHeight: 440, items: [{ caption: "md", tree: dialog({ body: true, title: "Rename card" }) }] },
  { id: "preview", title: "Right column", description: "Dialog.Right beside the form previews what it makes. The header moves into the frame, over both columns. A fixed height, never auto, so neither column ends in a gap.", minHeight: 880, items: [{ caption: "md · right · height lg", tree: dialog({ body: true, preview: true, height: "lg", title: "New card" }) }] },
  { id: "new-virtual-card", title: "New virtual card", description: "Slash's own two-column dialog, rebuilt: a borderless avatar by the title, segmented tabs over the form, and the card it makes with a summary beside it. 960px wide and 800px tall, so switching tabs doesn't move it.", minHeight: 640, items: [{ tree: newVirtualCard() }] },
  {
    id: "left",
    title: "Left column",
    description: "Dialog.Left: a list that picks what the card shows, on the frame like the right column, mirrored. List items list the cards, each with its cashback as the value; the body and footer show the one picked, All cards here. A fixed height, so the columns end together.",
    minHeight: 880,
    items: [{ caption: "lg · left · height lg", tree: cashbackDialog() }],
  },
  {
    id: "side-sizes",
    title: "Column widths",
    description: "size on Dialog.Left or Dialog.Right: sm, 280px, for a plain nav list; md, 380px, the default, for a list with values or most previews; lg, 480px, for a wide preview. The card keeps its width; the dialog grows or shrinks with the column.",
    minHeight: 880,
    items: (["sm", "md", "lg"] as const).map((size) => ({
      caption: `left · ${size}`,
      tree: dialog({ body: true, left: true, sideSize: size, title: "Rename card", trigger: `Column ${size}` }),
    })),
  },
  {
    id: "tabs",
    title: "Tabs",
    description: "Top-level tabs in the header, under the title. The current tab's underline sits on the header's rule, so there's one line. The tabs stay put while the body scrolls, and one footer saves every tab. Inside the body, a segmented control switches; never a second row of underline tabs.",
    minHeight: 720,
    items: [{ caption: "md · height md", tree: tabbedDialog({}) }],
  },
  {
    id: "tabs-overflow",
    title: "Tabs that don't fit",
    description: "When the tabs are wider than the dialog, their row scrolls sideways, with faded edges where there's more. No scrollbar over the rule: a wheel or trackpad scrolls the row, and the tab you pick or reach with the arrow keys scrolls into view.",
    minHeight: 720,
    items: [{ caption: "md · 8 tabs", tree: tabbedDialog({ overflow: true, title: "Card settings", trigger: "Card settings" }) }],
  },
  { id: "confirm", title: "Danger", description: "An alert dialog at 352px in a red frame, the question in its title and no body. Only its buttons and Esc close it.", minHeight: 360, items: [{ caption: "alert · danger · sm", tree: dialog({ alert: true, color: "danger", size: "sm", title: "Delete this card?" }) }] },
];

// Each button adds its toast; one provider, so they stack.
const toastTrigger = (label: string, toast: Record<string, PropValue>) => h("Toast.Trigger", { toast }, h("Button", { variant: "solid-neutral" }, label));
const toasts = (...triggers: Tree[]) => h("Toast.Provider", null, h("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 } }, ...triggers));

const TOAST: Canvas[] = [
  {
    id: "types",
    title: "Colors",
    description: "Click a few: they stack, newest in front, and fan out on hover. Each closes after 5 seconds.",
    minHeight: 280,
    items: [
      {
        tree: toasts(
          toastTrigger("neutral", { title: "Link copied" }),
          toastTrigger("success", { color: "success", title: "Card frozen", description: "Maya Chen's card ending 4242" }),
          toastTrigger("info", { color: "info", title: "Syncing with QuickBooks", description: "New bills show up in a few minutes." }),
          toastTrigger("warning", { color: "warning", title: "Request sent", description: "It's over the card's monthly limit. An admin approves it next." }),
          toastTrigger("danger", { color: "danger", title: "Payment declined", description: "Figma invoice INV-2291" }),
        ),
      },
    ],
  },
  {
    id: "action",
    title: "With an action",
    description: "An action, like Undo, before the close button. Clicking it closes the toast.",
    minHeight: 240,
    items: [{ tree: toasts(toastTrigger("Archive bill", { title: "Bill archived", description: "Figma invoice INV-2291", actionProps: { children: "Undo" } })) }],
  },
  {
    id: "loading",
    title: "Loading",
    description: "A spinner while something runs. promise() shows it, then success or an error in danger's look.",
    minHeight: 240,
    items: [{ tree: toasts(toastTrigger("Pay Figma", { loading: true, title: "Paying Figma…", timeout: 3000 })) }],
  },
];

const opened = (tree: TreeElement): TreeElement => ({ ...tree, p: { ...tree.p, defaultOpen: true } });
const tooltip = (trigger: Tree, content: string, contentProps: Record<string, PropValue> | null = null) =>
  h("Tooltip.Root", null, h("Tooltip.Trigger", null, trigger), h("Tooltip.Popup", contentProps, content));

const TINTS = ["neutral", "info", "success", "warning", "danger"] as const;
const hoverCard = (trigger: Tree, content: Tree[], popupProps: Record<string, PropValue> | null = null) =>
  h("HoverCard.Root", null, h("HoverCard.Trigger", null, trigger), h("HoverCard.Popup", popupProps, ...content));
const balanceParts = () => [
  h("div", { className: "flex flex-col gap-0.5" }, h("span", { className: "typography-caption-regular text-neutral-normal-default" }, "Available balance"), h("span", { className: "typography-title-semibold text-neutral-prominent-default" }, "$48,912.33")),
  h("p", { className: "typography-body-regular text-neutral-normal-default" }, "The account's balance less $1,204.10 in card charges that haven't settled yet."),
  h("div", { className: "flex justify-end" }, h("Button", { variant: "ghost-neutral", size: "sm" }, "See pending")),
];

const HOVER_CARD: Canvas[] = [
  {
    id: "default",
    title: "A figure, explained",
    description: "Hover the link, or Tab to it. Under it by default, 10px inside; it stays open while the pointer is on it, so its button can be clicked.",
    minHeight: 260,
    items: [{ tree: hoverCard(h("Button", { variant: "link-neutral" }, "Available balance"), balanceParts()) }],
  },
  {
    id: "colors",
    title: "Colors",
    description: "The frame takes a color to match what it's about, like a declined payment's reason in danger.",
    minHeight: 200,
    items: (["neutral", "warning", "danger"] as const).map((color) => ({
      caption: color,
      tree: hoverCard(
        h("Button", { variant: "link-neutral" }, color === "danger" ? "Declined" : color === "warning" ? "Needs approval" : "Pending"),
        [
          h("span", { className: "typography-body-medium text-neutral-prominent-default" }, color === "danger" ? "Over the card's limit" : color === "warning" ? "Waiting on Maya Chen" : "Settles in 1–2 days"),
          h("p", { className: "typography-body-regular text-neutral-normal-default" }, color === "danger" ? "$2,140.00 at Figma, over the $2,000.00 monthly limit." : color === "warning" ? "Payments over $10,000.00 need a second approver." : "Card charges settle once the merchant confirms them."),
        ],
        color === "neutral" ? null : { color },
      ),
    })),
  },
];

const TOOLTIP: Canvas[] = [
  {
    id: "colors",
    title: "Colors, with an icon",
    description: "Hover each. A white card in a frame tinted by its color, the color's status icon before the words. Neutral by default, with no icon.",
    minHeight: 120,
    items: TINTS.map((color) => ({
      caption: color,
      tree: tooltip(h("Button", { variant: "solid-neutral" }, color[0].toUpperCase() + color.slice(1)), color === "danger" ? "Declined: over the card's limit" : color === "warning" ? "Close to the monthly limit" : color === "success" ? "Paid" : color === "info" ? "Settles in 1–2 days" : "Download as CSV", { color, icon: true }),
    })),
  },
  {
    id: "sides",
    title: "Sides",
    description: "Hover a button, or Tab to it. Above by default; it flips when there's no room.",
    minHeight: 120,
    items: (["top", "right", "bottom", "left"] as const).map((side) => ({
      caption: side,
      tree: tooltip(h("Button", { variant: "solid-neutral" }, "Export"), "Download as CSV", side === "top" ? null : { side }),
    })),
  },
  {
    id: "text",
    title: "What a figure means",
    description: "A sentence about a label, at the start of it. Longer text wraps at 320px.",
    minHeight: 160,
    items: [
      {
        tree: tooltip(
          h("Button", { variant: "link-neutral" }, "Available balance"),
          "What you can spend now: the account's balance less card charges that haven't settled yet.",
          { side: "bottom", align: "start" },
        ),
      },
    ],
  },
  {
    id: "group",
    title: "In a group",
    description: "Icon buttons in a Tooltip.Provider: once one name shows, moving along the row shows the next at once.",
    minHeight: 120,
    items: [
      {
        tree: h(
          "Tooltip.Provider",
          null,
          h(
            "div",
            { style: { display: "flex", gap: 4 } },
            h("IconButton", { icon: icon("DownloadSimple"), label: "Export" }),
            h("IconButton", { icon: icon("FunnelSimple"), label: "Filter" }),
            h("IconButton", { icon: icon("ArrowsClockwise"), label: "Refresh" }),
            h("IconButton", { icon: icon("DotsThree"), label: "More actions" }),
          ),
        ),
      },
    ],
  },
];

const POPOVER_NOTE = "Cards over $1,000 need an admin's approval before they're issued.";
const popover = (trigger: string, popupProps: Record<string, PropValue> = {}, title = "Waiting on Maya Chen", description: string | null = POPOVER_NOTE, close = true) =>
  h(
    "Popover.Root",
    null,
    h("Popover.Trigger", null, h("Button", { variant: "solid-neutral" }, trigger)),
    h(
      "Popover.Popup",
      Object.keys(popupProps).length ? popupProps : null,
      h("Popover.Title", null, title),
      description ? h("Popover.Description", null, description) : null,
      close ? h("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 } }, h("Popover.Close", null, h("Button", null, "Got it"))) : null,
    ),
  );

const POPOVER: Canvas[] = [
  {
    id: "default",
    title: "Title, description and close",
    description: "Open each: it lines up with the trigger's start, center or end, with an arrow pointing back. Escape or a click outside closes it.",
    minHeight: 260,
    items: [
      { caption: "align start · arrow", tree: popover("Why pending?", { align: "start", arrow: true }) },
      { caption: "align center", tree: popover("Why pending?") },
      { caption: "align end · arrow", tree: popover("Why pending?", { align: "end", arrow: true }) },
    ],
  },
  {
    id: "sides",
    title: "Sides",
    description: "Under the trigger by default; over it, before it or after it where there's room. It flips when there isn't.",
    minHeight: 200,
    items: (["bottom", "top", "left", "right"] as const).map((side) => ({
      caption: side,
      tree: popover(side, { side, arrow: true, size: "content" }, "Due Dec 18", null, false),
    })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "320, 384 and 448px wide, or as wide as the content.",
    minHeight: 240,
    items: (["sm", "md", "lg", "content"] as const).map((size) => ({
      caption: size,
      tree: size === "content" ? popover(size, { size }, "Synced 2 minutes ago", null, false) : popover(size, size === "md" ? {} : { size }),
    })),
  },
];

const menuActions = () => [
  h("Menu.Item", { icon: icon("PencilSimple"), shortcut: "E" }, "Rename"),
  h("Menu.Item", { icon: icon("Copy"), shortcut: "D" }, "Duplicate"),
  h(
    "Menu.Submenu",
    null,
    h("Menu.SubmenuTrigger", { icon: icon("FolderSimple") }, "Move to"),
    h("Menu.Popup", null, h("Menu.Item", null, "Operations"), h("Menu.Item", null, "Travel"), h("Menu.Item", null, "Marketing")),
  ),
  h("Menu.Item", { icon: icon("Snowflake"), disabled: true }, "Freeze card"),
  h("Menu.Separator"),
  h("Menu.Item", { icon: icon("Trash"), danger: true }, "Delete card"),
];

const MENU: Canvas[] = [
  {
    id: "actions",
    title: "Actions",
    description: "Icons and shortcuts, a submenu, a disabled item, and a danger one last. Open it and use the arrow keys; Right opens the submenu.",
    minHeight: 300,
    items: [
      { caption: "icon button", tree: h("Menu.Root", null, h("Menu.Trigger", null, h("IconButton", { icon: icon("DotsThree"), label: "More actions", variant: "solid-neutral" })), h("Menu.Popup", null, ...menuActions())) },
      { caption: "button", tree: h("Menu.Root", null, h("Menu.Trigger", null, h("Button", { variant: "solid-neutral" }, "Actions", h("Button.Icon", { icon: icon("CaretDown") }))), h("Menu.Popup", null, ...menuActions())) },
    ],
  },
  {
    id: "choices",
    title: "Checkbox and radio items",
    description: "Columns turn on and off and the menu stays open; a sort picks one and closes it.",
    minHeight: 240,
    items: [
      {
        caption: "checkbox items",
        tree: h(
          "Menu.Root",
          null,
          h("Menu.Trigger", null, h("Button", { variant: "solid-filter" }, h("Button.Icon", { icon: icon("Columns") }), "Columns")),
          h(
            "Menu.Popup",
            null,
            h("Menu.CheckboxItem", { defaultChecked: true, disabled: true }, "Merchant"),
            h("Menu.CheckboxItem", { defaultChecked: true }, "Amount"),
            h("Menu.CheckboxItem", { defaultChecked: true }, "Card"),
            h("Menu.CheckboxItem", null, "Category"),
            h("Menu.CheckboxItem", null, "Receipt"),
          ),
        ),
      },
      {
        caption: "radio items",
        tree: h(
          "Menu.Root",
          null,
          h("Menu.Trigger", null, h("Button", { variant: "solid-filter" }, h("Button.Icon", { icon: icon("SortDescending") }), "Sort")),
          h(
            "Menu.Popup",
            null,
            h(
              "Menu.RadioGroup",
              { defaultValue: "newest" },
              h("Menu.RadioItem", { value: "newest" }, "Newest first"),
              h("Menu.RadioItem", { value: "oldest" }, "Oldest first"),
              h("Menu.RadioItem", { value: "amount" }, "Largest amount"),
            ),
          ),
        ),
      },
    ],
  },
  {
    id: "groups",
    title: "Groups and links",
    description: "Items under a label, a separator between groups, and links that go to another page.",
    minHeight: 300,
    items: [
      {
        tree: h(
          "Menu.Root",
          null,
          h("Menu.Trigger", null, h("Button", { variant: "ghost-neutral" }, "Acme Inc.", h("Button.Icon", { icon: icon("CaretUpDown") }))),
          h(
            "Menu.Popup",
            null,
            h("Menu.Group", null, h("Menu.GroupLabel", null, "Entities"), h("Menu.Item", null, "Acme Inc."), h("Menu.Item", null, "Acme Europe Ltd."), h("Menu.Item", null, "Acme Labs LLC")),
            h("Menu.Separator"),
            h(
              "Menu.Group",
              null,
              h("Menu.GroupLabel", null, "Help"),
              h("Menu.LinkItem", { href: "#docs", icon: icon("BookOpen") }, "Docs"),
              h("Menu.LinkItem", { href: "#status", icon: icon("Pulse") }, "System status"),
            ),
          ),
        ),
      },
    ],
  },
];

const VENDORS = [
  "Adobe", "Airtable", "Amazon Web Services", "Asana", "Atlassian", "Calendly", "Cloudflare", "Datadog", "DocuSign", "Dropbox",
  "Figma", "GitHub", "Google Workspace", "Gusto", "HubSpot", "Linear", "Loom", "Notion", "Slack", "Vercel", "Zoom",
].map((label) => ({ value: label.toLowerCase().replace(/[^a-z]+/g, "-"), label }));
const CARDHOLDERS = ["Maya Chen", "Sam Ortiz", "Priya Patel", "Jordan Lee", "Alex Kim", "Riley Brooks", "Noah Fischer", "Ava Romero"].map((label) => ({
  value: label.toLowerCase().replace(" ", "-"),
  label,
}));
const GL_ACCOUNTS = [
  { label: "Software", items: [{ value: "6100", label: "6100 · Software subscriptions" }, { value: "6110", label: "6110 · Cloud hosting" }, { value: "6120", label: "6120 · Developer tools" }] },
  { label: "Travel", items: [{ value: "6200", label: "6200 · Airfare" }, { value: "6210", label: "6210 · Lodging" }, { value: "6220", label: "6220 · Meals" }] },
  { label: "Office", items: [{ value: "6300", label: "6300 · Supplies" }, { value: "6310", label: "6310 · Rent" }] },
];
const combobox = (rootProps: Record<string, PropValue>, placeholder: string, empty: string, fieldProps: Record<string, PropValue> = {}) =>
  h("Combobox.Root", rootProps, h("Combobox.Field", { placeholder, ...fieldProps }), h("Combobox.Popup", { empty }));

// A bill's line: the vendor picker is part of the row, so it's ghost.
const COMBOBOX_GHOST: Canvas = {
  id: "ghost",
  title: "Ghost",
  description: "No edge, fill or shadow until hovered, typed in or opened: a picker inside a row, like the vendor on a bill's line. It fills its container.",
  minHeight: 380,
  items: [
    {
      caption: "in a row",
      width: 420,
      tree: h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 12 } },
        h("div", { style: { flex: 1, minWidth: 0 } }, combobox({ items: VENDORS, defaultValue: "figma", variant: "ghost", size: "md" }, "Search vendors", "No vendors match", { "aria-label": "Vendor" })),
        h("span", { className: "typography-body-medium text-neutral-prominent-default" }, "$1,200.00"),
      ),
    },
    { caption: "sm", width: 200, tree: combobox({ items: VENDORS, variant: "ghost", size: "sm" }, "Search vendors", "No vendors match", { "aria-label": "Vendor" }) },
    { caption: "lg", width: 240, tree: combobox({ items: VENDORS, defaultValue: "linear", variant: "ghost" }, "Search vendors", "No vendors match", { "aria-label": "Vendor" }) },
  ],
};

const COMBOBOX: Canvas[] = [
  {
    id: "default",
    title: "In a field",
    description: "Inside an Input.Root it takes the field's label and state. Type to filter the vendors; a search with no match shows the empty text.",
    minHeight: 380,
    items: [
      { caption: "picked", width: 260, tree: h("Input.Root", null, h("Input.Label", null, "Vendor"), combobox({ items: VENDORS, defaultValue: "figma" }, "Search vendors", "No vendors match")) },
      { caption: "placeholder", width: 260, tree: h("Input.Root", null, h("Input.Label", null, "Vendor"), combobox({ items: VENDORS }, "Search vendors", "No vendors match")) },
      {
        caption: "error",
        width: 260,
        tree: h("Input.Root", { validationState: "error" }, h("Input.Label", null, "Vendor"), combobox({ items: VENDORS }, "Search vendors", "No vendors match"), h("Input.ErrorMessage", null, "Pick the vendor to pay.")),
      },
      {
        caption: "success",
        width: 260,
        tree: h("Input.Root", { validationState: "success" }, h("Input.Label", null, "Vendor"), combobox({ items: VENDORS, defaultValue: "gusto" }, "Search vendors", "No vendors match"), h("Input.SuccessMessage", null, "Matches the bill's vendor.")),
      },
    ],
  },
  {
    id: "multiple",
    title: "Multiple",
    description: "Each pick is a Badge in the field, and the field grows as they wrap. Remove one with its button, or Backspace in an empty field.",
    minHeight: 360,
    items: [
      {
        caption: "multiple",
        width: 320,
        tree: h("Input.Root", null, h("Input.Label", null, "Cardholders"), combobox({ items: CARDHOLDERS, multiple: true, defaultValue: ["maya-chen", "sam-ortiz", "priya-patel"] }, "Search people", "No people match")),
      },
      { caption: "multiple · empty", width: 320, tree: h("Input.Root", null, h("Input.Label", null, "Cardholders"), combobox({ items: CARDHOLDERS, multiple: true }, "Search people", "No people match")) },
    ],
  },
  {
    id: "groups",
    title: "Groups",
    description: "Options under headings, with a line between groups. A group with no matches drops out as you type.",
    minHeight: 380,
    items: [{ caption: "groups", width: 300, tree: h("Input.Root", null, h("Input.Label", null, "GL account"), combobox({ items: GL_ACCOUNTS }, "Search accounts", "No accounts match")) }],
  },
  {
    id: "sizes",
    title: "Sizes and disabled",
    description: "lg, md and sm, like Input's; and one that can't be changed.",
    minHeight: 320,
    items: [
      ...(["lg", "md", "sm"] as const).map((size) => ({
        caption: size,
        width: 220,
        tree: combobox({ items: VENDORS, size, defaultValue: "linear" }, "Search vendors", "No vendors match", { "aria-label": "Vendor" }),
      })),
      { caption: "disabled", width: 220, tree: combobox({ items: VENDORS, defaultValue: "linear", disabled: true }, "Search vendors", "No vendors match", { "aria-label": "Vendor" }) },
    ],
  },
];

const checkbox = (label: string, rootProps: Record<string, PropValue> = {}, controlProps: Record<string, PropValue> = {}, description?: string) =>
  h(
    "Checkbox.Root",
    Object.keys(rootProps).length ? rootProps : null,
    h("Checkbox.Control", Object.keys(controlProps).length ? controlProps : null),
    h("Checkbox.Label", null, label),
    description ? h("Checkbox.Description", null, description) : null,
  );

const PICK_ROWS = [
  ["Figma invoice INV-2291", "$14,250.00", true],
  ["Gusto payroll, December", "$48,912.33", true],
  ["AWS, November usage", "$6,104.87", false],
] as const;

const CHECKBOX: Canvas[] = [
  {
    id: "label-position",
    title: "Label at the start",
    description: "labelPosition start puts the text first and the box at the row's end, for a setting in a list or a toolbar. Each part has its own place, so the order they're written in doesn't matter.",
    layout: "fill",
    items: [{ tree: h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 16, maxWidth: 400, margin: "0 auto", padding: 16 } },
          checkbox("Email me when a request needs approval", { labelPosition: "start" }, { defaultChecked: true }),
          checkbox("Weekly summary", { labelPosition: "start" }, {}, "Every Monday, what was spent and what's waiting."),
        ) }],
  },
  {
    id: "states",
    title: "States",
    description: "Off, on and mixed, each also disabled. Mixed is for a box that stands for several, when some are on.",
    items: [
      { caption: "unchecked", tree: h("Checkbox.Control", { "aria-label": "Unchecked" }) },
      { caption: "checked", tree: h("Checkbox.Control", { "aria-label": "Checked", defaultChecked: true }) },
      { caption: "indeterminate", tree: h("Checkbox.Control", { "aria-label": "Mixed", indeterminate: true }) },
      { caption: "disabled", tree: h("Checkbox.Control", { "aria-label": "Disabled", disabled: true }) },
      { caption: "disabled · checked", tree: h("Checkbox.Control", { "aria-label": "Disabled and checked", disabled: true, defaultChecked: true }) },
      { caption: "disabled · indeterminate", tree: h("Checkbox.Control", { "aria-label": "Disabled and mixed", disabled: true, indeterminate: true }) },
    ],
  },
  {
    id: "labels",
    title: "With a label",
    description: "Clicking anywhere on the row toggles the box, and hovering it hovers the box. Tab to a box and press Space.",
    items: [
      { caption: "Label", tree: checkbox("Email me when a request needs approval", {}, { defaultChecked: true }) },
      { caption: "Description", tree: checkbox("Require a receipt", {}, {}, "Over $75, cardholders upload one within 7 days.") },
      { caption: "disabled", tree: checkbox("Freeze the card", { disabled: true }, {}, "Only an admin can freeze this card.") },
    ],
  },
  {
    id: "in-a-table",
    title: "In a table",
    description: "A table picks its rows itself, with selectionMode: a box per row, named after it, and a header box that's mixed while some rows are picked.",
    layout: "fill",
    items: [
      {
        tree: h(
          "Table.Root",
          { "aria-label": "Bills to pay", lines: "single", selectionMode: "multiple", selection: "always", defaultSelectedKeys: PICK_ROWS.filter(([, , picked]) => picked).map(([bill]) => bill) },
          h("Table.Header", null, h("Table.HeaderCell", null, "Bill"), h("Table.HeaderCell", { align: "end" }, "Amount")),
          h(
            "Table.Body",
            null,
            ...PICK_ROWS.map(([bill, amount]) =>
              h(
                "Table.Row",
                { id: bill },
                h("Table.Cell", null, bill),
                h("Table.Cell", { align: "end", numeric: true }, amount),
              ),
            ),
          ),
        ),
      },
    ],
  },
];

const switchRow = (label: string, rootProps: Record<string, PropValue> = {}, controlProps: Record<string, PropValue> = {}, description?: string) =>
  h(
    "Switch.Root",
    Object.keys(rootProps).length ? rootProps : null,
    h("Switch.Control", Object.keys(controlProps).length ? controlProps : null),
    h("Switch.Label", null, label),
    description ? h("Switch.Description", null, description) : null,
  );

const AUTO_PAY = [
  ["Figma", "$14,250.00", true],
  ["Gusto", "$48,912.33", true],
  ["AWS", "$6,104.87", false],
] as const;

const SWITCH: Canvas[] = [
  {
    id: "label-position",
    title: "Label at the start",
    description: "labelPosition start puts the text first and the switch at the row's end, for a setting in a list or a toolbar. Each part has its own place, so the order they're written in doesn't matter.",
    layout: "fill",
    items: [{ tree: h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 16, maxWidth: 400, margin: "0 auto", padding: 16 } },
          switchRow("Lock cards abroad", { labelPosition: "start" }, { defaultChecked: true }, "Card payments outside the US are declined until you turn this off."),
          h(
            "Switch.Root",
            { size: "sm", labelPosition: "start" },
            h("Switch.Label", null, "Subsidiary dependent"),
            h("Switch.Control", null),
          ),
        ) }],
  },
  {
    id: "states",
    title: "States",
    description: "Off and on, each also disabled. Medium, 28 by 16, is the default.",
    items: [
      { caption: "off", tree: h("Switch.Control", { "aria-label": "Off" }) },
      { caption: "on", tree: h("Switch.Control", { "aria-label": "On", defaultChecked: true }) },
      { caption: "disabled", tree: h("Switch.Control", { "aria-label": "Disabled", disabled: true }) },
      { caption: "disabled · on", tree: h("Switch.Control", { "aria-label": "Disabled and on", disabled: true, defaultChecked: true }) },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Medium beside body text; small, 22 by 14, in dense rows and tables.",
    items: (["md", "sm"] as const).map((size) => ({ caption: size, tree: switchRow("Lock cards abroad", { size }, { defaultChecked: true }) })),
  },
  {
    id: "labels",
    title: "With a label",
    description: "Clicking anywhere on the row flips the switch, and hovering it hovers the switch. Tab to a switch and press Space.",
    items: [
      { caption: "Label", tree: switchRow("Lock cards abroad", {}, { defaultChecked: true }) },
      { caption: "Description", tree: switchRow("Require a memo", {}, {}, "Cardholders add a note to every purchase over $500.") },
      { caption: "disabled", tree: switchRow("Allow ATM withdrawals", { disabled: true }, {}, "Your plan doesn't include cash access.") },
    ],
  },
  {
    id: "in-a-table",
    title: "In a table",
    description: "Small switches alone, each named with an aria-label. A flip saves at once.",
    layout: "fill",
    items: [
      {
        tree: h(
          "Table.Root",
          { "aria-label": "Auto-pay by vendor", lines: "single" },
          h("Table.Header", null, h("Table.HeaderCell", null, "Vendor"), h("Table.HeaderCell", { align: "end" }, "Last bill"), h("Table.HeaderCell", { align: "end" }, "Auto-pay")),
          h(
            "Table.Body",
            null,
            ...AUTO_PAY.map(([vendor, amount, on]) =>
              h(
                "Table.Row",
                { id: vendor },
                h("Table.Cell", null, vendor),
                h("Table.Cell", { align: "end", numeric: true }, amount),
                h("Table.Cell", { align: "end" }, h("Switch.Control", { "aria-label": `Auto-pay ${vendor}`, size: "sm", defaultChecked: on || undefined })),
              ),
            ),
          ),
        ),
      },
    ],
  },
];

const PAY_WITH = [
  ["ach", "ACH", "1 to 3 business days, no fee."],
  ["wire", "Wire", "Same day if sent before 5pm ET, $15."],
  ["check", "Check", "Mailed in 5 to 7 business days."],
] as const;

const radioGroup = (rootProps: Record<string, PropValue> = {}, descriptions = false, disabledItem?: string, labelPosition?: string) =>
  h(
    "RadioGroup.Root",
    { label: "Pay with", defaultValue: "ach", ...rootProps },
    ...PAY_WITH.map(([value, label, description]) =>
      h("RadioGroup.Item", { value, disabled: disabledItem === value || undefined, labelPosition }, h("RadioGroup.Label", null, label), descriptions ? h("RadioGroup.Description", null, description) : null),
    ),
  );

const RADIO_GROUP: Canvas[] = [
  {
    id: "label-position",
    title: "Label at the start",
    description: "labelPosition start puts the text first and the radio at the row's end, for a setting in a list or a toolbar. Each part has its own place, so the order they're written in doesn't matter.",
    layout: "fill",
    items: [{ tree: h("div", { style: { maxWidth: 400, margin: "0 auto", padding: 16 } }, radioGroup({}, true, undefined, "start")) }],
  },
  {
    id: "default",
    title: "A group",
    description: "The group's label names it. Click a row to pick it; Tab reaches the picked one, and the arrow keys move and pick.",
    items: [{ tree: radioGroup() }],
  },
  {
    id: "states",
    title: "States",
    description: "Off and picked, each also disabled. Each radio here is a group of its own, named with an aria-label.",
    items: [
      { caption: "unchecked", tree: h("RadioGroup.Root", { "aria-label": "Unchecked" }, h("RadioGroup.Item", { value: "a", "aria-label": "Option" })) },
      { caption: "checked", tree: h("RadioGroup.Root", { "aria-label": "Checked", defaultValue: "a" }, h("RadioGroup.Item", { value: "a", "aria-label": "Option" })) },
      { caption: "disabled", tree: h("RadioGroup.Root", { "aria-label": "Disabled", disabled: true }, h("RadioGroup.Item", { value: "a", "aria-label": "Option" })) },
      { caption: "disabled · checked", tree: h("RadioGroup.Root", { "aria-label": "Disabled and checked", defaultValue: "a", disabled: true }, h("RadioGroup.Item", { value: "a", "aria-label": "Option" })) },
    ],
  },
  {
    id: "descriptions",
    title: "With descriptions",
    description: "A line under each option says what picking it means.",
    items: [{ tree: radioGroup({}, true) }],
  },
  {
    id: "disabled",
    title: "Disabled",
    description: "One option that can't be picked, and a whole group that can't be changed.",
    items: [
      { caption: "an item", tree: radioGroup({}, true, "check") },
      { caption: "the group", tree: radioGroup({ disabled: true }, true) },
    ],
  },
];

const MEMO = "Team offsite in Lisbon, flights and two nights at the hotel for the design team.";

const TEXTAREA: Canvas[] = [
  {
    id: "states",
    title: "Validation states",
    description: "In an Input.Root, like Input.Field: the label, the state and the message come from the root.",
    items: [
      { caption: "default", width: 280, tree: field("Note to Maya", h("Textarea", { placeholder: "Optional" }), [h("Input.Caption", null, "Maya sees this with the decision.")]) },
      { caption: "error", width: 280, tree: field("Reason to reject", h("Textarea", { placeholder: "Why it can't be approved" }), [h("Input.ErrorMessage", null, "Add a reason so Maya knows what to change.")], { validationState: "error" }) },
      { caption: "success", width: 280, tree: field("Memo", h("Textarea", { defaultValue: MEMO }), [h("Input.SuccessMessage", null, "Saved to the transaction.")], { validationState: "success" }) },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "lg in forms and panels, md in dense panels, sm inline in a row. Each starts at two rows here.",
    items: (["lg", "md", "sm"] as const).map((size) => ({
      caption: size,
      width: 240,
      tree: h("Input.Root", { size }, h("Textarea", { placeholder: "Add a memo", "aria-label": "Memo", rows: 2 })),
    })),
  },
  {
    id: "count",
    title: "Count, read only, disabled",
    description: "A maxLength shows the count in the corner, and typing stops at the limit. Read only and disabled can't be changed.",
    items: [
      { caption: "maxLength", width: 280, tree: field("Memo", h("Textarea", { defaultValue: MEMO, maxLength: 120 })) },
      { caption: "readOnly", width: 280, tree: field("Memo", h("Textarea", { defaultValue: MEMO, readOnly: true })) },
      { caption: "disabled", width: 280, tree: field("Memo", h("Textarea", { defaultValue: MEMO, disabled: true })) },
    ],
  },
  {
    id: "grows",
    title: "Grows with the text",
    description: "One row to start, up to four, then it scrolls. Type a few lines, pressing Enter between them.",
    items: [{ width: 320, tree: field("Note to Maya", h("Textarea", { placeholder: "Write a few lines", rows: 1, maxRows: 4 })) }],
  },
];

const PERIODS = [
  ["week", "Week"],
  ["month", "Month"],
  ["quarter", "Quarter"],
  ["year", "Year"],
] as const;

const periods = (rootProps: Record<string, PropValue> = {}, disabledItem?: string) =>
  h(
    "SegmentedControl.Root",
    { "aria-label": "Period", defaultValue: "month", ...rootProps },
    ...PERIODS.map(([value, label]) => h("SegmentedControl.Item", { value, disabled: disabledItem === value || undefined }, label)),
  );

const VIEWS = [
  ["list", "List", "ListBullets"],
  ["board", "Board", "Kanban"],
  ["calendar", "Calendar", "CalendarBlank"],
] as const;

const views = (iconOnly: boolean, rootProps: Record<string, PropValue> = {}) =>
  h(
    "SegmentedControl.Root",
    { "aria-label": "View", defaultValue: "list", ...rootProps },
    ...VIEWS.map(([value, label, name]) => (iconOnly ? h("SegmentedControl.Item", { value, icon: icon(name), label }) : h("SegmentedControl.Item", { value, icon: icon(name) }, label))),
  );

const SEGMENTED_CONTROL: Canvas[] = [
  {
    id: "default",
    title: "Pick one",
    description: "Medium, the default, in a page's toolbar. One option is always on: clicking it again keeps it on. Tab in, then use the arrow keys and Space.",
    items: [{ tree: periods() }],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Small inside a card or a panel's header, medium in a toolbar, large beside 40px inputs.",
    items: (["sm", "md", "lg"] as const).map((size) => ({ caption: size, tree: periods({ size }) })),
  },
  {
    id: "icons",
    title: "Icons",
    description: "An icon before the text, or an icon alone, named by its label. Hover an icon alone for its tooltip.",
    items: [
      { caption: "icon", tree: views(false) },
      { caption: "icon only", tree: views(true) },
      { caption: "icon only · sm", tree: views(true, { size: "sm" }) },
    ],
  },
  {
    id: "full-width",
    title: "Full width",
    description: "Fills its container, the options sharing it evenly, like at the top of a panel.",
    items: [{ width: 360, tree: periods({ fullWidth: true }) }],
  },
  {
    id: "disabled",
    title: "Disabled",
    description: "One option that can't be picked, and a whole group that can't be changed.",
    items: [
      { caption: "an item", tree: periods({}, "year") },
      { caption: "the group", tree: periods({ disabled: true }) },
    ],
  },
];

const ALERT_TEXT: Record<string, [string, string]> = {
  neutral: ["Statements are ready", "November's statement for the operating account is ready to download."],
  info: ["Transfers take a day", "ACH transfers sent after 4pm ET arrive the next business day."],
  success: ["Bank connected", "Chase · 4821 is connected; balances update every hour."],
  warning: ["Receipts are missing", "3 transactions over $75 need a receipt by Friday."],
  danger: ["The card was declined", "Figma charged $14,250.00, over the card's limit of $10,000.00."],
};

const ALERT_ACTION: Record<string, string> = {
  neutral: "Download",
  info: "See cut-off times",
  success: "View balances",
  warning: "Upload receipts",
  danger: "Raise the limit",
};

const alert = (tone: string, opts: { description?: boolean; icon?: boolean; actions?: boolean; dismiss?: boolean; layout?: string } = {}) =>
  h(
    "Alert.Root",
    { color: tone === "neutral" ? undefined : tone, layout: opts.layout },
    opts.icon === false ? null : h("Alert.Icon"),
    h("Alert.Title", null, ALERT_TEXT[tone][0]),
    opts.description === false ? null : h("Alert.Description", null, ALERT_TEXT[tone][1]),
    opts.actions ? h("Alert.Actions", null, h("Alert.Action", null, ALERT_ACTION[tone]), h("Alert.Action", null, "Learn more")) : null,
    opts.dismiss ? h("Alert.Dismiss") : null,
  );

const ALERT: Canvas[] = [
  {
    id: "tones",
    title: "Colors",
    description: "Neutral for a note; info, success, warning and danger for a state. The icon follows the color.",
    items: ["neutral", "info", "success", "warning", "danger"].map((tone) => ({ caption: tone, width: 460, tree: alert(tone) })),
  },
  {
    id: "parts",
    title: "Title alone",
    description: "A title is enough when there's nothing more to say. There's always a title: a description never goes without one.",
    items: [
      { caption: "Icon · Title", width: 460, tree: alert("success", { description: false }) },
      { caption: "Title", width: 460, tree: alert("neutral", { description: false, icon: false }) },
      { caption: "Icon · Title · Dismiss", width: 460, tree: alert("info", { description: false, dismiss: true }) },
    ],
  },
  {
    id: "actions",
    title: "Actions and dismiss",
    description: "Medium buttons in the alert's color: under the title and description, lined up with the text, or at the end of a row. The X, in the color too, keeps its own spot on the title's line. Tab reaches the buttons.",
    items: [
      { caption: "column · Actions · Dismiss", width: 420, tree: alert("danger", { actions: true, dismiss: true }) },
      { caption: "row", width: 640, tree: alert("warning", { actions: true, layout: "row" }) },
      { caption: "row · Dismiss", width: 640, tree: alert("warning", { actions: true, dismiss: true, layout: "row" }) },
    ],
  },
  {
    id: "action-tones",
    title: "Actions in each color",
    description: "The buttons and the X take the alert's color.",
    items: ["neutral", "info", "success", "warning", "danger"].map((tone) => ({ caption: tone, width: 420, tree: alert(tone, { actions: true, dismiss: true }) })),
  },
];

const emptyState = (opts: { variant?: string; description?: boolean; actions?: boolean } = {}) =>
  h(
    "EmptyState.Root",
    { variant: opts.variant },
    h("EmptyState.Icon", { icon: icon("Receipt") }),
    h("EmptyState.Title", null, "No bills yet"),
    opts.description === false ? null : h("EmptyState.Description", null, "Forward invoices to bills@slash.com, or upload them, and they show up here to pay."),
    opts.actions === false
      ? null
      : h("EmptyState.Actions", null, h("Button", { variant: "solid-neutral" }, "Import from QuickBooks"), h("Button", { variant: "solid-cta" }, h("Button.Icon", { icon: icon("UploadSimple") }), "Upload a bill")),
  );

const EMPTY_STATE: Canvas[] = [
  {
    id: "default",
    title: "In a panel or a page",
    description: "The icon on a fading grid of dots, what's empty, how it fills up, and the action that fills it. Tab to the buttons.",
    layout: "fill",
    items: [{ tree: emptyState() }],
  },
  {
    id: "in-a-table",
    title: "In a table",
    description: "A row across every column, at least 280px tall under the header. Here with a title alone.",
    layout: "fill",
    items: [
      {
        tree: h(
          "Table.Root",
          { "aria-label": "Bills" },
          h("Table.Header", null, h("Table.HeaderCell", null, "Vendor"), h("Table.HeaderCell", null, "Due"), h("Table.HeaderCell", null, "Status"), h("Table.HeaderCell", { align: "end" }, "Amount")),
          h("Table.Body", {
            empty: h("EmptyState.Root", { variant: "table" }, h("EmptyState.Icon", { icon: icon("MagnifyingGlass") }), h("EmptyState.Title", null, "No bills match these filters")),
          }),
        ),
      },
    ],
  },
];

const breadcrumbs = (rootProps: Record<string, PropValue> = {}, names = ["Cards", "Card groups", "Marketing"], withIcon = true) =>
  h(
    "Breadcrumbs.Root",
    Object.keys(rootProps).length ? rootProps : null,
    ...names.map((name, i) =>
      h(
        "Breadcrumbs.Item",
        i === names.length - 1 ? null : i === 0 ? { href: "#cards" } : { onClick: noop() },
        i === 0 && withIcon ? h("Breadcrumbs.Icon", { icon: icon("CreditCard") }) : null,
        name,
      ),
    ),
  );

const LONG_TRAIL = ["Accounts", "Operating account", "Statements", "2026", "November", "Statement for November 2026"];

const BREADCRUMBS: Canvas[] = [
  {
    id: "default",
    title: "Trail",
    description: "The section with its icon, a link back up, and the page you're on, darker and not a link. Tab to the links.",
    items: [{ caption: "md", tree: breadcrumbs() }],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Small in a row of body text, like a panel's header; large as a big page title.",
    items: [
      { caption: "sm", tree: breadcrumbs({ size: "sm" }) },
      { caption: "lg", tree: breadcrumbs({ size: "lg" }) },
    ],
  },
  {
    id: "page-title",
    title: "Page title",
    description: "One crumb with an icon box: the title of a page, as Slash's page headers show it.",
    items: [
      { caption: "Cards", tree: breadcrumbs({}, ["Cards"]) },
      { caption: "Bill pay", tree: h("Breadcrumbs.Root", null, h("Breadcrumbs.Item", null, h("Breadcrumbs.Icon", { icon: icon("Invoice") }), "Bill pay")) },
    ],
  },
  {
    id: "truncated",
    title: "Truncated",
    description: "In a narrow space, earlier crumbs give up their room first and end in an ellipsis.",
    items: [{ caption: "320px", width: 320, tree: h("div", { style: { width: 320 } }, breadcrumbs({}, ["Accounts", "Operating account for Northwind Labs", "Statement for November 2026"], false)) }],
  },
  {
    id: "collapsed",
    title: "Collapsed",
    description: "Five crumbs or more: the first, an ellipsis, and the last two. The ellipsis opens a menu of the crumbs between.",
    minHeight: 320,
    items: [
      { caption: "4 · all shown", tree: breadcrumbs({}, LONG_TRAIL.slice(0, 4)) },
      { caption: "6 · collapsed", tree: breadcrumbs({}, LONG_TRAIL) },
      { caption: "sm · 6", tree: breadcrumbs({ size: "sm" }, LONG_TRAIL) },
    ],
  },
];

const SPEND_CONTROLS = [
  ["Monthly limit", "$10,000.00"],
  ["Per transaction", "$2,500.00"],
  ["Merchant categories", "Software, Advertising"],
] as const;

const collapsible = (rootProps: Record<string, PropValue> = {}, triggerProps: Record<string, PropValue> = {}) =>
  h(
    "Collapsible.Root",
    Object.keys(rootProps).length ? rootProps : null,
    h("Collapsible.Trigger", Object.keys(triggerProps).length ? triggerProps : null, "Spend controls"),
    h(
      "Collapsible.Panel",
      { className: "flex flex-col gap-2 px-2" },
      ...SPEND_CONTROLS.map(([label, value]) =>
        h("div", { className: "flex justify-between gap-4" }, h("span", { className: "typography-body-regular text-neutral-subtle-default" }, label), h("span", { className: "typography-body-regular text-neutral-prominent-default" }, value)),
      ),
    ),
  );

const COLLAPSIBLE: Canvas[] = [
  {
    id: "default",
    title: "Closed",
    description: "A ghost trigger at full width, the caret pointing down. Click it, or Tab to it and press Enter or Space.",
    minHeight: 200,
    items: [{ caption: "ghost-neutral", width: 320, tree: collapsible() }],
  },
  {
    id: "variants",
    title: "Open, solid and disabled",
    description: "Open, the caret turns up and the panel shows; a solid trigger where it needs an edge; disabled, it can't open.",
    minHeight: 200,
    items: [
      { caption: "open", width: 320, tree: collapsible({ defaultOpen: true }) },
      { caption: "solid-neutral", width: 320, tree: collapsible({}, { variant: "solid-neutral" }) },
      { caption: "disabled", width: 320, tree: collapsible({ disabled: true }) },
    ],
  },
  {
    id: "caret",
    title: "Caret",
    description: "At the start, the caret points right and turns down open; at the end, it points down and flips up. caret overrides either.",
    items: [
      { caption: "start", width: 320, tree: collapsible({}, { caretPosition: "start" }) },
      { caption: "start · open", width: 320, tree: collapsible({ defaultOpen: true }, { caretPosition: "start" }) },
      { caption: "end · caret right", width: 320, tree: collapsible({}, { caret: "right" }) },
      { caption: "start · caret down", width: 320, tree: collapsible({}, { caretPosition: "start", caret: "down" }) },
    ],
  },
];

const splitButton = (variant?: string, rootProps: Record<string, PropValue> = {}) =>
  h(
    "ButtonGroup",
    { "aria-label": variant === "solid-cta" ? "Approve" : "Export", ...rootProps },
    variant === "solid-cta" ? h("Button", { variant }, h("Button.Icon", { icon: icon("Check") }), "Approve") : h("Button", { variant }, h("Button.Icon", { icon: icon("DownloadSimple") }), "Export CSV"),
    h("IconButton", { icon: icon("CaretDown"), label: variant === "solid-cta" ? "More ways to approve" : "More export options", variant: variant ?? "solid-neutral", tooltip: false }),
  );

const BUTTON_GROUP: Canvas[] = [
  {
    id: "default",
    title: "Split button and related actions",
    description: "An action with a caret for related ones, and buttons for actions on the same thing. Hover one: its edge draws over its neighbour's. Tab moves from button to button.",
    items: [
      { caption: "split · solid-neutral", tree: splitButton("solid-neutral") },
      {
        caption: "related · solid-filter",
        tree: h(
          "ButtonGroup",
          { "aria-label": "Statement period" },
          h("IconButton", { icon: icon("CaretLeft"), label: "Previous month", variant: "solid-filter", tooltip: false }),
          h("Button", { variant: "solid-filter" }, "November 2026"),
          h("IconButton", { icon: icon("CaretRight"), label: "Next month", variant: "solid-filter", tooltip: false }),
        ),
      },
    ],
  },
  {
    id: "variants",
    title: "Solid fills and full width",
    description: "CTA and destructive fills get a faint line between them; full width shares the space.",
    items: [
      { caption: "solid-cta", tree: splitButton("solid-cta") },
      {
        caption: "solid-danger",
        tree: h("ButtonGroup", { "aria-label": "Delete card" }, h("Button", { variant: "solid-danger" }, "Delete card"), h("IconButton", { icon: icon("CaretDown"), label: "More ways to delete", variant: "solid-danger", tooltip: false })),
      },
      {
        caption: "fullWidth",
        width: 320,
        tree: h("ButtonGroup", { "aria-label": "Review", fullWidth: true }, h("Button", { variant: "solid-neutral" }, "Reject"), h("Button", { variant: "solid-neutral" }, "Approve")),
      },
      {
        caption: "fullWidth · icon button",
        width: 320,
        tree: h("ButtonGroup", { "aria-label": "Export", fullWidth: true }, h("Button", { variant: "solid-neutral" }, "Export CSV"), h("IconButton", { icon: icon("CaretDown"), label: "More export options", variant: "solid-neutral", tooltip: false })),
      },
    ],
  },
];

const CALENDAR: Canvas[] = [
  {
    id: "date",
    title: "A single date",
    description: "The pick in Slash's gold, today with a dot. Click a day, or Tab to the grid and move with the arrow keys; Page Up and Page Down change the month.",
    items: [
      { caption: "picked", tree: h("Calendar", { "aria-label": "Payment date", defaultValue: "2026-12-18" }) },
      { caption: "nothing picked", tree: h("Calendar", { "aria-label": "Payment date" }) },
    ],
  },
  {
    id: "range",
    title: "Range",
    description: "Gold ends with a light band between them. Two months side by side for a range that runs into the next month.",
    items: [
      { caption: "range", tree: h("Calendar", { range: true, "aria-label": "Statement period", defaultValue: { start: "2026-12-08", end: "2026-12-18" } }) },
      { caption: "range · two months", tree: h("Calendar", { range: true, months: 2, "aria-label": "Statement period", defaultValue: { start: "2026-12-21", end: "2027-01-08" } }) },
    ],
  },
  {
    id: "limits",
    title: "Limits and disabled",
    description: "Days before min and after max, and unavailable days like bank holidays, are struck through. A disabled calendar fades.",
    items: [
      { caption: "min · max · unavailable", tree: h("Calendar", { "aria-label": "Payment date", min: "2026-12-07", max: "2026-12-31", unavailable: ["2026-12-24", "2026-12-25"], defaultValue: "2026-12-18" }) },
      { caption: "disabled", tree: h("Calendar", { "aria-label": "Payment date", defaultValue: "2026-12-18", disabled: true }) },
    ],
  },
];

const RANGE_PRESETS = [
  { label: "Last 7 days", value: { start: "2026-12-08", end: "2026-12-14" } },
  { label: "Last 30 days", value: { start: "2026-11-15", end: "2026-12-14" } },
  { label: "This month", value: { start: "2026-12-01", end: "2026-12-31" } },
  { label: "Last month", value: { start: "2026-11-01", end: "2026-11-30" } },
];

const datePicker = (label: string, pickerProps: Record<string, PropValue> = {}, extra: Tree[] = [], rootProps: Record<string, PropValue> = {}) =>
  h("Input.Root", Object.keys(rootProps).length ? rootProps : null, h("Input.Label", null, label), h("DatePicker", Object.keys(pickerProps).length ? pickerProps : null), ...extra);

const DATE_PICKER: Canvas[] = [
  {
    id: "date",
    title: "A single date",
    description: "Type a part at a time, with digits or the arrow keys, or open the calendar from the button at the end.",
    minHeight: 400,
    items: [
      { caption: "picked", width: 240, tree: datePicker("Payment date", { defaultValue: "2026-12-18" }, [h("Input.Caption", null, "We send the payment on this day.")]) },
      { caption: "placeholder", width: 240, tree: datePicker("Payment date") },
    ],
  },
  {
    id: "range",
    title: "Range, with presets",
    description: "A start and an end in one field, picked from two months, with the ranges people pick most beside them.",
    minHeight: 400,
    items: [{ caption: "range · presets", width: 300, tree: datePicker("Statement period", { range: true, defaultValue: RANGE_PRESETS[1].value, presets: RANGE_PRESETS }) }],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Input's heights: regular in forms, small in a toolbar, extra small inline in a row.",
    minHeight: 380,
    items: (["lg", "md", "sm"] as const).map((size) => ({ caption: size, width: 200, tree: h("Input.Root", { size }, h("DatePicker", { "aria-label": "Due date", defaultValue: "2026-12-18" })) })),
  },
  {
    id: "states",
    title: "States",
    description: "Error and success from the Input.Root, a date out of range (type one before the 14th and leave the field), and disabled.",
    minHeight: 400,
    items: [
      { caption: "error", width: 240, tree: datePicker("Payment date", {}, [h("Input.ErrorMessage", null, "Pick a payment date.")], { validationState: "error" }) },
      { caption: "success", width: 240, tree: datePicker("Payment date", { defaultValue: "2026-12-18" }, [h("Input.SuccessMessage", null, "Arrives by Dec 21")], { validationState: "success" }) },
      { caption: "min", width: 240, tree: datePicker("Payment date", { min: "2026-12-14", defaultValue: "2026-12-18" }, [h("Input.Caption", null, "Today or later.")]) },
      { caption: "disabled", width: 240, tree: datePicker("Payment date", { defaultValue: "2026-12-18", disabled: true }) },
    ],
  },
];

const STATUSES = [
  { value: "settled", label: "Settled" },
  { value: "pending", label: "Pending" },
  { value: "declined", label: "Declined" },
  { value: "refunded", label: "Refunded" },
];
const REQUEST_TYPES = [
  { value: "card", label: "Card request" },
  { value: "payment", label: "Payment approval" },
  { value: "ach", label: "ACH authorization" },
];
const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "amount", label: "Amount" },
];
const MERCHANTS = ["Figma", "Gusto", "AWS", "Notion", "Linear", "Slack", "Zoom", "Uber", "Delta", "WeWork"].map((m) => ({ value: m.toLowerCase(), label: m }));

const FILTER_PILL: Canvas[] = [
  {
    id: "toolbar",
    title: "In a toolbar",
    description: "A row above a table, 8px apart: search first, sort at the far end. Open one; Esc closes it.",
    layout: "fill",
    minHeight: 280,
    items: [
      {
        tree: h(
          "div",
          { className: "flex w-full flex-wrap items-center gap-2" },
          h("FilterPill.Search", { label: "Search" }),
          h("FilterPill.Date", null),
          h("FilterPill", { label: "Type", icon: icon("ListBullets"), multiple: true, options: REQUEST_TYPES, defaultValue: ["card"] }),
          h("FilterPill", { label: "Status", icon: icon("CircleDashed"), multiple: true, options: STATUSES }),
          h("FilterPill.Sort", { label: "Sort by", options: SORTS, defaultValue: "newest", className: "ml-auto" }),
        ),
      },
    ],
  },
  {
    id: "list",
    title: "List pills",
    description: "One pick or several, with a search field over the list and checkboxes for several. Once something is picked, the pill reads it and a button clears it; picks that don't fit read as +2.",
    minHeight: 340,
    items: [
      { caption: "single", tree: h("FilterPill", { label: "Card", icon: icon("CreditCard"), options: [{ value: "ops", label: "Operations card" }, { value: "travel", label: "Travel card" }] }) },
      { caption: "multiple · picked", tree: h("FilterPill", { label: "Status", icon: icon("CircleDashed"), multiple: true, options: STATUSES, defaultValue: ["settled", "pending"] }) },
      { caption: "more than fit", tree: h("FilterPill", { label: "Status", icon: icon("CircleDashed"), multiple: true, options: STATUSES, defaultValue: ["settled", "pending", "declined", "refunded"] }) },
      { caption: "searchable", tree: h("FilterPill", { label: "Merchant", icon: icon("Storefront"), multiple: true, options: MERCHANTS }) },
    ],
  },
  {
    id: "conditional",
    title: "Conditional",
    description: "is or is not, above the list. The pill reads Type is not Card request.",
    minHeight: 340,
    items: [
      { caption: "is", tree: h("FilterPill", { label: "Type", icon: icon("ListBullets"), multiple: true, conditional: true, options: REQUEST_TYPES, defaultValue: ["card"] }) },
      {
        caption: "is not",
        tree: h("FilterPill", { label: "Status", icon: icon("CircleDashed"), multiple: true, conditional: true, defaultOperator: "is-not", options: STATUSES, defaultValue: ["declined"] }),
      },
    ],
  },
  {
    id: "kinds",
    title: "Search, date and sort",
    description: "Search opens a field and filters as people type; Enter closes it. Date picks one of Slash's ranges or any range on the calendar. Sort always has a value, so it reads Sort by Newest.",
    minHeight: 400,
    items: [
      { caption: "search", tree: h("FilterPill.Search", { label: "Search", defaultValue: "figma" }) },
      { caption: "date", tree: h("FilterPill.Date", { defaultValue: "30" }) },
      { caption: "date · range", tree: h("FilterPill.Date", { defaultValue: { start: "2026-12-01", end: "2026-12-12" } }) },
      { caption: "sort", tree: h("FilterPill.Sort", { label: "Sort by", options: SORTS, defaultValue: "newest" }) },
      { caption: "disabled", tree: h("FilterPill", { label: "Status", options: STATUSES, disabled: true }) },
    ],
  },
];

// A column of two groups, or a row of two groups, with a separator between them.
const stacked = (separatorProps: Record<string, PropValue> | null) =>
  h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 12 } },
    h("div", { className: "typography-body-medium text-neutral-prominent-default" }, "Operations card"),
    h("Separator", separatorProps),
    h("div", { className: "typography-body-regular text-neutral-normal-default" }, "Spent $1,240.00 of $5,000.00"),
  );
const inARow = (separatorProps: Record<string, PropValue> | null) =>
  h(
    "div",
    { style: { display: "flex", height: 32, alignItems: "center", gap: 8 } },
    h("IconButton", { icon: icon("Funnel"), label: "Filters", tooltip: false }),
    h("IconButton", { icon: icon("ArrowsDownUp"), label: "Sort", tooltip: false }),
    h("Separator", separatorProps),
    h("IconButton", { icon: icon("DownloadSimple"), label: "Export", tooltip: false }),
  );

const SEPARATOR: Canvas[] = [
  {
    id: "orientation",
    title: "Orientation",
    description: "Horizontal between stacked groups; vertical between groups in a row, as tall as the row.",
    items: [
      { caption: "horizontal", width: 240, tree: stacked(null) },
      { caption: "vertical", tree: inARow({ orientation: "vertical" }) },
    ],
  },
  {
    id: "variants",
    title: "Variants",
    description: "Subtle in most places; strong where subtle disappears, like on a filled surface.",
    items: [
      { caption: "subtle", width: 240, tree: stacked(null) },
      { caption: "strong", width: 240, tree: stacked({ variant: "strong" }) },
    ],
  },
];

const skeletonRow = () =>
  h(
    "div",
    { className: "flex items-center gap-3" },
    h("Skeleton", { shape: "circle", size: 32 }),
    h("div", { className: "flex flex-1 flex-col" }, h("Skeleton", { shape: "text", width: "60%" }), h("Skeleton", { shape: "text", width: "40%" })),
    h("Skeleton", { width: 72, height: 20 }),
  );

const SKELETON: Canvas[] = [
  {
    id: "shapes",
    title: "Shapes",
    description: "A block, here 160 by 32px (it fills its width and is 20px tall unless given a size); a 32px circle; three lines of text, the last shorter. Each pulses gently.",
    items: [
      { caption: "rect", width: 200, tree: h("Skeleton", { width: 160, height: 32 }) },
      { caption: "circle", tree: h("Skeleton", { shape: "circle" }) },
      { caption: "text", width: 240, tree: h("Skeleton", { shape: "text", lines: 3 }) },
    ],
  },
  {
    id: "rows",
    title: "A list, loading",
    description: "Rows in the shape of what's coming: an avatar, a name and a line, an amount. The list sets aria-busy.",
    items: [{ width: 400, tree: h("div", { className: "flex flex-col gap-4", "aria-busy": true }, skeletonRow(), skeletonRow(), skeletonRow()) }],
  },
  {
    id: "pixels",
    title: "Pixels",
    description: "The same shapes as a wall of square accent pixels, each blinking on its own, for a live preview that fills in as people type.",
    items: [
      { caption: "rect", width: 200, tree: h("Skeleton", { variant: "pixels", width: 160, height: 32 }) },
      { caption: "circle", tree: h("Skeleton", { variant: "pixels", shape: "circle" }) },
      { caption: "text", width: 240, tree: h("Skeleton", { variant: "pixels", shape: "text", lines: 3 }) },
    ],
  },
  {
    id: "preview",
    title: "A live preview",
    description: "An invoice filling in beside its form: what's still to come waits as pixels.",
    items: [
      {
        width: 560,
        tree: h(
          "div",
          { className: "rounded-md border border-neutral-normal-default bg-surface-neutral", style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, padding: 24 }, "aria-busy": true },
          ...["Issued", "Billed to", "From"].map((label) =>
            h(
              "div",
              { className: "flex flex-col gap-3" },
              h("span", { className: "typography-caption-medium text-neutral-prominent-default" }, label),
              h("Skeleton", { variant: "pixels", height: 12, width: "80%" }),
              h("Skeleton", { variant: "pixels", height: 12, width: "90%" }),
              h("Skeleton", { variant: "pixels", height: 12, width: "60%" }),
            ),
          ),
        ),
      },
    ],
  },
  {
    id: "fade",
    title: "Fade",
    description: "With fade, the outer edges fade out over a fifth of the block, 32px at most, so a large area of pixels melts into the page. Fade is for pixels only.",
    items: [
      { caption: "pixels", width: 280, tree: h("Skeleton", { variant: "pixels", fade: true, width: 240, height: 120 }) },
      { caption: "without fade", width: 280, tree: h("Skeleton", { variant: "pixels", width: 240, height: 120 }) },
    ],
  },
  {
    id: "wrap",
    title: "Around content",
    description: "Around a component, it takes the component's own size while loading, then shows it.",
    items: [
      { caption: "loading", tree: h("Skeleton", null, h("Badge", { color: "success" }, "Paid")) },
      { caption: "loaded", tree: h("Skeleton", { loading: false }, h("Badge", { color: "success" }, "Paid")) },
      { caption: "loading", tree: h("Skeleton", null, h("Button", { variant: "solid-neutral" }, "Export")) },
    ],
  },
];

const SPINNER: Canvas[] = [
  {
    id: "sizes",
    title: "Sizes",
    description: "The icon sizes: 14, 16, 20 and 24px. With reduced motion, the arc stays still.",
    items: (["sm", "md", "lg", "xl"] as const).map((size) => ({ caption: size, tree: h("Spinner", size === "md" ? null : { size }) })),
  },
  {
    id: "color",
    title: "Color",
    description: "No color of its own: it takes the text color around it.",
    items: [
      { caption: "neutral", tree: h("span", { className: "text-neutral-normal-default" }, h("Spinner")) },
      { caption: "accent", tree: h("span", { className: "text-accent-normal-default" }, h("Spinner")) },
      { caption: "danger", tree: h("span", { className: "text-danger-normal-default" }, h("Spinner")) },
      { caption: "in a button", tree: h("Button", { variant: "solid-cta", loading: true }, "Approving") },
    ],
  },
  {
    id: "with-text",
    title: "With text",
    description: "Alone, with a label screen readers announce; beside text that says the same, hidden from them.",
    items: [
      { caption: "label", tree: h("Spinner", { label: "Loading transactions" }) },
      {
        caption: "aria-hidden",
        tree: h("span", { className: "typography-body-regular text-neutral-subtle-default", style: { display: "flex", alignItems: "center", gap: 8 } }, h("Spinner", { size: "sm", "aria-hidden": true }), "Loading transactions"),
      },
    ],
  },
];

// public/mock/avatar-photo.svg as a data: URL: a frame loads images from data: and blob: URLs only.
// An abstract gradient, never a real person.
const MOCK_PHOTO = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d6c1"/><stop offset="1" stop-color="#8496cc"/></linearGradient><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter></defs><rect width="128" height="128" fill="url(#sky)"/><g filter="url(#soft)"><circle cx="28" cy="30" r="32" fill="#f7b48f"/><circle cx="104" cy="36" r="28" fill="#c7abe3"/><circle cx="72" cy="106" r="36" fill="#5f7cc9"/></g></svg>`,
)}`;
const CARD_PEOPLE = ["Maya Chen", "Sam Ortiz", "Priya Nair", "Leo Brandt", "Ava Kim", "Noah Park"];
const avatarGroup = (count: number, max?: number, size?: string) =>
  h("Avatar.Group", { size, max, "aria-label": "Cardholders" }, ...CARD_PEOPLE.slice(0, count).map((name) => h("Avatar", { name })));

const AVATAR: Canvas[] = [
  {
    id: "borderless",
    title: "Borderless",
    description: "The fill alone, beside a title, like a dialog's.",
    items: [
      { caption: "sm · borderless", tree: h("Avatar", { size: "sm", variant: "borderless", name: "New virtual card", icon: icon("CreditCard") }) },
      { caption: "md · borderless", tree: h("Avatar", { variant: "borderless", name: "Operating account", icon: icon("Bank") }) },
      { caption: "md · bordered", tree: h("Avatar", { name: "Operating account", icon: icon("Bank") }) },
    ],
  },
  {
    id: "content",
    title: "Content",
    description: "Initials from the name, a photo or a logo, or an icon for a thing. A photo that fails shows the initials.",
    items: [
      { caption: "initials · person", tree: h("Avatar", { name: "Maya Chen" }) },
      { caption: "initials · company", tree: h("Avatar", { name: "Figma" }) },
      { caption: "photo", tree: h("Avatar", { name: "Maya Chen", src: MOCK_PHOTO }) },
      { caption: "icon", tree: h("Avatar", { name: "Operating account", icon: icon("Bank") }) },
      { caption: "photo fails", tree: h("Avatar", { name: "Sam Ortiz", src: "/mock/missing-photo.png" }) },
    ],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "20 to 56px. Extra small in dense table cells and groups, medium in rows, extra large in a record's header.",
    items: (["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => ({ caption: size, tree: h("Avatar", { name: "Maya Chen", size: size === "md" ? undefined : size }) })),
  },
  {
    id: "colors",
    title: "Colors",
    description: "Neutral for people, companies and things; a color only marks a state, like a policy flag or a matched receipt.",
    items: [
      { caption: "neutral", tree: h("Avatar", { name: "Bill", icon: icon("Receipt") }) },
      { caption: "accent", tree: h("Avatar", { name: "Rewards", icon: icon("Star"), color: "accent" }) },
      { caption: "info", tree: h("Avatar", { name: "Processing", icon: icon("Info"), color: "info" }) },
      { caption: "success", tree: h("Avatar", { name: "Receipt matched", icon: icon("SealCheck"), color: "success" }) },
      { caption: "warning", tree: h("Avatar", { name: "Out of policy", icon: icon("Warning"), color: "warning" }) },
      { caption: "danger", tree: h("Avatar", { name: "Declined", icon: icon("Prohibit"), color: "danger" }) },
    ],
  },
  {
    id: "group",
    title: "Group",
    description: "At one size, each with a halo so they stay apart, overlapping more as they grow. With max, the rest become one more avatar, +N. Medium by default; extra small in a table row.",
    items: [
      { caption: "md", tree: avatarGroup(3) },
      { caption: "md · max", tree: avatarGroup(6, 3) },
      { caption: "xs", tree: avatarGroup(3, undefined, "xs") },
      { caption: "xs · max", tree: avatarGroup(6, 3, "xs") },
    ],
  },
  {
    id: "badge",
    title: "Badge",
    description: "A circle on the bottom right corner: a direction on a solid color, like money in and out in a list of transactions, or the network a crypto payment is on.",
    items: [
      { caption: "money out", tree: h("Avatar", { name: "Doordash", badge: { icon: icon("ArrowDown"), color: "danger", label: "Money out" } }) },
      { caption: "money in", tree: h("Avatar", { name: "Amazon Associates", badge: { icon: icon("ArrowUp"), color: "success", label: "Money in" } }) },
      { caption: "scheduled", tree: h("Avatar", { name: "TechServ LLC", icon: icon("Bank"), badge: { icon: icon("Clock"), color: "neutral", label: "Scheduled" } }) },
      { caption: "crypto · Base", tree: h("Avatar", { name: "Amazon Crypto Wallet", icon: icon("Wallet"), badge: { crypto: "base" } }) },
      { caption: "crypto · Ethereum", tree: h("Avatar", { name: "Crypto wallet", icon: icon("Wallet"), badge: { crypto: "ethereum" } }) },
      { caption: "xs", tree: h("Avatar", { name: "Doordash", size: "xs", badge: { icon: icon("ArrowDown"), color: "danger", label: "Money out" } }) },
      { caption: "lg", tree: h("Avatar", { name: "Doordash", size: "lg", badge: { icon: icon("ArrowDown"), color: "danger", label: "Money out" } }) },
      { caption: "xl · crypto", tree: h("Avatar", { name: "Amazon Crypto Wallet", size: "xl", icon: icon("Wallet"), badge: { crypto: "solana" } }) },
    ],
  },
];

const moneyOut = { icon: icon("ArrowDown"), color: "danger", label: "Money out" };
const AVATAR_BADGE_CORNERS: Canvas = {
  id: "badge-corners",
  title: "Corners",
  description: "One badge, on the bottom right. A badge can name its corner. A second goes only where it says something else, like the network beside money out: in a list, badges take the corners in order, bottom right, top right, bottom left, top left.",
  items: [
    { caption: "bottom right", tree: h("Avatar", { name: "Doordash", size: "lg", badge: moneyOut }) },
    { caption: "top right", tree: h("Avatar", { name: "Doordash", size: "lg", badge: { ...moneyOut, corner: "top-right" } }) },
    { caption: "top left", tree: h("Avatar", { name: "Doordash", size: "lg", badge: { ...moneyOut, corner: "top-left" } }) },
    { caption: "bottom left", tree: h("Avatar", { name: "Doordash", size: "lg", badge: { ...moneyOut, corner: "bottom-left" } }) },
    { caption: "two", tree: h("Avatar", { name: "Amazon Crypto Wallet", size: "lg", icon: icon("Wallet"), badge: [moneyOut, { crypto: "base" }] }) },
    { caption: "two · md", tree: h("Avatar", { name: "Amazon Crypto Wallet", icon: icon("Wallet"), badge: [moneyOut, { crypto: "ethereum" }] }) },
  ],
};

const CRYPTO_NETWORKS = ["ethereum", "base", "arbitrum", "polygon", "solana", "optimism", "avalanche", "tron", "stellar", "aptos", "sui", "celo", "hyperevm", "plasma", "tempo", "bitcoin"];
const CRYPTO_TOKENS = ["usdc", "usdt", "eurc", "pyusd", "dai", "eth", "btc", "sol"];
const cryptoLabel: Record<string, string> = {
  ethereum: "Ethereum", base: "Base", arbitrum: "Arbitrum", polygon: "Polygon", solana: "Solana", optimism: "Optimism", avalanche: "Avalanche", tron: "Tron",
  stellar: "Stellar", aptos: "Aptos", sui: "Sui", celo: "Celo", hyperevm: "HyperEVM", plasma: "Plasma", tempo: "Tempo", bitcoin: "Bitcoin",
  usdc: "USDC", usdt: "USDT", eurc: "EURC", pyusd: "PYUSD", dai: "DAI", eth: "ETH", btc: "BTC", sol: "SOL",
};
const cryptoRow = (name: string) =>
  h("span", { style: { display: "inline-flex", alignItems: "center", gap: 8, font: "inherit" } }, h("CryptoIcon", { name }), cryptoLabel[name]);

const CRYPTO_ICON: Canvas[] = [
  {
    id: "marks",
    title: "Networks and tokens",
    description: "Each in its own colors, with its name beside it. The networks Slash pays on, its stablecoins and the networks' own coins.",
    items: [
      { caption: "networks", tree: h("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, auto)", gap: "12px 24px" } }, ...CRYPTO_NETWORKS.map(cryptoRow)) },
      { caption: "tokens", tree: h("div", { style: { display: "grid", gridTemplateColumns: "repeat(2, auto)", gap: "12px 24px" } }, ...CRYPTO_TOKENS.map(cryptoRow)) },
    ],
  },
  {
    id: "colors",
    title: "Colors",
    description: "Brand keeps a mark's own colors. Every other color draws its one-color shape in a system text color; current takes the text around it.",
    items: (["brand", "current", "neutral", "subtle", "accent", "info", "success", "warning", "danger"] as const).map((color) => ({
      caption: color,
      tree: h("span", { style: { display: "inline-flex", gap: 8 } }, ...["ethereum", "base", "solana", "usdc"].map((name) => h("CryptoIcon", { name, color: color === "brand" ? undefined : color, size: "lg" }))),
    })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "The icon scale, 12 to 24px. 16px beside body text.",
    items: (["xs", "md", "lg", "xl"] as const).map((size) => ({ caption: size, tree: h("span", { style: { display: "inline-flex", gap: 8 } }, h("CryptoIcon", { name: "ethereum", size }), h("CryptoIcon", { name: "usdc", size })) })),
  },
  {
    id: "in-context",
    title: "In context",
    description: "Beside a wallet's network in a menu, beside an amount's token, and in an avatar's badge, where the avatar's label names it.",
    items: [
      {
        caption: "network menu",
        width: 240,
        tree: h(
          "div",
          { style: { display: "grid", gap: 4 } },
          ...["ethereum", "base", "arbitrum", "polygon"].map((name) =>
            h("span", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 8px" }, className: "typography-body-regular text-neutral-prominent-default" }, h("CryptoIcon", { name }), cryptoLabel[name]),
          ),
        ),
      },
      {
        caption: "token",
        tree: h("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, className: "typography-body-regular text-neutral-prominent-default" }, h("CryptoIcon", { name: "usdc" }), "USDC", h("span", { className: "text-neutral-subtle-default tabular-nums" }, "999.00")),
      },
      { caption: "avatar badge", tree: h("Avatar", { name: "Amazon Crypto Wallet", icon: icon("Wallet"), badge: { crypto: "base" } }) },
    ],
  },
];

const progressBar = (label: string, rootProps: Record<string, PropValue>, value: Tree = h("ProgressBar.Value")) =>
  h("ProgressBar.Root", rootProps, h("ProgressBar.Label", null, label), value, h("ProgressBar.Track"));

const PROGRESS_TONES = ["accent", "neutral", "info", "success", "warning", "danger"] as const;

const PROGRESS_BAR: Canvas[] = [
  {
    id: "bar",
    title: "Bar",
    description: "A label, its percentage, and the bar under them. The fill grows as the value rises, and reaches the end when it's done.",
    items: [
      { caption: "progressing", width: 280, tree: progressBar("Uploading 5 receipts", { value: 40 }) },
      { caption: "complete", width: 280, tree: progressBar("Uploaded 5 receipts", { value: 100, color: "success" }) },
      { caption: "2 of 5", width: 280, tree: progressBar("Matching receipts", { value: 2, max: 5, "aria-valuetext": "2 of 5" }, h("ProgressBar.Value", null, "2 of 5")) },
    ],
  },
  {
    id: "tones",
    title: "Colors",
    description: "Accent for most tasks; a status color when the value means one, like danger over a limit.",
    items: PROGRESS_TONES.map((tone) => ({
      caption: tone,
      width: 200,
      tree: h("ProgressBar.Root", { value: 64, color: tone === "accent" ? undefined : tone, "aria-label": `Progress, ${tone}` }, h("ProgressBar.Value"), h("ProgressBar.Track")),
    })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Bars of 4, 6 and 8px.",
    items: (["sm", "md", "lg"] as const).map((size) => ({
      caption: size,
      width: 200,
      tree: h("ProgressBar.Root", { value: 48, size: size === "md" ? undefined : size, "aria-label": `Progress, ${size}` }, h("ProgressBar.Value"), h("ProgressBar.Track")),
    })),
  },
  {
    id: "indeterminate",
    title: "Indeterminate",
    description: "With value null, a short bar slides across. With reduced motion, it fills the track and fades.",
    items: [{ caption: "bar", width: 280, tree: progressBar("Preparing the export", { value: null }) }],
  },
];

const PROGRESS_CIRCLE: Canvas[] = [
  {
    id: "default",
    title: "Colors",
    description: "A ring that fills clockwise from the top. Accent for most; a status color when the value means one. Alone, it takes an aria-label.",
    items: PROGRESS_TONES.map((tone) => ({ caption: tone, tree: h("ProgressCircle", { value: 64, color: tone === "accent" ? undefined : tone, "aria-label": `Progress, ${tone}` }) })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "16, 20 and 24px.",
    items: (["sm", "md", "lg"] as const).map((size) => ({ caption: size, tree: h("ProgressCircle", { value: 48, size: size === "md" ? undefined : size, "aria-label": `Progress, ${size}` }) })),
  },
  {
    id: "in-aggregations",
    title: "In aggregations",
    description: "Small, before a figure that's a part of a whole. The figure says the same, so the circle is hidden from screen readers.",
    items: [
      {
        tree: h(
          "Aggregations.Root",
          null,
          h("Aggregations.Item", { progressCircle: { value: 12, max: 20 }, value: "12 of 20", label: "receipts matched" }),
          h("Aggregations.Item", { value: "$65,162.33", label: "to approve" }),
        ),
      },
    ],
  },
];

const detail = (label: string, ...value: Tree[]) => h("DescriptionList.Item", null, h("DescriptionList.Label", null, label), h("DescriptionList.Value", null, ...value));
const detailWith = (label: string, valueProps: Record<string, PropValue>, ...value: Tree[]) =>
  h("DescriptionList.Item", null, h("DescriptionList.Label", null, label), h("DescriptionList.Value", valueProps, ...value));
const copyAction = (value: string, label: string) => h("DescriptionList.Action", { copy: value, label }, value);
const transactionDetails = (rootProps: Record<string, PropValue> | null) =>
  h(
    "DescriptionList.Root",
    rootProps,
    detail("Status", h("Badge", { color: "success" }, "Settled")),
    detail("Transaction ID", copyAction("txn_8KQ2M4XR", "Copy transaction ID")),
    detail("Card", h("DescriptionList.Action", { label: "Open card" }, "Operations · 4821")),
    detail("Merchant", "Figma"),
    detail("Amount", "$14,250.00"),
  );
const iconDetails = (rootProps: Record<string, PropValue> | null) =>
  h(
    "DescriptionList.Root",
    rootProps,
    detail("Status", h("Badge", { color: "success" }, "Settled")),
    detailWith("Transaction ID", { icon: icon("Hash") }, copyAction("txn_8KQ2M4XR", "Copy transaction ID")),
    detailWith("Card", { icon: icon("CreditCard") }, h("DescriptionList.Action", { label: "Open card" }, "Operations · 4821")),
    detailWith("Merchant", { icon: icon("Storefront") }, "Figma"),
    detailWith("Posted", { icon: icon("CalendarBlank") }, "Dec 14, 2026"),
  );
const vendorDetails = (rootProps: Record<string, PropValue> | null) =>
  h(
    "DescriptionList.Root",
    rootProps,
    detail("Vendor", "Northwind Office Supply"),
    detail("Remit to", "1200 Harbor Blvd, Suite 400, Oakland, CA 94607"),
    detail("Routing number", copyAction("021000021", "Copy routing number")),
  );
const cardDetails = h(
  "DescriptionList.Section",
  { title: "Card details" },
  detailWith("Card", { icon: icon("CreditCard") }, "Operations · 4821"),
  detail("Cardholder", "Maya Chen"),
  detail("Spend limit", "$20,000.00 a month"),
);
const balanceCard = h(
  "div",
  { className: "flex items-baseline justify-between rounded-lg border border-neutral-subtle-default bg-neutral-subtle-default px-3 py-2.5" },
  h("span", { className: "typography-body-regular text-neutral-normal-default" }, "Available balance"),
  h("span", { className: "typography-title-semibold text-neutral-prominent-default" }, "$248,310.52"),
);

const DESCRIPTION_LIST: Canvas[] = [
  {
    id: "in-a-panel",
    title: "In a panel",
    description: "Side by side, values at the end, with dividers, like a transaction's panel. A badge, an icon and an action share their label's baseline.",
    items: [{ width: 380, tree: transactionDetails({ align: "end", dividers: true }) }],
  },
  {
    id: "stacked",
    title: "Stacked and side by side",
    description: "Stacked for a narrow space or long values; side by side with values after the label column.",
    items: [
      { caption: "stacked", width: 260, tree: vendorDetails({ layout: "stacked" }) },
      { caption: "row · start", width: 380, tree: vendorDetails(null) },
    ],
  },
  {
    id: "icons",
    title: "Icons",
    description: "An icon before a value. Give text values none, one or all, so the text lines up down the list.",
    items: [
      { caption: "row", width: 360, tree: iconDetails({ dividers: true }) },
      { caption: "stacked", width: 260, tree: iconDetails({ layout: "stacked" }) },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    description: "The whole value is one button: a fill on hover that moves nothing, and an icon at its end. It copies, or does something, like open the card.",
    items: [
      {
        width: 380,
        tree: h(
          "DescriptionList.Root",
          { align: "end", dividers: true },
          detail("Transaction ID", copyAction("txn_8KQ2M4XR", "Copy transaction ID")),
          detail("Account number", copyAction("8273 6451 0093", "Copy account number")),
          detail("Submitted by", h("DescriptionList.Action", { label: "Open Maya Chen" }, "Maya Chen")),
        ),
      },
    ],
  },
  {
    id: "sections",
    title: "Sections",
    description: "Items under a title in the same list: the label column stays one width across sections.",
    items: [
      {
        width: 380,
        tree: h(
          "DescriptionList.Root",
          { align: "end", dividers: true },
          h("DescriptionList.Section", { title: "Main details" }, detail("Status", h("Badge", { color: "success" }, "Settled")), detail("Merchant", "Figma"), detail("Amount", "$14,250.00")),
          cardDetails,
        ),
      },
    ],
  },
  {
    id: "more",
    title: "Show more",
    description: "The first few items, then the rest behind a button at the end.",
    items: [
      {
        width: 380,
        tree: h(
          "DescriptionList.Root",
          { align: "end", dividers: true },
          detail("Status", h("Badge", { color: "success" }, "Settled")),
          detail("Merchant", "Figma"),
          detail("Amount", "$14,250.00"),
          h(
            "DescriptionList.More",
            { showLabel: "Show 3 more" },
            detail("Category", "Software"),
            detail("Posted", "Dec 14, 2026"),
            detail("Transaction ID", copyAction("txn_8KQ2M4XR", "Copy transaction ID")),
          ),
        ),
      },
    ],
  },
  {
    id: "wrapping",
    title: "Wrap or truncate",
    description: "Values wrap by default, anywhere if they must, and the label stays on the first line. Any one can truncate instead; its full text shows on hover.",
    items: [
      {
        width: 300,
        tree: h(
          "DescriptionList.Root",
          { dividers: true },
          detail("Memo", "Team offsite in Lisbon: flights, hotel and two dinners for the design team"),
          detailWith("Reference", { truncate: true }, "ACH-2026-12-14-0000918273645-NORTHWIND"),
          detailWith("Receipt", { truncate: true }, h("DescriptionList.Action", { label: "Open receipt" }, "northwind-office-supply-invoice-2291.pdf")),
        ),
      },
    ],
  },
  {
    id: "slot",
    title: "A row of anything",
    description: "A slot takes the whole row, like a balance card, with the list's spacing and dividers around it.",
    items: [
      {
        width: 380,
        tree: h(
          "DescriptionList.Root",
          { align: "end", dividers: true },
          h("DescriptionList.Slot", null, balanceCard),
          detail("Account", "Operating · 0093"),
          detail("Routing number", copyAction("021000021", "Copy routing number")),
        ),
      },
    ],
  },
];

type ListTx = { merchant: string; kind: string; amount: string; method: string; color?: string };
const LIST_TX: ListTx[] = [
  { merchant: "Figma", kind: "Card spend", amount: "$14,250.00", method: "Operations · 4821" },
  { merchant: "Amazon Web Services", kind: "Card spend", amount: "$3,912.44", method: "Engineering · 1102" },
  { merchant: "Northwind Office Supply", kind: "Bill payment", amount: "$842.10", method: "ACH · Operating" },
  { merchant: "Stripe", kind: "Deposit", amount: "+$48,000.00", method: "Operating · 0093" },
];
const LIST_TX_YESTERDAY: ListTx[] = [
  { merchant: "United Airlines", kind: "Card spend", amount: "$1,284.50", method: "Travel · 7730" },
  { merchant: "Starbucks", kind: "Card spend", amount: "$18.45", method: "Maya Chen · 2214" },
];
const LIST_LONG_DAYS = ["Dec 21, 2026", "Dec 20, 2026", "Dec 19, 2026", "Dec 18, 2026", "Dec 17, 2026", "Dec 16, 2026", "Dec 15, 2026"];
const listTx = (t: ListTx, rootProps: Record<string, PropValue> | null = { onClick: noop() }, extra: Tree[] = []) =>
  h(
    "ListItem.Root",
    rootProps,
    h("ListItem.Leading", { avatar: { name: t.merchant, icon: icon("ShoppingBag") } }),
    h("ListItem.Content", null, h("ListItem.Title", null, t.merchant), h("ListItem.Description", null, t.kind)),
    h("ListItem.Trailing", null, h("ListItem.Value", t.color ? { color: t.color } : null, t.amount), h("ListItem.Description", null, t.method)),
    ...extra,
  );
const LIST_ACCOUNTS = [
  { name: "Operating", detail: "Checking · 0093", balance: "$5,582,494.65", color: "neutral" },
  { name: "Payroll", detail: "Checking · 4410", balance: "$248,120.00", color: "info" },
  { name: "Treasury", detail: "Treasury · 7781", balance: "$1,036,904.18", color: "success" },
];
const listAccount = (a: (typeof LIST_ACCOUNTS)[number], rootProps: Record<string, PropValue> = {}) =>
  h(
    "ListItem.Root",
    { onClick: noop(), ...rootProps },
    h("ListItem.Leading", { entityIcon: { type: "account", color: a.color } }),
    h("ListItem.Content", null, h("ListItem.Title", null, a.name), h("ListItem.Description", null, a.detail)),
    h("ListItem.Trailing", null, h("ListItem.Value", null, a.balance)),
  );
const listSetting = (iconName: string, title: string, value?: string) =>
  h(
    "ListItem.Root",
    { onClick: noop() },
    h("ListItem.Leading", { icon: icon(iconName) }),
    h("ListItem.Content", null, h("ListItem.Title", null, title)),
    value ? h("ListItem.Trailing", null, h("ListItem.Description", null, value)) : null,
    h("ListItem.Caret"),
  );
// A white card, its padding for an inset list's fills to reach into.
const listCard = (child: Tree, flush = false) =>
  h("div", { className: `rounded-lg border border-neutral-subtle-default bg-surface-neutral ${flush ? "py-2" : "p-4"}` }, child);

// ---- Bleed ----

// A card with a header, then a line of text, what bleeds, and another line, so the edges and the text show.
const bleedCard = (bled: Tree, padding?: string) =>
  h(
    "Card.Root",
    { dividers: true, ...(padding && padding !== "md" ? { padding } : {}) },
    h("Card.Header", null, h("Card.Title", null, "Marketing ads")),
    h(
      "Card.Body",
      { className: "flex flex-col gap-3" },
      h("p", { className: "typography-body-regular text-neutral-normal-default" }, "Spent this month across 12 cards."),
      bled,
      h("p", { className: "typography-body-regular text-neutral-normal-default" }, "Resets on Jan 1."),
    ),
  );
const bleedImage = () =>
  h("Bleed", null, h("div", { style: { height: 96, background: "linear-gradient(135deg, #e7e5e4, #a8a29e)" }, "aria-label": "A map of where the cards were used", role: "img" }));
const bleedBand = () =>
  h("Bleed", { padded: true, className: "bg-surface-subtle py-3 typography-body-regular text-neutral-prominent-default" }, "$48,912.33 available");

const BLEED: Canvas[] = [
  {
    id: "image",
    title: "To the edges",
    description: "Bleed takes an image or a map out to its container's edges, by exactly the container's padding: 24px in a card, 16px in a small one.",
    items: [
      { caption: "md card", width: 360, tree: bleedCard(bleedImage()) },
      { caption: "sm card", width: 360, tree: bleedCard(bleedImage(), "sm") },
    ],
  },
  {
    id: "padded",
    title: "Padded",
    description: "padded keeps the padding inside, so a fill runs to the edges while the text in it stays in line with the header.",
    items: [
      { caption: "md card", width: 360, tree: bleedCard(bleedBand()) },
      { caption: "sm card", width: 360, tree: bleedCard(bleedBand(), "sm") },
    ],
  },
  {
    id: "built-in",
    title: "Parts that bleed on their own",
    description: "A flush List, a Table and a Table toolbar run to the edges of a Card, Dialog, Drawer or Popover without a Bleed around them, their edge text in line with the header.",
    items: [
      { caption: "flush List in a card", width: 360, tree: bleedCard(h("List.Root", { variant: "flush" }, listTx(LIST_TX[0]), listTx(LIST_TX[1]))) },
      { caption: "in a small card", width: 360, tree: bleedCard(h("List.Root", { variant: "flush" }, listTx(LIST_TX[0]), listTx(LIST_TX[1])), "sm") },
    ],
  },
];

const BLEED_CONTROLS = {
  padded: control.boolean(),
  padding: control.enum(["md", "sm"], { default: "md", label: "Card padding" }),
};

function BleedPlayground({ version }: { version: string }) {
  const tree = (p: { padded: boolean; padding: string }) => bleedCard(p.padded ? bleedBand() : bleedImage(), p.padding);
  return (
    <Playground title="Bleed" controls={BLEED_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Bleed playground" items={[{ tree: tree(p), width: 360 }]} />}
    </Playground>
  );
}

// ---- Insets (a foundation) ----

// A small and a regular card side by side, each holding the same content, so the text stays in line
// with the header while what bleeds reaches the edges.
const insetCard = (title: string, padding: string, ...body: Tree[]) =>
  h(
    "Card.Root",
    { dividers: true, ...(padding === "sm" ? { padding: "sm" } : {}) },
    h("Card.Header", null, h("Card.Title", null, title)),
    h("Card.Body", { className: "flex flex-col gap-3" }, ...body),
  );
const insetText = (text: string) => h("p", { className: "typography-body-regular text-neutral-normal-default" }, text);
const insetPair = (title: string, body: () => Tree[]): FrameItem[] => [
  { caption: "md card · 24px", width: 380, tree: insetCard(title, "md", ...body()) },
  { caption: "sm card · 16px", width: 380, tree: insetCard(title, "sm", ...body()) },
];
const insetTable = () =>
  h(
    "Table.Root",
    { "aria-label": "Cards", lines: "single" },
    h("Table.Header", null, h("Table.HeaderCell", null, "Card"), h("Table.HeaderCell", { align: "end" }, "Spent")),
    h(
      "Table.Body",
      null,
      ...[["Marketing ads", "$4,812.20"], ["Office supplies", "$1,204.10"], ["Travel expenses", "$3,398.00"]].map(([card, spent], i) =>
        h("Table.Row", { id: `inset-${i}`, textValue: card }, h("Table.Cell", null, card), h("Table.Cell", { align: "end", numeric: true }, spent)),
      ),
    ),
  );

const INSET: Canvas[] = [
  {
    id: "text",
    title: "Text keeps the inset",
    description: "A container pads its sides by its own inset: 24px in a card, 16px in a small one. Text sits inside it, in line with the header.",
    items: insetPair("Marketing ads", () => [insetText("Spent this month across 12 cards."), insetText("Resets on Jan 1.")]),
  },
  {
    id: "list",
    title: "A flush List bleeds",
    description: "The rows' fills and dividers run to the card's edges; their text keeps the card's inset. Hover a row.",
    items: insetPair("Transactions", () => [h("List.Root", { variant: "flush" }, listTx(LIST_TX[0]), listTx(LIST_TX[1]), listTx(LIST_TX[2]))]),
  },
  {
    id: "table",
    title: "A Table bleeds",
    description: "The rows and the header's rule run to the edges; the first and last columns keep the inset.",
    items: insetPair("Cards", () => [insetTable()]),
  },
  {
    id: "bleed",
    title: "Bleed, for anything else",
    description: "An image or a map in a Bleed touches the edges. A padded Bleed runs its fill to the edges and keeps its text in line.",
    items: insetPair("Marketing ads", () => [insetText("Where the cards were used."), bleedImage(), bleedBand(), insetText("Resets on Jan 1.")]),
  },
  {
    id: "scroll",
    title: "A Scroll area in a Bleed",
    description: "A Scroll area clips what's in it, so it goes in a Bleed: its fades and rows reach the edges, and the List inside keeps its text in line.",
    minHeight: 420,
    items: insetPair("Transactions", () => [
      h("Bleed", null, h("ScrollArea", { fade: true, scrollbar: false, style: { height: 240 } }, h("List.Root", { variant: "flush" }, ...[...LIST_TX, ...LIST_TX_YESTERDAY].map((t) => listTx(t))))),
    ]),
  },
];

const LIST_ITEM: Canvas[] = [
  {
    id: "transaction",
    title: "A transaction",
    description: "A picture, the merchant over what it was, and the amount over what paid it. The whole row opens the transaction.",
    items: [{ width: 380, tree: listTx(LIST_TX[0]) }],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "sm, 40px, for one line; md, 56px, a title over a description; lg, 64px, for what people pick from, like accounts.",
    items: [
      { caption: "sm", width: 380, tree: listSetting("Bell", "Notifications", "Email and push") },
      { caption: "md", width: 380, tree: listTx(LIST_TX[1]) },
      { caption: "lg", width: 380, tree: listAccount(LIST_ACCOUNTS[0], { size: "lg" }) },
    ],
  },
  {
    id: "edges",
    title: "Inset and flush",
    description: "Inset lines the text up with what's around it, its fill reaching 8px past; flush fills edge to edge, the text 24px in. Hover a row.",
    items: [
      { caption: "inset", width: 380, tree: listCard(h("List.Root", null, listTx(LIST_TX[0]), listTx(LIST_TX[1]))) },
      { caption: "flush", width: 380, tree: listCard(h("List.Root", { variant: "flush" }, listTx(LIST_TX[0]), listTx(LIST_TX[1])), true) },
    ],
  },
  {
    id: "leading",
    title: "Before the text",
    description: "An Avatar, an Entity icon or a plain icon, centered in a slot as wide as the size's avatar, so the titles line up.",
    items: [
      {
        width: 380,
        tree: h(
          "List.Root",
          null,
          h("ListItem.Root", null, h("ListItem.Leading", { avatar: { name: "Maya Chen" } }), h("ListItem.Content", null, h("ListItem.Title", null, "Maya Chen"), h("ListItem.Description", null, "Admin"))),
          h(
            "ListItem.Root",
            null,
            h("ListItem.Leading", { entityIcon: { type: "card", variant: "virtual" } }),
            h("ListItem.Content", null, h("ListItem.Title", null, "Marketing tools"), h("ListItem.Description", null, "Virtual card · 4021")),
          ),
          h("ListItem.Root", null, h("ListItem.Leading", { icon: icon("Bank") }), h("ListItem.Content", null, h("ListItem.Title", null, "Wire to Northwind"), h("ListItem.Description", null, "Scheduled for Dec 22"))),
        ),
      },
    ],
  },
  {
    id: "clickable",
    title: "Clickable",
    description: "One button over the whole row: a fill on hover and press, and the focus ring. Selected for the one that's open; a caret for one that goes deeper.",
    items: [
      { caption: "button", width: 380, tree: listTx(LIST_TX[0]) },
      { caption: "selected", width: 380, tree: listTx(LIST_TX[1], { onClick: noop(), isSelected: true }) },
      { caption: "with a caret", width: 380, tree: listSetting("CreditCard", "Card settings", "3 cards") },
      { caption: "disabled", width: 380, tree: listTx(LIST_TX[2], { onClick: noop(), disabled: true }) },
      { caption: "static", width: 380, tree: listTx(LIST_TX[3], null) },
    ],
  },
  {
    id: "colors",
    title: "Colors",
    description: "Neutral by default. Muted for what's inactive; a status color on a title or a value only for what it means.",
    items: [
      {
        width: 380,
        tree: h(
          "List.Root",
          null,
          listTx({ merchant: "Stripe", kind: "Deposit", amount: "+$48,000.00", method: "Operating · 0093", color: "success" }),
          listTx({ merchant: "Cashback correction", kind: "Secured card", amount: "−$120.00", method: "Recalculated Sep", color: "danger" }),
          h(
            "ListItem.Root",
            null,
            h("ListItem.Leading", { entityIcon: { type: "card", state: "paused" } }),
            h("ListItem.Content", null, h("ListItem.Title", { color: "muted" }, "Travel card"), h("ListItem.Description", null, "Paused · 7730")),
            h("ListItem.Trailing", null, h("Badge", { color: "warning", size: "xs" }, "Needs receipt")),
          ),
        ),
      },
    ],
  },
  {
    id: "description-pictures",
    title: "Pictures in the second line",
    description: "Either second line can start with an icon or an Entity icon, sized to the line, like a card's art before its name or a bank before ACH. The text is cut before it is.",
    items: [
      {
        width: 400,
        tree: h(
          "List.Root",
          null,
          h(
            "ListItem.Root",
            { onClick: noop() },
            h("ListItem.Leading", { avatar: { name: "Figma" } }),
            h("ListItem.Content", null, h("ListItem.Title", null, "Figma"), h("ListItem.Description", { icon: icon("CreditCard") }, "Card spend")),
            h("ListItem.Trailing", null, h("ListItem.Value", null, "-$14,250.00"), h("ListItem.Description", { entityIcon: { type: "card", variant: "black" } }, "Operations · 4821")),
          ),
          h(
            "ListItem.Root",
            { onClick: noop() },
            h("ListItem.Leading", { avatar: { name: "Northwind Office Supply" } }),
            h("ListItem.Content", null, h("ListItem.Title", null, "Northwind Office Supply"), h("ListItem.Description", { entityIcon: { type: "account", color: "info" } }, "From Payroll")),
            h("ListItem.Trailing", null, h("ListItem.Value", null, "-$842.10"), h("ListItem.Description", { icon: icon("Bank") }, "ACH")),
          ),
        ),
      },
    ],
  },
  {
    id: "flags",
    title: "Flags after the title",
    description: "Small icons right after the title that say something about the row, like a missing memo, in the warning color by default. The title is cut before they are. Each is a button, so it can open a Hover card.",
    items: [
      {
        width: 400,
        tree: h(
          "List.Root",
          null,
          h(
            "ListItem.Root",
            { onClick: noop() },
            h("ListItem.Leading", { avatar: { name: "Figma" } }),
            h("ListItem.Content", null, h("ListItem.Title", { flags: h("ListItem.Flag", { label: "Missing receipt" }) }, "Figma"), h("ListItem.Description", null, "Card spend")),
            h("ListItem.Trailing", null, h("ListItem.Value", null, "$14,250.00"), h("ListItem.Description", null, "Operations · 4821")),
          ),
          h(
            "ListItem.Root",
            { onClick: noop() },
            h("ListItem.Leading", { avatar: { name: "Amazon Web Services" } }),
            h(
              "ListItem.Content",
              null,
              h("ListItem.Title", { flags: [h("ListItem.Flag", { label: "Missing memo" }), h("ListItem.Flag", { label: "Out of policy", color: "danger", icon: icon("Prohibit") })] }, "Amazon Web Services"),
              h("ListItem.Description", null, "Card spend"),
            ),
            h("ListItem.Trailing", null, h("ListItem.Value", null, "$3,912.44"), h("ListItem.Description", null, "Engineering · 1102")),
          ),
        ),
      },
    ],
  },
  {
    id: "actions",
    title: "Actions at the end",
    description: "Controls raised over the row's button, so they take their own clicks. Tab reaches the row, then each control.",
    items: [
      {
        width: 400,
        tree: h(
          "List.Root",
          null,
          listTx(LIST_TX[0], { onClick: noop() }, [h("ListItem.Actions", null, h("IconButton", { icon: icon("DotsThree"), label: "More actions for Figma" }))]),
          h(
            "ListItem.Root",
            { onClick: noop() },
            h("ListItem.Leading", { entityIcon: { type: "card", variant: "virtual" } }),
            h("ListItem.Content", null, h("ListItem.Title", null, "Marketing tools"), h("ListItem.Description", null, "$2,000 a month")),
            h("ListItem.Actions", null, h("Switch.Root", null, h("Switch.Control", { "aria-label": "Card on", defaultChecked: true }))),
          ),
        ),
      },
    ],
  },
  {
    id: "truncation",
    title: "Long text",
    description: "The title and description cut with an ellipsis, the full text on hover; the value at the end never does.",
    items: [{ width: 280, tree: listTx({ merchant: "Northwind Office Supply and Furniture Co.", kind: "Bill payment · Invoice 2291 · December", amount: "$12,842.10", method: "ACH · Operating" }) }],
  },
  {
    id: "in-a-card",
    title: "In a card",
    description: "One item on its own, in a card's body. Flush, with no body, the whole card is the row: its fill and its click reach the card's edges.",
    items: [
      {
        caption: "in the body",
        width: 380,
        tree: h(
          "Card.Root",
          { padding: "sm" },
          h(
            "Card.Body",
            null,
            h(
              "ListItem.Root",
              null,
              h("ListItem.Leading", { entityIcon: { type: "account", color: "info" } }),
              h("ListItem.Content", null, h("ListItem.Title", null, "Chase Business Checking"), h("ListItem.Description", null, "Linked for ACH · 6620")),
              h("ListItem.Trailing", null, h("Badge", { color: "success", size: "xs" }, "Connected")),
            ),
          ),
        ),
      },
      {
        caption: "the whole card",
        width: 380,
        tree: h(
          "Card.Root",
          null,
          h(
            "ListItem.Root",
            { variant: "flush", onClick: noop() },
            h("ListItem.Leading", { entityIcon: { type: "card", variant: "virtual" } }),
            h("ListItem.Content", null, h("ListItem.Title", null, "Operations · 4821"), h("ListItem.Description", null, "$14,250.00 of $20,000.00 this month")),
            h("ListItem.Caret"),
          ),
        ),
      },
    ],
  },
];

const CHOICE_PAY = [
  { value: "ach", icon: "Bank", title: "ACH", description: "1 to 3 business days, no fee", trailing: "Free" },
  { value: "same-day", icon: "Lightning", title: "Same-day ACH", description: "Arrives today if sent by 2 pm ET", trailing: "$1.00" },
  { value: "wire", icon: "Globe", title: "Wire", description: "Arrives in hours, a $15 fee", trailing: "$15.00" },
];
const CHOICE_NOTIFY = [
  { value: "declines", icon: "Prohibit", title: "Declined transactions", description: "Right away, by email and push" },
  { value: "large", icon: "CurrencyDollar", title: "Spend over $10,000", description: "Right away, by push" },
  { value: "weekly", icon: "CalendarBlank", title: "Weekly summary", description: "Mondays, by email" },
];
type ChoiceOption = { value: string; icon?: string; title: string; description?: string; trailing?: string };
const choiceItem = (o: ChoiceOption, itemProps: Record<string, PropValue> = {}) =>
  h(
    "Choicebox.Item",
    {
      value: o.value,
      ...(o.icon ? { icon: icon(o.icon) } : {}),
      title: o.title,
      ...(o.description ? { description: o.description } : {}),
      ...(o.trailing ? { trailing: o.trailing } : {}),
      ...itemProps,
    },
  );

const CHOICEBOX: Canvas[] = [
  {
    id: "pay-with",
    title: "Pick one",
    description: "How to pay a bill: each way with what it costs and how long it takes. Arrow keys move between the cards and pick.",
    items: [{ width: 420, tree: h("Choicebox.Root", { label: "Pay with", defaultValue: "ach" }, ...CHOICE_PAY.map((o) => choiceItem(o))) }],
  },
  {
    id: "notify",
    title: "Pick any",
    description: "Type checkbox: any number of cards, its value a list. Tab moves to each card and Space toggles it.",
    items: [{ width: 420, tree: h("Choicebox.Root", { type: "checkbox", label: "Notify me about", defaultValue: ["declines", "weekly"] }, ...CHOICE_NOTIFY.map((o) => choiceItem(o))) }],
  },
  {
    id: "layouts",
    title: "Column and row",
    description: "Column, the default, for longer descriptions; row for short options, each card as wide as the next and at least 176px, wrapping onto the next line when they don't fit.",
    items: [
      {
        caption: "row",
        width: 520,
        tree: h(
          "Choicebox.Root",
          { label: "Card type", defaultValue: "virtual", layout: "row" },
          choiceItem({ value: "virtual", icon: "DeviceMobile", title: "Virtual", description: "Ready right away" }),
          choiceItem({ value: "physical", icon: "CreditCard", title: "Physical", description: "Ships in 5 to 7 days" }),
        ),
      },
      {
        caption: "row, wrapping",
        width: 520,
        tree: h(
          "Choicebox.Root",
          { type: "checkbox", label: "Spend categories", defaultValue: ["travel", "software"], layout: "row" },
          ...[
            ["travel", "AirplaneTilt", "Travel"],
            ["meals", "ForkKnife", "Meals"],
            ["software", "Code", "Software"],
            ["ads", "Megaphone", "Advertising"],
            ["office", "Buildings", "Office"],
            ["fuel", "GasPump", "Fuel"],
          ].map(([value, i, title]) => choiceItem({ value, icon: i, title })),
        ),
      },
    ],
  },
  {
    id: "control-start",
    title: "Control at the start",
    description: "controlPosition start puts the radio or box before the picture, like a checklist. The end, the default, keeps the titles lined up with what's around the group.",
    items: [{ width: 420, tree: h("Choicebox.Root", { label: "Pay with", defaultValue: "ach", controlPosition: "start" }, ...CHOICE_PAY.map((o) => choiceItem(o))) }],
  },
  {
    id: "approvers",
    title: "People, with a badge or a count",
    description: "An Avatar before the text; at the end a Badge for a role, or a Counter for how many requests are waiting on them.",
    items: [
      {
        width: 420,
        tree: h(
          "Choicebox.Root",
          { type: "checkbox", label: "Approvers", defaultValue: ["maya"] },
          ...[
            { value: "maya", name: "Maya Chen", role: "Finance lead", end: h("Badge", { color: "neutral", size: "xs" }, "Admin") },
            { value: "jon", name: "Jon Ortiz", role: "Operations", end: h("Counter", { color: "accent" }, "4") },
            { value: "priya", name: "Priya Shah", role: "Engineering", end: h("Counter", null, "0") },
          ].map((o) =>
            h("Choicebox.Item", { value: o.value, avatar: { name: o.name }, title: o.name, description: o.role, trailing: o.end }),
          ),
        ),
      },
    ],
  },
  {
    id: "accounts",
    title: "Accounts to pay from",
    description: "An Entity icon before the text and the balance at the end, like List item's accounts.",
    items: [
      {
        width: 420,
        tree: h(
          "Choicebox.Root",
          { label: "Pay from", defaultValue: "Operating" },
          ...LIST_ACCOUNTS.map((a) =>
            h("Choicebox.Item", { value: a.name, entityIcon: { type: "account", color: a.color }, title: a.name, description: a.detail, trailing: a.balance }),
          ),
        ),
      },
    ],
  },
  {
    id: "disabled",
    title: "Disabled",
    description: "One card off, with why in its description; or the whole group, with disabled on the root.",
    items: [
      {
        caption: "one card",
        width: 420,
        tree: h(
          "Choicebox.Root",
          { label: "Pay with", defaultValue: "ach" },
          choiceItem(CHOICE_PAY[0]),
          choiceItem({ ...CHOICE_PAY[2], description: "Not set up for this vendor" }, { disabled: true }),
        ),
      },
      {
        caption: "the group",
        width: 420,
        tree: h("Choicebox.Root", { label: "Pay with", defaultValue: "ach", disabled: true }, choiceItem(CHOICE_PAY[0]), choiceItem(CHOICE_PAY[2])),
      },
    ],
  },
];

const LIST: Canvas[] = [
  {
    id: "grouped",
    title: "By day",
    description: "Recent transactions under a header for each day, with the day's total at its end.",
    items: [
      {
        width: 400,
        tree: h(
          "List.Root",
          null,
          h("List.Group", { title: "Today", meta: "$18,162.54" }, ...LIST_TX.map((t) => listTx(t))),
          h("List.Group", { title: "December 20, 2026", meta: "$1,302.95" }, ...LIST_TX_YESTERDAY.map((t) => listTx(t))),
        ),
      },
    ],
  },
  {
    id: "date-dividers",
    title: "Date dividers",
    description: "pill makes each header a date divider, as in Table: a neutral Badge, like the days in Slash's transactions. Every group in a list takes it, or none.",
    items: [
      {
        width: 400,
        tree: h(
          "List.Root",
          null,
          h("List.Group", { title: "Dec 21, 2026", pill: true }, ...LIST_TX.slice(0, 2).map((t) => listTx(t))),
          h("List.Group", { title: "Dec 20, 2026", pill: true }, ...LIST_TX_YESTERDAY.map((t) => listTx(t))),
        ),
      },
    ],
  },
  {
    id: "long",
    title: "A long list that scrolls",
    description: "A week of transactions under date dividers, in a Scroll area of fixed height with fade and no scrollbar. Each day's divider sticks to the top and floats over the rows; the next one slides over it, as in Table. Scroll it.",
    items: [
      {
        width: 400,
        tree: listCard(
          h(
            "ScrollArea",
            { fade: true, scrollbar: false, style: { height: 360 } },
            h(
              "List.Root",
              { variant: "flush" },
              ...LIST_LONG_DAYS.map((day, d) =>
                h("List.Group", { title: day, pill: true }, ...[...LIST_TX, ...LIST_TX_YESTERDAY].filter((_, i) => (i + d) % 2 === 0).map((t) => listTx(t))),
              ),
            ),
          ),
          true,
        ),
      },
    ],
  },
  {
    id: "dividers",
    title: "Dividers",
    description: "A line under each item but the last, in line with the text. For sm rows and dense lists.",
    items: [
      {
        width: 380,
        tree: h(
          "List.Root",
          { size: "sm", dividers: true },
          listSetting("Bell", "Notifications", "Email and push"),
          listSetting("ShieldCheck", "Security", "2FA on"),
          listSetting("Users", "Team", "12 people"),
          listSetting("Plugs", "Integrations", "QuickBooks"),
        ),
      },
    ],
  },
  {
    id: "accounts",
    title: "Accounts to pick from",
    description: "lg rows, for what people pick from. The picked one in a neutral fill.",
    items: [{ width: 400, tree: h("List.Root", { size: "lg" }, listAccount(LIST_ACCOUNTS[0], { isSelected: true }), listAccount(LIST_ACCOUNTS[1]), listAccount(LIST_ACCOUNTS[2])) }],
  },
  {
    id: "in-a-card",
    title: "Flush, in a card",
    description: "A list that fills a card edge to edge: square fills, the text and headers 24px in.",
    items: [
      {
        width: 420,
        tree: listCard(h("List.Root", { variant: "flush" }, h("List.Group", { title: "Today" }, ...LIST_TX.slice(0, 3).map((t) => listTx(t)))), true),
      },
    ],
  },
  {
    id: "empty",
    title: "Nothing to list",
    description: "An Empty state in the list's place, saying what would be here.",
    items: [{ width: 400, tree: listCard(emptyState({ description: true })) }],
  },
];

const text = (child: Tree) => h("div", { className: "typography-body-medium text-neutral-prominent-default" }, child);
const FILE = "northwind-office-supply-invoice-2291-december.pdf";
const TRUNCATE: Canvas[] = [
  {
    id: "positions",
    title: "Positions",
    description: "Cut at the end for text read from the start, the middle for a file name, the start for text known by its end. Each fills the width it has; hover for the full text.",
    items: [
      { caption: "end", width: 220, tree: text(h("Truncate", null, FILE)) },
      { caption: "middle", width: 220, tree: text(h("Truncate", { position: "middle" }, FILE)) },
      { caption: "start", width: 220, tree: text(h("Truncate", { position: "start" }, FILE)) },
      { caption: "fits", width: 220, tree: text(h("Truncate", { position: "middle" }, "invoice-2291.pdf")) },
    ],
  },
  {
    id: "kept",
    title: "Kept characters",
    description: "Characters at either side that always show, the rest filling the width; or, with fill off, only them, whatever the width.",
    items: [
      { caption: "keepEnd 4", width: 140, tree: text(h("Truncate", { keepEnd: 4 }, "Operations and travel card · 4821")) },
      { caption: "keepStart 4 · keepEnd 4", width: 110, tree: text(h("Truncate", { keepStart: 4, keepEnd: 4 }, "txn_8KQ2M4XR7TW9")) },
      { caption: "fill off", width: 140, tree: text(h("Truncate", { keepStart: 6, keepEnd: 4, fill: false }, "txn_8KQ2M4XR7TW9")) },
    ],
  },
  {
    id: "in-a-description-list",
    title: "In a description list",
    description: "A Truncate in a value: the label column stays put, and the value cuts where it reads best.",
    items: [
      {
        width: 320,
        tree: h(
          "DescriptionList.Root",
          { dividers: true },
          detail("Receipt", h("Truncate", { position: "middle" }, FILE)),
          detail("Card", h("Truncate", { keepEnd: 4 }, "Operations and travel card · 4821")),
          detail("Transaction ID", h("DescriptionList.Action", { copy: "txn_8KQ2M4XR7TW9", label: "Copy transaction ID" }, h("Truncate", { keepStart: 6, keepEnd: 4, fill: false }, "txn_8KQ2M4XR7TW9"))),
        ),
      },
    ],
  },
];

// Moments before now, worked out when the page loads, so relative steps show as they would. Now is
// rounded down to the minute, so the server and the browser write the same numbers in the code.
const MIN = 60_000;
const NOW = Math.floor(Date.now() / MIN) * MIN;
const ago = (ms: number) => NOW - ms;
const STAMP = new Date(2026, 11, 17, 14, 30, 15).getTime();
const TIMESTAMP: Canvas[] = [
  {
    id: "formats",
    title: "Formats",
    description: "The default for everything, with the time or without it; accounting's MM/DD/YYYY in even-width figures, without the time unless asked.",
    items: [
      { caption: "default", tree: text(h("Timestamp", { date: STAMP })) },
      { caption: "default · time off", tree: text(h("Timestamp", { date: STAMP, time: false })) },
      { caption: "accounting", tree: text(h("Timestamp", { date: STAMP, format: "accounting" })) },
      { caption: "accounting · time", tree: text(h("Timestamp", { date: STAMP, format: "accounting", time: true })) },
    ],
  },
  {
    id: "relative",
    title: "Relative",
    description: "Minutes, hours and days, then the date from 3 days on. Hover or Tab to one for its exact time.",
    items: [
      { caption: "under a minute", tree: text(h("Timestamp", { date: ago(0), relative: true })) },
      { caption: "minutes", tree: text(h("Timestamp", { date: ago(5 * MIN), relative: true })) },
      { caption: "hours", tree: text(h("Timestamp", { date: ago(3 * 60 * MIN), relative: true })) },
      { caption: "days", tree: text(h("Timestamp", { date: ago(2 * 24 * 60 * MIN), relative: true })) },
      { caption: "3 days on", tree: text(h("Timestamp", { date: ago(5 * 24 * 60 * MIN), relative: true })) },
      { caption: "in the future", tree: text(h("Timestamp", { date: ago(-2 * 60 * MIN - MIN), relative: true })) },
    ],
  },
  {
    id: "in-a-description-list",
    title: "In a description list",
    description: "A bill's dates: when it was created, relative; when it's due, a day; when it posted to the ledger, for accounting.",
    items: [
      {
        width: 360,
        tree: h(
          "DescriptionList.Root",
          { dividers: true },
          detail("Created", h("Timestamp", { date: ago(42 * MIN), relative: true })),
          detail("Due", h("Timestamp", { date: STAMP, time: false })),
          detail("Posted", h("Timestamp", { date: STAMP, format: "accounting" })),
        ),
      },
    ],
  },
];

// A sentence with chips in it, in a text style: chips take the text's size.
const sentence = (style: string, ...children: Tree[]) => h("p", { className: `${style} text-neutral-normal-default`, style: { margin: 0, maxWidth: 440 } }, ...children);
// A message: body text on a 24px line, so a 20px Badge in it has room above and below.
const message = (...children: Tree[]) => h("p", { className: "typography-body-regular text-neutral-normal-default", style: { margin: 0, maxWidth: 440, lineHeight: "24px" } }, ...children);
const chip = (props: Record<string, PropValue> | null, label: string) => h("InlineChip", props, label);
const cardChip = (props: Record<string, PropValue> = {}) => chip({ leftSlot: h("EntityIcon", { type: "card", variant: "gold" }), ...props }, "Operations · 4821");
const personChip = (props: Record<string, PropValue> = {}) => chip({ leftSlot: h("Avatar", { name: "Maya Chen", src: MOCK_PHOTO }), ...props }, "Maya Chen");
const chipPreview = h(
  "div",
  { style: { display: "flex", flexDirection: "column", gap: 4 } },
  h("span", { className: "typography-body-medium text-neutral-prominent-default" }, "Operations · 4821"),
  h("span", null, "Gold card, Maya Chen. $1,240.18 of $5,000 this month."),
  h("Badge", { color: "success", size: "xs" }, "Active"),
);
const filledChip = (make: (props?: Record<string, PropValue>) => Tree, props: Record<string, PropValue> = {}) => make({ variant: "filled", ...props });
const INLINE_CHIP: Canvas[] = [
  {
    id: "variants",
    title: "Variants",
    description: "Text, the default, in running text: the picture and the name in medium, underlined on hover when it acts. Filled in a prompt, where it's one piece to select and remove.",
    items: [
      { caption: "text", tree: sentence("typography-body-regular", "I paused ", cardChip({ href: "#card" }), " for ", personChip(), ".") },
      { caption: "filled", tree: sentence("typography-body-regular", "I paused ", filledChip(cardChip, { href: "#card" }), " for ", filledChip(personChip), ".") },
    ],
  },
  {
    id: "things",
    title: "Things",
    description: "A card, an account, a merchant, a person, a token: each with its picture at the text's size, or just its name.",
    items: [
      { caption: "card", tree: cardChip() },
      { caption: "account", tree: chip({ leftSlot: h("EntityIcon", { type: "account" }) }, "Operating") },
      { caption: "merchant", tree: chip({ leftSlot: h("Avatar", { name: "Northwind Supply" }) }, "Northwind Supply") },
      { caption: "person", tree: personChip() },
      { caption: "token", tree: chip({ leftSlot: h("CryptoIcon", { name: "usdc" }) }, "USDC") },
      { caption: "name only", tree: chip(null, "Q4 travel policy") },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    description: "A name to read; a link to the thing; a button that does something with it; a preview on hover and focus. Tab reaches the last three. On hover, text underlines what acts; filled darkens.",
    items: [
      { caption: "none", tree: cardChip() },
      { caption: "href", tree: cardChip({ href: "#card" }) },
      { caption: "onClick", tree: cardChip({ onClick: noop() }) },
      { caption: "preview", tree: cardChip({ href: "#card", preview: chipPreview }) },
      { caption: "filled · href", tree: filledChip(cardChip, { href: "#card" }) },
      { caption: "filled · preview", tree: filledChip(cardChip, { href: "#card", preview: chipPreview }) },
    ],
    minHeight: 200,
  },
  {
    id: "states",
    title: "States",
    description: "Selected and removable, filled only, in a prompt; unavailable when the thing is gone, with nothing to click.",
    items: [
      { caption: "filled · selected", tree: filledChip(personChip, { selected: true }) },
      { caption: "filled · removable", tree: filledChip(personChip, { removable: true, onRemove: noop() }) },
      { caption: "filled · selected · removable", tree: filledChip(personChip, { selected: true, removable: true, onRemove: noop() }) },
      { caption: "unavailable", tree: cardChip({ unavailable: true, href: "#card" }) },
      { caption: "filled · unavailable", tree: filledChip(cardChip, { unavailable: true, href: "#card" }) },
    ],
  },
  {
    id: "text-sizes",
    title: "Text sizes",
    description: "No size of its own: it takes the text's, and the line keeps its height. Caption, body and title.",
    items: [
      {
        tree: h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 16 } },
          ...["typography-caption-regular", "typography-body-regular", "typography-title-regular"].map((style) =>
            sentence(style, "Spent on ", cardChip({ href: "#card" }), " by ", personChip(), " yesterday."),
          ),
        ),
      },
    ],
  },
  {
    id: "in-a-message",
    title: "In an agent's message",
    description: "Text chips for the things, a Badge for the state, so the message still reads as a sentence. Body text on a 24px line, so the Badge has room. The lines wrap between chips, never inside one.",
    layout: "fill",
    minHeight: 200,
    items: [
      {
        tree: message(
          "I paused ",
          cardChip({ href: "#card", preview: chipPreview }),
          " after three declined charges at ",
          chip({ leftSlot: h("Avatar", { name: "Northwind Supply" }), href: "#merchant" }, "Northwind Supply"),
          ". It's ",
          h("Badge", { color: "warning", size: "xs" }, "Paused"),
          " until ",
          personChip({ href: "#person" }),
          " approves it. The card it replaced, ",
          chip({ leftSlot: h("EntityIcon", { type: "card", variant: "gold" }), unavailable: true }, "Operations · 1093"),
          ", is closed.",
        ),
      },
    ],
  },
  {
    id: "in-a-prompt",
    title: "In a prompt",
    description: "Filled chips in what someone's writing to the agent: each one piece, selected before Backspace removes it.",
    layout: "fill",
    items: [
      {
        tree: h(
          "div",
          { className: "rounded-md border border-neutral-normal-default bg-surface-neutral p-3", style: { maxWidth: 440 } },
          sentence(
            "typography-body-regular",
            "Raise the limit on ",
            filledChip(cardChip),
            " to $8,000 and tell ",
            filledChip(personChip, { selected: true }),
            ".",
          ),
        ),
      },
    ],
  },
];

const CARD_ARTS = ["virtual", "black", "gold", "silver", "partner"] as const;
const named = (picture: Tree, name: string) =>
  h("span", { className: "typography-body-medium text-neutral-prominent-default", style: { display: "inline-flex", alignItems: "center", gap: 8 } }, picture, name);

const ENTITY_ICON: Canvas[] = [
  {
    id: "cards",
    title: "Cards",
    description: "Each card's art, active, with the network's mark. Virtual for a virtual card, black for a physical one.",
    items: CARD_ARTS.map((variant) => ({ caption: variant, tree: h("EntityIcon", { type: "card", variant: variant === "virtual" ? undefined : variant }) })),
  },
  {
    id: "paused",
    title: "Paused",
    description: "A paused or closed card: its art fades and a pause sign takes the mark's place.",
    items: CARD_ARTS.map((variant) => ({ caption: variant, tree: h("EntityIcon", { type: "card", variant: variant === "virtual" ? undefined : variant, state: "paused" }) })),
  },
  {
    id: "groups-and-accounts",
    title: "Card groups and accounts",
    description: "In a text color with a soft light from the top left, like the black card: prominent when active or selected, subtle when not.",
    items: [
      { caption: "card-group · active", tree: h("EntityIcon", { type: "card-group" }) },
      { caption: "card-group · disabled", tree: h("EntityIcon", { type: "card-group", state: "disabled" }) },
      { caption: "account · selected", tree: h("EntityIcon", { type: "account" }) },
      { caption: "account · unselected", tree: h("EntityIcon", { type: "account", state: "unselected" }) },
    ],
  },
  {
    id: "colors",
    title: "Colors and tones",
    description: "Any color family, in the three text tones: subtle, normal and prominent, the default.",
    items: (["neutral", "accent", "info", "success", "warning", "danger"] as const).map((color) => ({
      caption: color,
      tree: h(
        "div",
        { style: { display: "flex", gap: 8, alignItems: "center" } },
        ...(["subtle", "normal", "prominent"] as const).flatMap((tone) => [
          h("EntityIcon", { type: "account", color: color === "neutral" ? undefined : color, tone: tone === "prominent" ? undefined : tone, size: "lg" }),
        ]),
        ...(["subtle", "normal", "prominent"] as const).map((tone) => h("EntityIcon", { type: "card-group", color: color === "neutral" ? undefined : color, tone: tone === "prominent" ? undefined : tone, size: "lg" })),
      ),
    })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "16, 22 and 32px wide. Beside a name that says the same, it's hidden from screen readers.",
    items: (["sm", "md", "lg"] as const).map((size) => ({
      caption: size,
      tree: h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 8 } },
        named(h("EntityIcon", { type: "card", variant: "gold", size: size === "md" ? undefined : size, "aria-hidden": true }), "Operations card · 4821"),
        named(h("EntityIcon", { type: "card-group", size: size === "md" ? undefined : size, "aria-hidden": true }), "Marketing"),
        named(h("EntityIcon", { type: "account", size: size === "md" ? undefined : size, "aria-hidden": true }), "Payroll account"),
      ),
    })),
  },
];

type PageHeaderParts = { title?: string; icon?: boolean; actions?: boolean; tabs?: boolean };

const pageHeader = ({ title = "Action center", icon: withIcon = true, actions = false, tabs: withTabs = false }: PageHeaderParts) =>
  h(
    "PageHeader.Root",
    null,
    h(
      "PageHeader.Bar",
      null,
      h("PageHeader.Title", withIcon ? { icon: icon("Tray") } : null, title),
      actions ? h("PageHeader.Actions", null, h("Button", { variant: "solid-neutral" }, "Export"), h("Button", { variant: "solid-cta" }, h("Button.Icon", { icon: icon("Plus") }), "New request")) : null,
    ),
    withTabs ? h("PageHeader.Tabs", null, tabs()) : null,
  );

const aggregations = () =>
  h(
    "Aggregations.Root",
    null,
    h("Aggregations.Item", { value: "$65,162.33", label: "to approve" }),
    h("Aggregations.Item", { value: "3", label: "requests" }),
    h("Aggregations.Item", { value: "1", label: "overdue" }),
  );

type TableToolbarParts = { aggregations?: boolean; filters?: boolean; sort?: boolean };

const tableToolbar = ({ aggregations: withAggregations = true, filters = true, sort = true }: TableToolbarParts = {}) =>
  h(
    "TableToolbar.Root",
    null,
    withAggregations ? aggregations() : null,
    filters || sort
      ? h(
          "TableToolbar.Filters",
          null,
          ...(filters
            ? [h("FilterPill.Search", { label: "Search" }), h("FilterPill.Date", null), h("FilterPill", { label: "Type", icon: icon("ListBullets"), multiple: true, options: REQUEST_TYPES })]
            : []),
          sort ? h("TableToolbar.Actions", null, h("FilterPill.Sort", { label: "Sort by", options: SORTS, defaultValue: "newest" })) : null,
        )
      : null,
  );

const PAGE_HEADER: Canvas[] = [
  {
    id: "default",
    title: "Tabs",
    description: "The Action center's header: the title, then its tabs with counts. The bar tucks in over them, and the tabs draw the rule.",
    layout: "fill",
    items: [{ tree: pageHeader({ tabs: true }) }],
  },
  {
    id: "title",
    title: "Title and actions",
    description: "The page's icon in Slash's box, its name, and its actions at the end, the main one last. Alone, the bar draws the rule.",
    layout: "fill",
    items: [{ tree: pageHeader({ title: "Bills", actions: true }) }],
  },
  {
    id: "breadcrumbs",
    title: "Breadcrumbs",
    description: "A page inside another: Breadcrumbs take the title's place, the first crumb with the icon box.",
    layout: "fill",
    items: [
      {
        tree: h(
          "PageHeader.Root",
          null,
          h(
            "PageHeader.Bar",
            null,
            breadcrumbs(),
            h("PageHeader.Actions", null, h("Button", { variant: "solid-neutral" }, "Freeze group"), h("Button", { variant: "solid-cta" }, h("Button.Icon", { icon: icon("Plus") }), "New card")),
          ),
        ),
      },
    ],
  },
];

const TABLE_TOOLBAR: Canvas[] = [
  {
    id: "default",
    title: "Over its table",
    description: "The Action center's list: aggregations, then search, filters and a sort, right over the table they belong to. The toolbar's sides line up with the table's first column.",
    layout: "fill",
    minHeight: 420,
    items: [{ tree: h("div", null, pageHeader({ actions: true, tabs: true }), tableToolbar(), table()) }],
  },
  {
    id: "filters",
    title: "Filters only",
    description: "A list without figures to sum up: the filter row alone.",
    layout: "fill",
    minHeight: 300,
    items: [{ tree: tableToolbar({ aggregations: false }) }],
  },
  {
    id: "aggregations",
    title: "Aggregations only",
    description: "A short list with nothing to filter: the figures alone.",
    layout: "fill",
    items: [{ tree: tableToolbar({ filters: false, sort: false }) }],
  },
];

const AGGREGATIONS: Canvas[] = [
  {
    id: "default",
    title: "Figures",
    description: "What the list holds once it's filtered, each figure with what it counts, a dot between two.",
    items: [{ tree: aggregations() }],
  },
  {
    id: "progress",
    title: "With a progress circle",
    description: "A figure that's a part of a whole takes a small progress circle before it, and comes first.",
    items: [
      {
        tree: h(
          "Aggregations.Root",
          null,
          h("Aggregations.Item", { progressCircle: { value: 3, max: 7 }, value: "3 of 7", label: "approved" }),
          h("Aggregations.Item", { value: "7", label: "bills" }),
          h("Aggregations.Item", { value: "$65,162.33", label: "to approve" }),
        ),
      },
    ],
  },
  {
    id: "leading",
    title: "Something else before a figure",
    description: "Leading takes anything, like an avatar for whose figure it is, 8px from the figure.",
    items: [
      {
        tree: h(
          "Aggregations.Root",
          null,
          h("Aggregations.Item", { leading: h("Avatar", { name: "Maya Chen", size: "xs" }), value: "$12,400.00", label: "Maya's to approve" }),
          h("Aggregations.Item", { value: "4", label: "bills" }),
        ),
      },
    ],
  },
  {
    id: "wrap",
    title: "Wrapping",
    description: "Figures that run out of room go on to a second line.",
    items: [
      {
        tree: h(
          "Aggregations.Root",
          null,
          h("Aggregations.Item", { value: "870", label: "count" }),
          h("Aggregations.Item", { value: "$12,387,075.69", label: "money in" }),
          h("Aggregations.Item", { value: "-$6,340,915.81", label: "money out" }),
          h("Aggregations.Item", { value: "$6,046,159.88", label: "net change" }),
        ),
        width: 360,
      },
    ],
  },
];

const ACCOUNTS = [
  { value: "platinum", name: "Platinum Holdings" },
  { value: "media", name: "Platinum Media LLC" },
  { value: "studios", name: "Platinum Studios Inc." },
];

const sidebar = (rootProps: Record<string, PropValue> | null = null) =>
  h(
    "Sidebar.Root",
    rootProps,
    h(
      "Sidebar.Header",
      null,
      h("Sidebar.AccountSwitcher", { accounts: ACCOUNTS, defaultValue: "platinum", user: { name: "Maya Chen", email: "maya@platinum.co" } }),
      h("Sidebar.CollapseButton"),
    ),
    h(
      "Sidebar.Nav",
      null,
      h("Sidebar.Section", null, h("Sidebar.Item", { href: "#home", icon: icon("House") }, "Home")),
      h(
        "Sidebar.Section",
        null,
        h("Sidebar.Item", { href: "#action-center", icon: icon("Tray"), count: 3, active: true }, "Action center"),
        h("Sidebar.Item", { href: "#cards", icon: icon("CreditCard") }, "Cards"),
        h("Sidebar.Item", { href: "#transactions", icon: icon("ArrowsLeftRight") }, "Transactions"),
        h(
          "Sidebar.Group",
          { icon: icon("Money"), label: "Payables", defaultOpen: true },
          h("Sidebar.Item", { href: "#payments", count: 2 }, "Payments"),
          h("Sidebar.Item", { href: "#bills" }, "Bills"),
          h("Sidebar.Item", { href: "#recipients" }, "Recipients"),
        ),
        h(
          "Sidebar.Group",
          { icon: icon("UserCircle"), label: "Accounts" },
          h("Sidebar.Item", { href: "#operating", meta: "$1,284,019.22" }, "Operating"),
          h("Sidebar.Item", { href: "#payroll", meta: "$312,400.00" }, "Payroll"),
        ),
      ),
      h(
        "Sidebar.Section",
        { label: "Add-ons" },
        h("Sidebar.Item", { href: "#invoicing", icon: icon("File") }, "Invoicing"),
        h("Sidebar.Item", { href: "#reimbursements", icon: icon("Receipt") }, "Reimbursements"),
        h("Sidebar.Item", { href: "#capital", icon: icon("Bank"), meta: "$250,000.00" }, "Capital"),
      ),
    ),
    h(
      "Sidebar.Footer",
      null,
      h("Sidebar.Item", { href: "#documents", icon: icon("Files") }, "Entity documents"),
      h("Sidebar.Item", { href: "#settings", icon: icon("Sliders") }, "Entity settings"),
    ),
  );

/** A sidebar at a short screen's height, as it sits in the shell: it fits the canvas, and its nav
 *  scrolls between the header and the footer, as it does on a laptop. */
const sidebarFrame = (rootProps: Record<string, PropValue> | null = null) => h("div", { style: { display: "flex", height: 476 } }, sidebar(rootProps));

const SIDEBAR: Canvas[] = [
  {
    id: "default",
    title: "Expanded",
    description: "The entity switcher and the collapse button at the top; Action center is the current page, with a count; Payables is open; Capital shows an amount; settings sit in the footer.",
    items: [{ caption: "expanded", tree: sidebarFrame() }],
  },
  {
    id: "collapsed",
    title: "Collapsed",
    description: "Icons alone, 57px wide. Hover or Tab to an item for its name. A click on a group, or the button at the top, expands it again.",
    items: [{ caption: "collapsed", tree: sidebarFrame({ defaultCollapsed: true }) }],
  },
];

const APP_SHELL: Canvas[] = [
  {
    id: "default",
    title: "A screen",
    description: "The sidebar fixed at the left and the Action center's page in its card, 8px from the edges. Collapse the sidebar: the page moves with it.",
    layout: "fill",
    minHeight: 720,
    items: [
      {
        tree: h(
          "AppShell.Root",
          { sidebar: sidebar() },
          h("AppShell.Page", null, pageHeader({ actions: true, tabs: true }), tableToolbar({ aggregations: false }), table({}, { clickable: true, selected: 0 })),
        ),
      },
    ],
  },
  {
    id: "collapsed",
    title: "Collapsed, scrolling inside",
    description: "The sidebar starts collapsed. The page card is the window's height, and its list scrolls on its own under the header.",
    layout: "fill",
    minHeight: 560,
    items: [
      {
        tree: h(
          "AppShell.Root",
          { sidebar: sidebar(), defaultCollapsed: true },
          h(
            "AppShell.Page",
            { scroll: "inside" },
            pageHeader({ title: "Bills", actions: true }),
            tableToolbar({ filters: false, sort: false }),
            h("div", { className: "min-h-0 flex-1 overflow-y-auto" }, billsTable({ selection: "hover", actions: true, clickable: true }), billsTable({ actions: true, clickable: true })),
          ),
        ),
      },
    ],
  },
];

// ---- Card, Upload zone, Form, ghost Select -------------------------------------------------

/** A gray panel, like a flow's side panel, for what sits on one. */
const grayPanel = (...children: Tree[]) =>
  h("div", { style: { background: "var(--background-color-surface-subtle)", padding: 16, borderRadius: 8, display: "flex", flexDirection: "column", gap: 12 } }, ...children);

const SPEND_BY_METHOD = [
  ["Wire", "$6,572,384.40"],
  ["ACH", "$402,118.00"],
  ["Card", "$140,359.53"],
] as const;

const card = (parts: { header?: boolean; action?: boolean; description?: boolean; footer?: boolean } = {}, rootProps: Record<string, PropValue> = {}) =>
  h(
    "Card.Root",
    Object.keys(rootProps).length ? rootProps : null,
    parts.header === false
      ? null
      : h(
          "Card.Header",
          null,
          h("Card.Title", null, "Total spend"),
          parts.description === false ? null : h("Card.Description", null, "Card, ACH and wire payments in the last 30 days."),
          parts.action === false ? null : h("Card.Action", null, h("Button", { variant: "ghost-neutral", size: "sm" }, "See all", h("Button.Icon", { icon: icon("CaretRight") }))),
        ),
    h("Card.Body", null, h("DescriptionList.Root", { align: "end" }, ...SPEND_BY_METHOD.map(([label, value]) => detail(label, value)))),
    parts.footer ? h("Card.Footer", null, h("Button", { variant: "solid-neutral" }, h("Button.Icon", { icon: icon("DownloadSimple") }), "Export .CSV")) : null,
  );

const paymentSummary = () =>
  h(
    "Card.Root",
    { variant: "raised", padding: "sm" },
    h("Card.Header", null, h("Card.Title", null, "Payment summary")),
    h(
      "Card.Body",
      null,
      h("DescriptionList.Root", { align: "end" }, detail("Recipient", "Figma"), detail("Method", "ACH"), detail("Arrives", "Dec 18, 2026"), detail("Amount", "$14,250.00")),
    ),
  );

const CARD: Canvas[] = [
  {
    id: "default",
    title: "On the page",
    description: "White, with 10px corners: a title, a description, an action at the right, and the content.",
    items: [{ width: 420, tree: card() }],
  },
  {
    id: "raised",
    title: "Raised, on a gray panel",
    description: "The field's fill and a small shadow, at the small size, like the summary in a flow's side panel.",
    items: [{ width: 340, tree: grayPanel(paymentSummary()) }],
  },
  {
    id: "footer",
    title: "With a footer",
    description: "Buttons at the right, close under the content. Tab to the action and the button.",
    items: [{ width: 420, tree: card({ description: false, footer: true }) }],
  },
  {
    id: "dividers",
    title: "Dividers",
    description: "With dividers, a hairline under the header and over the footer, each part with its full padding. Without, the parts run on as one block.",
    items: [
      { caption: "dividers", width: 420, tree: card({ footer: true }, { dividers: true }) },
      { caption: "no dividers", width: 420, tree: card({ footer: true }) },
    ],
  },
];

const BILL_TYPES = ".pdf,.jpg,.jpeg,.png";

const UPLOAD_ZONE: Canvas[] = [
  {
    id: "default",
    title: "Drop zone",
    description: "Drop files on it or click it; Tab to it and press Space. With no children it says what to do and lists the types it takes. Drag a file over it to see it turn gold.",
    items: [
      { caption: "default text", width: 360, tree: h("UploadZone.Root", { accept: BILL_TYPES, multiple: true, onFilesChange: noop() }) },
      {
        caption: "own text",
        width: 360,
        tree: h("UploadZone.Root", { accept: ".pdf", onFilesChange: noop() }, h("UploadZone.Title", null, "Upload invoice"), h("UploadZone.Description", null, "PDF, up to 10 MB")),
      },
    ],
  },
  {
    id: "icon",
    title: "Own icon",
    description: "icon on the root swaps the upload icon before the default text, like a receipt for a bill's attachment. In your own text, UploadZone.Title takes icon too.",
    items: [
      { caption: "Receipt", width: 360, tree: h("UploadZone.Root", { accept: BILL_TYPES, icon: icon("Receipt"), onFilesChange: noop() }) },
      { caption: "Image", width: 360, tree: h("UploadZone.Root", { accept: "image/*", icon: icon("Image"), onFilesChange: noop() }) },
    ],
  },
  {
    id: "files",
    title: "Picked files",
    description: "Rows under the zone: the type's icon, the name and size, and a remove button. Uploading shows a spinner; a failed file says why.",
    items: [
      {
        width: 360,
        tree: h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 8 } },
          h("UploadZone.Root", { accept: BILL_TYPES, multiple: true, onFilesChange: noop() }),
          h("UploadZone.File", { name: "figma-invoice-dec-2026.pdf", size: 182400, onRemove: noop() }),
          h("UploadZone.File", { name: "receipt-wework.jpg", uploading: true, onRemove: noop() }),
          h("UploadZone.File", { name: "aws-statement-november.pdf", error: "Over 10 MB", onRemove: noop() }),
        ),
      },
    ],
  },
  {
    id: "disabled",
    title: "Disabled",
    description: "Takes no clicks or drops, like a bill that's already paid.",
    items: [{ width: 360, tree: h("UploadZone.Root", { accept: BILL_TYPES, disabled: true }) }],
  },
];

const OWNERS = [
  { value: "victor", label: "Victor Cardenas" },
  { value: "maya", label: "Maya Chen" },
];
const BILL_VENDORS = [
  { value: "figma", label: "Figma" },
  { value: "wework", label: "WeWork" },
  { value: "aws", label: "AWS" },
];
const pick = (label: string, items: { value: string; label: string }[], rootProps: Record<string, PropValue> = {}, labelProps: Record<string, PropValue> = {}, placeholder?: string) =>
  h(
    "Input.Root",
    null,
    h("Input.Label", Object.keys(labelProps).length ? labelProps : null, label),
    h("Select.Root", { items, ...rootProps }, h("Select.Trigger", null, h("Select.Value", placeholder ? { placeholder } : null), h("Select.Icon")), h("Select.Popup", null, ...items.map((o) => h("Select.Item", { value: o.value }, o.label)))),
  );
const textField = (label: string, fieldProps: Record<string, PropValue> = {}, labelProps: Record<string, PropValue> = {}, extra: Tree[] = [], rootProps: Record<string, PropValue> = {}) =>
  h("Input.Root", Object.keys(rootProps).length ? rootProps : null, h("Input.Label", Object.keys(labelProps).length ? labelProps : null, label), h("Input.Field", fieldProps), ...extra);
const newVendor = () => h("Button", { variant: "ghost-neutral", size: "sm", onClick: noop() }, "New vendor");

const billForm = (parts: { actions?: boolean; error?: boolean } = {}) =>
  h(
    "Form.Root",
    { onSubmit: noop() },
    h(
      "Form.Section",
      { title: "Bill details", action: h("Badge", null, "Draft") },
      h("Form.Row", null, pick("Owner", OWNERS, { defaultValue: "victor" }, { required: true }), textField("Invoice number", { placeholder: "e.g. INV-2026-0100" })),
      pick("Vendor", BILL_VENDORS, {}, { required: true, action: newVendor() }, "Select vendor"),
      parts.error
        ? textField("Amount", { prefix: "$", placeholder: "0.00", inputMode: "decimal" }, { required: true }, [h("Input.ErrorMessage", null, "Enter the bill's amount.")], { validationState: "error" })
        : textField("Amount", { prefix: "$", placeholder: "0.00", inputMode: "decimal" }, { required: true }),
    ),
    parts.actions === false
      ? null
      : h("Form.Actions", null, h("Button", { variant: "solid-neutral" }, "Save draft"), h("Button", { variant: "solid-cta", type: "submit" }, "Continue")),
  );

const FORM: Canvas[] = [
  {
    id: "default",
    title: "A bill's details",
    description: "A section with a Draft badge, two fields to a row, a New vendor action at a label, an error on its field, and the buttons at the end. Tab through the fields.",
    minHeight: 420,
    items: [{ width: 480, tree: billForm({ error: true }) }],
  },
  {
    id: "sections",
    title: "Sections",
    description: "Two titled sections, the second disabled; the actions spread out, with a note on the left.",
    items: [
      {
        width: 480,
        tree: h(
          "Form.Root",
          { onSubmit: noop() },
          h("Form.Section", { title: "Recipient", description: "Who gets the money." }, textField("Name", { defaultValue: "Northwind Office Supply" }), textField("Email", { type: "email", defaultValue: "billing@northwind.com" })),
          h("Form.Section", { title: "Bank details", description: "Filled in from the recipient's last payment.", disabled: true }, h("Form.Row", null, textField("Routing number", { defaultValue: "021000021" }), textField("Account number", { defaultValue: "••••4821" }))),
          h("Form.Actions", { align: "between" }, h("span", { className: "typography-caption-regular text-neutral-normal-default" }, "Bills are saved as a draft"), h("Button", { variant: "solid-cta", type: "submit" }, "Confirm")),
        ),
      },
    ],
  },
  {
    id: "columns",
    title: "Columns",
    description: "One field a row is the default; three short ones can share a row, like an address's city, state and ZIP code.",
    items: [
      {
        width: 480,
        tree: h(
          "Form.Root",
          null,
          h("Form.Row", { columns: 1 }, textField("Street", { defaultValue: "1200 Harbor Blvd, Suite 400" })),
          h("Form.Row", { columns: 3 }, textField("City", { defaultValue: "Oakland" }), textField("State", { defaultValue: "CA" }), textField("ZIP code", { defaultValue: "94607" })),
        ),
      },
    ],
  },
];

const INPUT_LABEL_ACTION: Canvas = {
  id: "label-action",
  title: "Label action",
  description: "A small ghost button at the label's right, outside the label, for adding what the field picks from.",
  minHeight: 200,
  items: [{ width: 320, tree: pick("Vendor", BILL_VENDORS, {}, { required: true, action: newVendor() }, "Select vendor") }],
};

// A ghost card picker with the card icon, fit or full.
const ghostCard = (width?: string) =>
  h(
    "Select.Root",
    { items: CARDS, defaultValue: "ops", variant: "ghost", ...(width ? { width } : {}) },
    h("Select.Trigger", { "aria-label": "Card", iconLeft: icon("CreditCard") }),
    h("Select.Popup", null, ...CARDS.map((c) => h("Select.Item", { value: c.value }, c.label))),
  );

const SELECT_WIDTH: Canvas = {
  id: "width",
  title: "Width",
  description: "fit is as wide as its value, the caret right after it; ghost selects fit by default. full fills its container: the icon and value stay at the left and the caret goes to the right edge.",
  minHeight: 260,
  items: [
    { caption: "ghost · fit", tree: ghostCard() },
    { caption: "ghost · full", width: 260, tree: ghostCard("full") },
  ],
};

const ghostCurrency = (size?: string) =>
  h(
    "Select.Root",
    { items: CURRENCIES, defaultValue: "usd", variant: "ghost", ...(size ? { size } : {}) },
    h("Select.Trigger", { "aria-label": "Currency" }),
    h("Select.Popup", null, ...CURRENCIES.map((o) => h("Select.Item", { value: o.value }, o.label))),
  );

const SELECT_GHOST: Canvas = {
  id: "ghost",
  title: "Ghost",
  description: "No border or fill until hovered, as wide as its value, with a down caret: a picker inside a row, like the currency beside a bill's total.",
  minHeight: 220,
  items: [
    {
      caption: "in a total",
      width: 320,
      tree: h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
        h("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, h("span", { className: "typography-body-medium text-neutral-prominent-default" }, "Total"), ghostCurrency("sm")),
        h("span", { className: "typography-body-medium text-neutral-prominent-default" }, "$14,250.00"),
      ),
    },
    { caption: "sm", tree: ghostCurrency("sm") },
    { caption: "md", tree: ghostCurrency("md") },
    { caption: "lg", tree: ghostCurrency() },
  ],
};

// Enough currencies that the list scrolls and searching helps.
const ALL_CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "CNY", "HKD", "SGD", "INR", "MXN", "BRL", "SEK", "NOK", "DKK", "PLN", "ZAR"].map((code) => ({
  value: code.toLowerCase(),
  label: code,
}));

const searchSelect = (rootProps: Record<string, unknown>, label: string) =>
  h(
    "Select.Root",
    { items: ALL_CURRENCIES, defaultValue: "usd", search: "Search currencies", ...rootProps },
    h("Select.Trigger", { "aria-label": label }),
    h("Select.Popup", { empty: "No currencies match" }),
  );

const SELECT_SEARCH: Canvas = {
  id: "search",
  title: "Search",
  description: "A search field at the top of the list, for a list long enough to scroll, like a currency out of dozens. Typing filters it; the list renders the items itself. Every menu's list scrolls with faded edges and no scrollbar.",
  minHeight: 360,
  items: [
    { caption: "default · search", width: 220, tree: h("Input.Root", null, h("Input.Label", null, "Currency"), searchSelect({}, "Currency")) },
    { caption: "ghost · search", tree: searchSelect({ variant: "ghost", size: "sm" }, "Currency") },
  ],
};

// ---- Stepper, Flow shell -------------------------------------------------------------------

const SEND_STEPS = [
  ["recipient", "Recipient", "IdentificationCard"],
  ["details", "Payment details", "ListDashes"],
  ["info", "Additional information", "BookmarkSimple"],
  ["review", "Review", "Article"],
] as const;

// A flow's steps: vertical Tabs, small, the steps past the furthest reached disabled.
const flowSteps = (label: string, steps: readonly (readonly [string, string, string])[], value: string, reached = value) => {
  const reachedAt = steps.findIndex(([v]) => v === reached);
  return h(
    "Tabs.Root",
    { orientation: "vertical", size: "sm", value, onValueChange: noop(), "aria-label": label },
    h("Tabs.List", null, ...steps.map(([v, text, name], i) => h("Tabs.Tab", { value: v, icon: icon(name), ...(i > reachedAt ? { disabled: true } : {}) }, text))),
  );
};
const sendSteps = (value: string, reached?: string) => flowSteps("Send money steps", SEND_STEPS, value, reached);

const stepperField = (label: string, props: Record<string, PropValue> = {}, rootProps: Record<string, PropValue> = {}) =>
  h("Input.Root", Object.keys(rootProps).length ? rootProps : null, h("Input.Label", null, label), h("Stepper", props));

const STEPPER: Canvas[] = [
  {
    id: "default",
    title: "A count",
    description: "Minus and plus nudge it by one and stop at min and max; minus is faded at 1 here. Type a number, or Tab in and use the arrow keys. Hold a button to keep counting.",
    items: [{ width: 200, tree: stepperField("No. of cards", { defaultValue: 1, min: 1, max: 50 }) }],
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "40, 32 and 24px tall, like the other fields; inside an Input.Root it takes the root's size.",
    items: [
      { caption: "lg", tree: h("Stepper", { defaultValue: 3, min: 0, "aria-label": "Seats" }) },
      { caption: "md", tree: h("Stepper", { defaultValue: 3, min: 0, size: "md", "aria-label": "Seats" }) },
      { caption: "sm", tree: h("Stepper", { defaultValue: 3, min: 0, size: "sm", "aria-label": "Seats" }) },
    ],
  },
  {
    id: "format",
    title: "Step and format",
    description: "step sets how far each press moves it, and format how the number reads, like a percent.",
    items: [
      { caption: "step 5", width: 200, tree: stepperField("Approvers needed", { defaultValue: 10, min: 0, max: 100, step: 5 }) },
      { caption: "percent", width: 200, tree: stepperField("Cashback", { defaultValue: 0.02, min: 0, max: 0.1, step: 0.005, format: { style: "percent", maximumFractionDigits: 1 } }) },
    ],
  },
  {
    id: "states",
    title: "States",
    description: "An error colors it like any field; disabled takes no input.",
    items: [
      {
        caption: "error",
        width: 200,
        tree: h(
          "Input.Root",
          { validationState: "error" },
          h("Input.Label", null, "No. of cards"),
          h("Stepper", { defaultValue: 60, min: 1 }),
          h("Input.ErrorMessage", null, "Up to 50 at a time"),
        ),
      },
      { caption: "disabled", width: 200, tree: stepperField("No. of cards", { defaultValue: 1, min: 1, disabled: true }) },
    ],
  },
];

const RECIPIENTS = [
  ["Figma", "ACH · 4821"],
  ["WeWork", "Wire · 0193"],
  ["Northwind Office Supply", "ACH · 7730"],
] as const;

const sendMoney = () =>
  h(
    "FlowShell.Root",
    { style: { height: 720 } },
    h(
      "FlowShell.Header",
      { onClose: noop() },
      h(
        "FlowShell.Switcher",
        { "aria-label": "Move money", value: "send", onValueChange: noop() },
        h("FlowShell.SwitcherItem", { value: "send", icon: icon("PaperPlaneTilt") }, "Send money"),
        h("FlowShell.SwitcherItem", { value: "add", icon: icon("PlusCircle") }, "Add funds"),
        h("FlowShell.SwitcherItem", { value: "transfer", icon: icon("ArrowsLeftRight") }, "Internal transfer"),
      ),
    ),
    h(
      "FlowShell.Body",
      null,
      h("FlowShell.Steps", null, sendSteps("details")),
      h(
        "FlowShell.Main",
        null,
        h("FlowShell.Heading", null, "Payment details"),
        h(
          "Form.Root",
          null,
          pick("Recipient", RECIPIENTS.map(([label]) => ({ value: label.toLowerCase(), label })), { defaultValue: "figma" }),
          h("Form.Row", null, textField("Amount", { prefix: "$", defaultValue: "14,250.00", inputMode: "decimal" }), pick("Method", [{ value: "ach", label: "ACH" }, { value: "wire", label: "Wire" }], { defaultValue: "ach" })),
          textField("Memo", { placeholder: "e.g. Invoice INV-2026-0100" }),
        ),
      ),
      h("FlowShell.Aside", null, paymentSummary()),
    ),
    h("FlowShell.Footer", null, h("Button", { variant: "ghost-neutral" }, "Cancel payment"), h("Button", { variant: "solid-cta" }, "Continue")),
  );

const newInvoice = () =>
  h(
    "FlowShell.Root",
    { style: { height: 640 } },
    h("FlowShell.Header", {
      onClose: noop(),
      start: h("FlowShell.Title", { icon: icon("Receipt") }, "New invoice"),
      end: h("Button", { variant: "ghost-neutral", size: "sm" }, h("Button.Icon", { icon: icon("PaintBrush") }), "Branding settings"),
    }),
    h(
      "FlowShell.Body",
      null,
      h(
        "FlowShell.Steps",
        null,
        flowSteps(
          "Invoice steps",
          [
            ["customer", "Customer", "User"],
            ["items", "Line items", "ListDashes"],
            ["review", "Review", "Article"],
          ],
          "customer",
        ),
      ),
      h(
        "FlowShell.Main",
        null,
        h("FlowShell.Heading", null, "Customer"),
        h("Form.Root", null, textField("Name", { defaultValue: "Acme Robotics" }), textField("Email", { type: "email", defaultValue: "ap@acmerobotics.com" })),
      ),
      h(
        "FlowShell.Aside",
        null,
        h(
          "SegmentedControl.Root",
          { "aria-label": "Preview", defaultValue: "pdf", size: "sm" },
          h("SegmentedControl.Item", { value: "pdf" }, "PDF"),
          h("SegmentedControl.Item", { value: "page" }, "User page"),
          h("SegmentedControl.Item", { value: "email" }, "Email"),
        ),
        h(
          "Card.Root",
          { variant: "raised" },
          h("Card.Header", null, h("Card.Title", null, "Invoice INV-2026-0101"), h("Card.Description", null, "Due Jan 15, 2027")),
          h("Card.Body", null, h("DescriptionList.Root", { align: "end" }, detail("Bill to", "Acme Robotics"), detail("Amount due", "$8,400.00"))),
        ),
      ),
    ),
    h("FlowShell.Footer", null, h("Button", { variant: "solid-neutral" }, "Back"), h("Button", { variant: "solid-cta" }, "Continue")),
  );

const newBill = () =>
  h(
    "FlowShell.Root",
    { style: { height: 640 } },
    h("FlowShell.Header", { onClose: noop(), start: breadcrumbs({}, ["Bills", "New bill"]) }),
    h(
      "FlowShell.Body",
      null,
      h("FlowShell.Main", { width: "wide" }, billForm({ actions: false })),
      h(
        "FlowShell.Aside",
        null,
        h("SegmentedControl.Root", { "aria-label": "Attachment", defaultValue: "invoice", size: "sm" }, h("SegmentedControl.Item", { value: "invoice" }, "Invoice"), h("SegmentedControl.Item", { value: "other" }, "Other files")),
        h("UploadZone.Root", { accept: BILL_TYPES, multiple: true, onFilesChange: noop() }),
      ),
    ),
    h(
      "FlowShell.Footer",
      { align: "between" },
      h("FlowShell.Note", null, "Bills are saved as a draft"),
      h("div", { style: { display: "flex", gap: 8 } }, h("Button", { variant: "solid-neutral" }, "Save draft"), h("Button", { variant: "solid-cta" }, "Confirm")),
    ),
  );

const FLOW_SHELL: Canvas[] = [
  {
    id: "send-money",
    title: "Send money",
    description: "A switcher between the ways to move money, the steps at the left, the form in the middle, the summary in the gray side panel, and the actions centred.",
    layout: "fill",
    scale: 0.5,
    items: [{ tree: sendMoney() }],
  },
  {
    id: "new-invoice",
    title: "New invoice",
    description: "A title in place of the switcher, Branding settings beside the close button, and a preview in the side panel. Back and Continue in the footer.",
    layout: "fill",
    scale: 0.5,
    items: [{ tree: newInvoice() }],
  },
  {
    id: "new-bill",
    title: "New bill",
    description: "Breadcrumbs for a title, no steps, a wide form beside the attachment, and a note at the footer's left.",
    layout: "fill",
    scale: 0.5,
    items: [{ tree: newBill() }],
  },
  {
    id: "narrow",
    title: "Narrow",
    description: "By the sheet's own width: under 1024px the side panel hides, as here, and under 768px the steps do too, leaving the form.",
    layout: "fill",
    minHeight: 740,
    items: [{ tree: sendMoney() }],
  },
];

// ---- Scroll area ---------------------------------------------------------------------------

const SCROLL_MERCHANTS = ["Figma", "Notion", "Linear", "Vercel", "AWS", "Google Workspace", "Slack", "Zoom", "GitHub", "Datadog", "OpenAI", "Stripe", "Uber", "Delta", "WeWork", "Doordash"];
// A transaction's row: merchant at the left, amount at the right.
const scrollRows = () =>
  SCROLL_MERCHANTS.map((m, i) =>
    h(
      "div",
      { className: "flex items-center justify-between border-b border-neutral-subtle-default px-3 py-2 last:border-b-0" },
      h("span", { className: "typography-body-medium text-neutral-prominent-default" }, m),
      h("span", { className: "typography-body-regular tabular-nums text-neutral-normal-default" }, `-$${(((i * 37) % 90) * 13.7 + 24).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`),
    ),
  );
const scrollChips = () => SCROLL_MERCHANTS.map((m) => h("Badge", { type: "outlined" }, m));
// A grid wider and taller than its box, for both.
const scrollGrid = () =>
  h(
    "div",
    // Columns inline: the frame's styles have only the system's own classes.
    { className: "grid gap-px bg-neutral-subtle-default", style: { gridTemplateColumns: "repeat(8, 120px)" } },
    ...Array.from({ length: 64 }, (_, i) => h("div", { className: "bg-surface-neutral px-3 py-2 typography-body-regular text-neutral-normal-default tabular-nums" }, `R${Math.floor(i / 8) + 1} · C${(i % 8) + 1}`)),
  );

const SCROLL_AREA: Canvas[] = [
  {
    id: "default",
    title: "Vertical",
    description: "A list in a 240px box. Hover it, or scroll, to see the thin scrollbar over the rows; Tab in to scroll with the keys.",
    items: [{ width: 320, tree: h("ScrollArea", { className: "h-60 rounded-lg border border-neutral-normal-default" }, ...scrollRows()) }],
  },
  {
    id: "horizontal",
    title: "Horizontal",
    description: "A row of chips as wide as it is, scrolling sideways.",
    items: [{ width: 360, tree: h("ScrollArea", { orientation: "horizontal", contentClassName: "flex gap-2 pb-3" }, ...scrollChips()) }],
  },
  {
    id: "both",
    title: "Both ways",
    description: "A grid wider and taller than its box; the scrollbars meet in a corner.",
    items: [{ width: 360, tree: h("ScrollArea", { orientation: "both", className: "h-60 rounded-lg border border-neutral-normal-default" }, scrollGrid()) }],
  },
  {
    id: "fade",
    title: "Fade",
    description: "The edges fade where there's more to scroll, and turn sharp at each end. Scroll them to see the top or left edge fade in.",
    items: [
      { caption: "vertical · fade", width: 320, tree: h("ScrollArea", { fade: true, className: "h-60" }, ...scrollRows()) },
      { caption: "horizontal · fade", width: 360, tree: h("ScrollArea", { orientation: "horizontal", fade: true, contentClassName: "flex gap-2 pb-3" }, ...scrollChips()) },
    ],
  },
  {
    id: "no-scrollbar",
    title: "No scrollbar",
    description: "scrollbar={false}: no scrollbar and no room left for one, so the chips sit flush. It still scrolls by wheel, touch and keys, and the faders show there's more.",
    items: [{ width: 360, tree: h("ScrollArea", { orientation: "horizontal", fade: true, scrollbar: false, contentClassName: "flex gap-2" }, ...scrollChips()) }],
  },
];

// ---- Chart ---------------------------------------------------------------------------------

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SPEND_BY_MONTH = MONTHS.map((month, i) => ({
  month,
  card: [128400, 141200, 136900, 152300, 160800, 171500][i],
  ach: [82100, 79400, 91800, 88600, 97200, 104300][i],
  wire: [45000, 62500, 38000, 71000, 54000, 66500][i],
}));
const SPEND_SERIES = [
  { key: "card", label: "Card" },
  { key: "ach", label: "ACH" },
  { key: "wire", label: "Wire" },
];
const BALANCE = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => ({
  month,
  operating: [1.42, 1.51, 1.38, 1.62, 1.71, 1.66, 1.84][i] * 1e6,
  treasury: [2.1, 2.14, 2.2, 2.25, 2.31, 2.38, 2.44][i] * 1e6,
}));

// 90 days of balances that move in jumps, like Home's chart: cash over a slower treasury.
const DAILY_BALANCE = Array.from({ length: 90 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 8, 17 + i));
  const label = day.toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });
  // A fixed wobble, so the example is the same on every load.
  const jump = Math.round(Math.sin(i * 1.7) * 3 + Math.sin(i * 0.31) * 2);
  return {
    day: label,
    cash: Math.round((4.2e6 + i * 14000 + (i % 7 === 0 ? jump * 60000 : jump * 9000) - (i > 34 && i < 40 ? 260000 : 0)) * 100) / 100,
    treasury: Math.round((1.02e6 + Math.floor(i / 30) * 12000) * 100) / 100,
  };
});
const BALANCE_SERIES = [
  { key: "cash", label: "Cash", color: "balance-high" },
  { key: "treasury", label: "Treasury", color: "treasury" },
];

const CHART: Canvas[] = [
  {
    id: "default",
    title: "Stacked bars",
    description: "Spend by month, by method: one bar a month made of its parts. Hover a month, or Tab in and use the arrows, to read it with its total.",
    layout: "fill",
    minHeight: 340,
    items: [{ tree: h("Chart", { "aria-label": "Spend by month, by method", data: SPEND_BY_MONTH, index: "month", series: SPEND_SERIES }) }],
  },
  {
    id: "grouped",
    title: "Side by side",
    description: "The same months with the methods next to each other, to compare them.",
    layout: "fill",
    minHeight: 340,
    items: [{ tree: h("Chart", { "aria-label": "Spend by month, by method", data: SPEND_BY_MONTH, index: "month", series: SPEND_SERIES, stacked: false }) }],
  },
  {
    id: "line",
    title: "Lines",
    description: "Balances over time, in fixed colors: the operating account in data vis 06 and the treasury in its gold. Each line fades into a gradient between dotted edges; hover a month for the crosshair and the hover card, with each line's share.",
    layout: "fill",
    minHeight: 340,
    items: [
      {
        tree: h("Chart", {
          "aria-label": "Balances by month",
          type: "line",
          data: BALANCE,
          index: "month",
          series: [
            { key: "operating", label: "Operating", color: "06" },
            { key: "treasury", label: "Treasury", color: "treasury" },
          ],
        }),
      },
    ],
  },
  {
    id: "step",
    title: "Step balance",
    description: "Like Home's chart: 90 days of cash over the treasury, each balance held until it changes. Past the day you hover, the lines turn grey. One series would hide the legend; here legend none lets the header name them.",
    layout: "fill",
    minHeight: 340,
    items: [{ tree: h("Chart", { "aria-label": "Cash and treasury balances, last 90 days", type: "line", curve: "step", legend: "none", data: DAILY_BALANCE, index: "day", series: BALANCE_SERIES }) }],
  },
  {
    id: "line-axis",
    title: "Lines with values",
    description: "yAxis puts the values at the left, with gridlines, for a chart people read numbers off rather than a shape.",
    layout: "fill",
    minHeight: 340,
    items: [
      {
        tree: h("Chart", {
          "aria-label": "Balances by month",
          type: "line",
          yAxis: true,
          data: BALANCE,
          index: "month",
          series: [
            { key: "operating", label: "Operating", color: "06" },
            { key: "treasury", label: "Treasury", color: "treasury" },
          ],
        }),
      },
    ],
  },
  {
    id: "in-a-card",
    title: "In a card",
    description: "Like Analytics: the total and the period in the card's header, a period picker as its action, the legend on top.",
    minHeight: 420,
    items: [
      {
        width: 640,
        tree: h(
          "Card.Root",
          null,
          h(
            "Card.Header",
            null,
            h("Card.Description", null, "Total spend"),
            h("Card.Title", null, "$1,817,900.00"),
            h(
              "Card.Action",
              null,
              h("SegmentedControl.Root", { "aria-label": "Period", defaultValue: "6m", size: "sm" }, h("SegmentedControl.Item", { value: "30d" }, "30D"), h("SegmentedControl.Item", { value: "6m" }, "6M"), h("SegmentedControl.Item", { value: "1y" }, "1Y")),
            ),
          ),
          h("Card.Body", null, h("Chart", { "aria-label": "Spend by month, by method", data: SPEND_BY_MONTH, index: "month", series: SPEND_SERIES, legend: "top", height: 200 })),
        ),
      },
    ],
  },
];

// ---- Transaction list (a pattern) ------------------------------------------------------------

type TxDirection = "out" | "in" | "refund";
type TxStatus = "settled" | "pending" | "declined";
type Tx = {
  who: string;
  kind: string;
  amount: string;
  method: string;
  direction?: TxDirection;
  status?: TxStatus;
  /** Who it is, for the picture: a merchant (its logo, or a shopping bag), Slash (the S) or a recipient (initials). Merchant by default. */
  face?: "merchant" | "slash" | "recipient";
  /** A merchant's logo. */
  logo?: string;
  /** What's missing, for the flag. */
  missing?: string;
};
const TX_BADGE: Record<TxDirection, Record<string, PropValue>> = {
  out: { icon: icon("ArrowDown"), color: "danger", label: "Money out" },
  in: { icon: icon("ArrowUp"), color: "success", label: "Money in" },
  refund: { icon: icon("ArrowCounterClockwise"), color: "info", label: "Refund" },
};
// A click opens it, not a hover, so it works on a phone too: people type into it.
const txFlag = (missing: string, open = false) => {
  const card = h(
    "Popover.Root",
    null,
    h("Popover.Trigger", null, h("ListItem.Flag", { label: missing })),
    h(
      "Popover.Popup",
      { side: "bottom", align: "start" },
      h("Popover.Title", null, missing),
      h("div", { className: "flex w-64 flex-col gap-3" }, h("Textarea", { "aria-label": "Memo", placeholder: "What was it for?" }), h("div", { className: "flex justify-end" }, h("Popover.Close", null, h("Button", { variant: "solid-neutral", size: "sm" }, "Save memo")))),
    ),
  );
  return open ? opened(card) : card;
};
const txRow = (t: Tx, openFlag = false) => {
  const direction = t.direction ?? "out";
  const status = t.status ?? "settled";
  // The whole row for a status about all of it; only the amount for money in.
  const tone = status === "pending" ? { color: "muted" } : status === "declined" ? { color: "danger" } : null;
  const valueTone = tone || direction === "out" ? null : { color: "success" };
  return h(
    "ListItem.Root",
    { onClick: noop(), ...tone },
    h("ListItem.Leading", { avatar: { name: t.who, ...txFace(t), badge: TX_BADGE[direction] } }),
    h("ListItem.Content", null, h("ListItem.Title", t.missing ? { flags: txFlag(t.missing, openFlag) } : null, t.who), h("ListItem.Description", null, t.kind)),
    h("ListItem.Trailing", null, h("ListItem.Value", valueTone, t.amount), h("ListItem.Description", txMethodPicture(t.method), t.method)),
  );
};
// The picture's face: a merchant's logo over a shopping bag, Slash's S, or a recipient's initials.
const txFace = (t: Tx): Record<string, PropValue> => {
  const face = t.face ?? "merchant";
  if (face === "slash") return { icon: icon("SlashLogo") };
  if (face === "recipient") return {};
  return { icon: icon("ShoppingBag"), ...(t.logo ? { src: t.logo } : {}) };
};
// A made-up merchant's logo, for the examples: mock data only.
const TX_MOCK_LOGO =
  "data:image/svg+xml," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#1f6f5c"/><path d="M9 22V10h3l4 7 4-7h3v12h-3v-7l-4 6-4-6v7z" fill="#fff"/></svg>');
// Before the method: a card's art, the rail's icon, or the account's.
const txMethodPicture = (method: string): Record<string, PropValue> =>
  method === "ACH"
    ? { icon: icon("Bank") }
    : method === "Wire"
      ? { icon: icon("ArrowsLeftRight") }
      : method.startsWith("Operating")
        ? { entityIcon: { type: "account" } }
        : { entityIcon: { type: "card", variant: "black" } };
const TX_DAYS: { day: string; rows: Tx[] }[] = [
  { day: "Scheduled for Jan 4, 2027", rows: [{ who: "TechServ LLC", kind: "ACH payment", amount: "-$2,750.00", method: "ACH", face: "recipient", status: "pending" }] },
  {
    day: "Dec 21, 2026",
    rows: [
      { who: "Doordash", kind: "Card transaction", amount: "-$228.52", method: "Office supplies · 3620", missing: "Missing memo" },
      { who: "Slash", kind: "Cashback", amount: "$184.20", method: "Operating · 0093", face: "slash", direction: "in" },
      { who: "Meridian Market", kind: "Card transaction", amount: "-$64.18", method: "Office supplies · 3620", logo: TX_MOCK_LOGO },
    ],
  },
  {
    day: "Dec 20, 2026",
    rows: [
      { who: "Maya Chen", kind: "Wire transfer", amount: "$2,177.22", method: "Wire", face: "recipient", direction: "in" },
      { who: "Bill.com", kind: "Card transaction", amount: "-$258.86", method: "Print services · 1052", status: "declined" },
    ],
  },
  {
    day: "Dec 19, 2026",
    rows: [
      { who: "American Airlines", kind: "Card transaction", amount: "-$1,412.40", method: "Travel expenses · 8144" },
      { who: "Etsy", kind: "Card transaction", amount: "$29.30", method: "Affiliate platform · 8208", direction: "refund" },
      { who: "Northwind Office Supply", kind: "Card transaction", amount: "-$342.10", method: "Office supplies · 3620", missing: "Missing receipt" },
    ],
  },
  {
    day: "Dec 18, 2026",
    rows: [
      { who: "Priya Patel", kind: "ACH payment", amount: "-$4,800.00", method: "ACH", face: "recipient" },
      { who: "Amazon Web Services", kind: "Card transaction", amount: "-$3,332.44", method: "Engineering · 1182" },
    ],
  },
  {
    day: "Dec 17, 2026",
    rows: [
      { who: "Slash", kind: "Cashback", amount: "$96.75", method: "Operating · 0093", face: "slash", direction: "in" },
      { who: "Figma", kind: "Card transaction", amount: "-$540.00", method: "Design tools · 4410" },
      { who: "Uber", kind: "Card transaction", amount: "-$38.12", method: "Travel expenses · 8144", status: "declined" },
    ],
  },
];
const txPanel = (body: Tree) =>
  h(
    "Card.Root",
    { dividers: true },
    h("Card.Header", null, h("Card.Title", null, "Transactions"), h("Card.Action", null, h("Button", { variant: "ghost-neutral", size: "sm" }, "See all", h("Button.Icon", { icon: icon("CaretRight") })))),
    h("Card.Body", null, body),
  );

const TRANSACTION_LIST: Canvas[] = [
  {
    id: "in-a-panel",
    title: "In a panel",
    description: "Days newest first, with scheduled payments on top, in a Scroll area that fades at its edges. Each day's divider sticks and the next slides over it; scroll it. Faded until it settles, red when it's declined, green when money comes in. Click the flag to add the memo; the row opens the transaction.",
    minHeight: 560,
    items: [
      {
        width: 440,
        // A Scroll area of fixed height, in a Bleed so its fades and rows run to the card's edges.
        tree: txPanel(
          h(
            "Bleed",
            null,
            h(
              "ScrollArea",
              { fade: true, scrollbar: false, style: { height: 420 } },
              h("List.Root", { variant: "flush" }, ...TX_DAYS.map((d) => h("List.Group", { title: d.day, pill: true }, ...d.rows.map((t) => txRow(t))))),
            ),
          ),
        ),
      },
    ],
  },
  {
    id: "statuses",
    title: "Direction and status",
    description: "The badge says which way the money went; the title's and the amount's color say where it stands.",
    items: (
      [
        ["money out", { who: "American Airlines", kind: "Card transaction", amount: "-$16.20", method: "Travel expenses · 8144" }],
        ["money in", { who: "Maya Chen", kind: "Wire transfer", amount: "$2,177.22", method: "Wire", face: "recipient", direction: "in" }],
        ["refund", { who: "Etsy Partner Network", kind: "Card transaction", amount: "$29.30", method: "Affiliate platform · 8209", direction: "refund" }],
        ["scheduled or pending", { who: "TechServ LLC", kind: "ACH payment", amount: "-$895.00", method: "ACH", face: "recipient", status: "pending" }],
        ["declined", { who: "Bill.com", kind: "Card transaction", amount: "-$258.86", method: "Print services · 1052", status: "declined" }],
        ["missing a memo", { who: "Doordash", kind: "Card transaction", amount: "-$228.52", method: "Office supplies · 3620", missing: "Missing memo" }],
      ] as [string, Tx][]
    ).map(([caption, t]) => ({ caption, width: 400, tree: listCard(h("List.Root", { variant: "flush" }, txRow(t)), true) })),
  },
  {
    id: "pictures",
    title: "Pictures",
    description: "Who it is, in the avatar: a merchant's logo, or a shopping bag without one; Slash's S for money from Slash, like cashback; a recipient's initials.",
    items: (
      [
        ["merchant with a logo", { who: "Meridian Market", kind: "Card transaction", amount: "-$64.18", method: "Office supplies · 3620", logo: TX_MOCK_LOGO }],
        ["merchant without one", { who: "Doordash", kind: "Card transaction", amount: "-$228.52", method: "Office supplies · 3620" }],
        ["from Slash", { who: "Slash", kind: "Cashback", amount: "$184.20", method: "Operating · 0093", face: "slash", direction: "in" }],
        ["recipient", { who: "Maya Chen", kind: "Wire transfer", amount: "$2,177.22", method: "Wire", face: "recipient", direction: "in" }],
      ] as [string, Tx][]
    ).map(([caption, t]) => ({ caption, width: 400, tree: listCard(h("List.Root", { variant: "flush" }, txRow(t)), true) })),
  },
  {
    id: "flag",
    title: "A flag, fixed in place",
    description: "A click on the flag opens a popover with what's missing, so people add it without leaving the list, on a phone too.",
    minHeight: 280,
    items: [{ width: 420, tree: listCard(h("List.Root", { variant: "flush" }, txRow(TX_DAYS[1].rows[0], true)), true) }],
  },
  {
    id: "empty",
    title: "No transactions yet",
    description: "An Empty state in the list's place, saying what will show here.",
    items: [
      {
        width: 440,
        tree: txPanel(
          h(
            "EmptyState.Root",
            null,
            h("EmptyState.Icon", { icon: icon("Receipt") }),
            h("EmptyState.Title", null, "No transactions yet"),
            h("EmptyState.Description", null, "Card spend shows here once the card is used."),
          ),
        ),
      },
    ],
  },
];

const EXAMPLES: Record<string, Canvas[]> = {
  "transaction-list": TRANSACTION_LIST,
  chart: CHART,
  "scroll-area": SCROLL_AREA,
  stepper: STEPPER,
  "flow-shell": FLOW_SHELL,
  card: CARD,
  "upload-zone": UPLOAD_ZONE,
  form: FORM,
  button: BUTTON,
  checkbox: CHECKBOX,
  "icon-button": ICON_BUTTON,
  badge: BADGE,
  "inline-chip": INLINE_CHIP,
  counter: COUNTER,
  kbd: KBD,
  "input-group": INPUT_GROUP,
  "payment-card": PAYMENT_CARD,
  "crypto-icon": CRYPTO_ICON,
  input: [...INPUT, INPUT_LABEL_ACTION],
  select: [...SELECT, SELECT_PREFIX, SELECT_ICONS, SELECT_GHOST, SELECT_WIDTH, SELECT_SEARCH],
  tabs: TABS,
  // Every table can be narrowed with a handle, to see it truncate and pinned columns hold.
  table: TABLE.map((c) => ({ ...c, resizable: true })),
  spreadsheet: SPREADSHEET,
  switch: SWITCH,
  "radio-group": RADIO_GROUP,
  textarea: TEXTAREA,
  "segmented-control": SEGMENTED_CONTROL,
  popover: POPOVER,
  menu: MENU,
  combobox: [...COMBOBOX, COMBOBOX_ICONS, COMBOBOX_GHOST],
  alert: ALERT,
  "empty-state": EMPTY_STATE,
  breadcrumbs: BREADCRUMBS,
  collapsible: COLLAPSIBLE,
  "button-group": BUTTON_GROUP,
  calendar: CALENDAR,
  "date-picker": DATE_PICKER,
  "filter-pill": FILTER_PILL,
  separator: SEPARATOR,
  bleed: BLEED,
  inset: INSET,
  spinner: SPINNER,
  skeleton: SKELETON,
  avatar: [...AVATAR, AVATAR_BADGE_CORNERS],
  "progress-bar": PROGRESS_BAR,
  "progress-circle": PROGRESS_CIRCLE,
  "description-list": DESCRIPTION_LIST,
  "list-item": LIST_ITEM,
  list: LIST,
  choicebox: CHOICEBOX,
  truncate: TRUNCATE,
  timestamp: TIMESTAMP,
  "entity-icon": ENTITY_ICON,
  "page-header": PAGE_HEADER,
  "table-toolbar": TABLE_TOOLBAR,
  aggregations: AGGREGATIONS,
  sidebar: SIDEBAR,
  "app-shell": APP_SHELL,
  drawer: DRAWER,
  dialog: DIALOG,
  toast: TOAST,
  tooltip: TOOLTIP,
  "hover-card": HOVER_CARD,
};

/** An entry's canvases, each rendered in a frame of the given version. */
export function SlashExamples({ id, version }: { id: string; version: string }) {
  const canvases = EXAMPLES[id] ?? [];
  return (
    <div className="flex flex-col gap-6">
      {canvases.map((c) => (
        <Playground key={c.id} id={`example-${c.id}`} title={c.title} description={c.description} resizable={c.resizable} code={c.code ?? itemsJsx(c.items)}>
          {c.scale ? (
            // Drawn at 1/scale the canvas's width, then zoomed out, so a whole screen fits; zoom, unlike a transform, shrinks its height too.
            <div style={{ width: `${100 / c.scale}%`, zoom: c.scale }}>
              <SystemFrame system={SYSTEM} version={version} title={`${c.title}, in Slash app ${version}`} items={c.items} layout={c.layout} minHeight={c.minHeight} />
            </div>
          ) : (
            <SystemFrame system={SYSTEM} version={version} title={`${c.title}, in Slash app ${version}`} items={c.items} layout={c.layout} minHeight={c.minHeight} />
          )}
        </Playground>
      ))}
    </div>
  );
}

// ---- Previews, for the components page's cards ------------------------------------------------
// A component's first example, unless it reads better another way: overlays open, and whole screens
// drawn at full size and scaled down to the card. Every preview lists the same icons, so the grid's
// frames share one load (see SystemFrame), and a frame mounts only once its card scrolls near.

type Preview = { items: FrameItem[]; layout?: "row" | "fill"; minHeight?: number; scale?: number };

const one = (tree: Tree, width?: number): FrameItem[] => [{ tree, width }];

const inline = (...children: Tree[]) => h("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 } }, ...children);
const column = (...children: Tree[]) => h("div", { style: { display: "flex", flexDirection: "column", gap: 12 } }, ...children);

const PREVIEW_OVERRIDES: Record<string, Preview> = {
  "icon-button": {
    items: one(
      inline(
        h("IconButton", { icon: icon("PencilSimple"), label: "Edit", variant: "solid-neutral" }),
        h("IconButton", { icon: icon("Plus"), label: "New request", variant: "solid-cta" }),
        h("IconButton", { icon: icon("DotsThree"), label: "More actions" }),
      ),
    ),
  },
  badge: { items: one(inline(h("Badge", { color: "success" }, "Settled"), h("Badge", { color: "warning" }, "Needs approval"), h("Badge", { color: "info" }, "Processing"))) },
  "inline-chip": { items: one(sentence("typography-body-regular", "I paused ", cardChip(), " for ", personChip(), "."), 280), scale: 1.2 },
  avatar: { items: one(inline(h("Avatar", { name: "Maya Chen", src: MOCK_PHOTO }), h("Avatar", { name: "Figma" }), h("Avatar", { name: "Operating account", icon: icon("Bank") }))), scale: 1.4 },
  "entity-icon": { items: one(inline(...CARD_ARTS.slice(0, 4).map((variant) => h("EntityIcon", { type: "card", variant: variant === "virtual" ? undefined : variant })))), scale: 1.6 },
  spinner: { items: one(inline(h("Spinner", { size: "sm" }), h("Spinner"), h("Spinner", { size: "lg" }))) },
  skeleton: { items: one(skeletonRow(), 260) },
  checkbox: { items: one(column(checkbox("Email me when a request needs approval", {}, { defaultChecked: true }), checkbox("Weekly summary"))) },
  switch: { items: one(column(switchRow("Lock cards abroad", {}, { defaultChecked: true }), switchRow("Online purchases"))) },
  "filter-pill": {
    items: one(
      inline(
        h("FilterPill.Date"),
        h("FilterPill", { label: "Status", icon: icon("CircleDashed"), multiple: true, options: STATUSES, defaultValue: ["settled"] }),
        h("FilterPill.Sort", { label: "Sort by", options: SORTS, defaultValue: "newest" }),
      ),
    ),
    scale: 0.85,
  },
  breadcrumbs: { items: one(breadcrumbs({}, ["Cards", "Marketing"])) },
  tabs: { items: one(tabs({ divider: true }), 340), scale: 0.8 },
  "payment-card": { items: one(h("PaymentCard")), scale: 0.7 },
  alert: { items: one(alert("info"), 300), scale: 0.85 },
  tooltip: { items: one(opened(tooltip(h("Button", { variant: "solid-neutral" }, "Available"), "What you can spend now"))), minHeight: 96 },
  "hover-card": { items: one(opened(hoverCard(h("Button", { variant: "link-neutral" }, "Available balance"), balanceParts()))), minHeight: 240, scale: 0.75 },
  popover: { items: one(opened(popover("Waiting on Maya"))), minHeight: 220, scale: 0.75 },
  menu: {
    items: one(opened(h("Menu.Root", null, h("Menu.Trigger", null, h("Button", { variant: "solid-neutral" }, "Actions", h("Button.Icon", { icon: icon("CaretDown") }))), h("Menu.Popup", null, ...menuActions())))),
    minHeight: 250,
    scale: 0.7,
  },
  dialog: { items: one(opened(dialog({ title: "Rename card", body: true }))), minHeight: 400, scale: 0.45 },
  drawer: { items: one(opened(drawer("right", "New card for Maya Chen"))), minHeight: 480, scale: 0.38 },
  calendar: { items: one(h("Calendar", { "aria-label": "Payment date", defaultValue: "2026-12-18" })), scale: 0.65 },
  table: { items: one(table({ lines: "single" })), layout: "fill", scale: 0.6 },
  spreadsheet: { items: one(ledgerSheet({ rows: 4 })), layout: "fill", scale: 0.5 },
  "page-header": { items: one(pageHeader({ actions: true, tabs: true })), layout: "fill", scale: 0.55 },
  "table-toolbar": { items: one(tableToolbar()), layout: "fill", scale: 0.55 },
  aggregations: { items: one(aggregations()), scale: 0.9 },
  sidebar: { items: one(sidebarFrame()), scale: 0.4 },
  "app-shell": { items: APP_SHELL[0].items, layout: "fill", minHeight: 720, scale: 0.26 },
  "flow-shell": { items: FLOW_SHELL[0].items, layout: "fill", scale: 0.26 },
  chart: { items: CHART[0].items, layout: "fill", minHeight: 340, scale: 0.5 },
  "description-list": { items: one(transactionDetails({ align: "end", dividers: true }), 300), scale: 0.6 },
  "empty-state": { items: one(emptyState({ description: false })), scale: 0.8 },
  collapsible: { items: one(collapsible({ defaultOpen: true }), 280), scale: 0.8 },
};

function previewFor(id: string): Preview | null {
  const own = PREVIEW_OVERRIDES[id];
  if (own) return own;
  const first = EXAMPLES[id]?.[0];
  if (!first) return null;
  // One thing, without its caption: a card names it already.
  const item = first.items[0];
  return { items: [{ tree: item.tree, width: item.width }], layout: first.layout, scale: first.layout === "fill" ? 0.45 : undefined };
}

let previewIcons: string[] | null = null;
const allPreviewIcons = () => (previewIcons ??= [...treeIcons(Object.keys(EXAMPLES).map((id) => previewFor(id)?.items.map((i) => i.tree)))].sort());

/** A component's card preview: a frame of Slash app, mounted once the card is near the screen. */
export function SlashPreview({ id, version, fallback }: { id: string; version: string; fallback: ReactNode }) {
  const preview = previewFor(id);
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "200px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);
  if (!preview) return fallback;
  const scale = preview.scale ?? 1;
  return (
    // Drawn at 1/scale the card's width, then scaled down around its middle, so a whole screen fits.
    <div ref={ref} className="shrink-0" style={{ width: `${100 / scale}%`, transform: scale === 1 ? undefined : `scale(${scale})` }}>
      {near ? (
        <SystemFrame
          system={SYSTEM}
          version={version}
          title={`${id}, in Slash app ${version}`}
          items={preview.items}
          layout={preview.layout}
          minHeight={preview.minHeight}
          icons={allPreviewIcons()}
        />
      ) : null}
    </div>
  );
}

// ---- Playgrounds ----------------------------------------------------------------------------

const BUTTON_CONTROLS = {
  children: control.text("Approve", { label: "Label" }),
  variant: control.enum(
    ["solid-cta", "solid-neutral", "solid-filter", "solid-accent", "solid-danger", "solid-danger-subtle", "ghost-neutral", "ghost-accent", "ghost-danger", "link-neutral", "link-accent", "link-danger"],
    { default: "solid-neutral" },
  ),
  size: control.enum(["sm", "md", "lg", "xl"], { default: "md" }),
  icon: control.boolean(),
  isSelected: control.boolean(),
  loading: control.boolean(),
  disabled: control.boolean(),
};

function ButtonPlayground({ version }: { version: string }) {
  const tree = (p: { children: string; variant: string; size: string; icon: boolean; isSelected: boolean; loading: boolean; disabled: boolean }) =>
    h(
      "Button",
      {
        variant: p.variant === "solid-neutral" ? undefined : p.variant,
        isSelected: p.isSelected || undefined,
        loading: p.loading || undefined,
        disabled: p.disabled || undefined,
      },
      p.icon ? h("Button.Icon", { icon: icon("Check") }) : null,
      p.children,
    );
  return (
    <Playground title="Button" controls={BUTTON_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Button playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const ICON_BUTTON_CONTROLS = {
  icon: control.enum(["DotsThree", "Plus", "X", "Check", "Gear", "Trash"], { default: "DotsThree", as: "select" }),
  label: control.text("More actions"),
  variant: control.enum(["ghost-neutral", "solid-neutral", "solid-cta", "solid-filter", "ghost-danger"], { default: "ghost-neutral" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  tooltip: control.boolean({ default: true }),
  disabled: control.boolean(),
};

function IconButtonPlayground({ version }: { version: string }) {
  const tree = (p: { icon: string; label: string; variant: string; size: string; tooltip: boolean; disabled: boolean }) =>
    h("IconButton", {
      icon: icon(p.icon),
      label: p.label,
      variant: p.variant === "ghost-neutral" ? undefined : p.variant,
      size: p.size === "md" ? undefined : p.size,
      tooltip: p.tooltip ? undefined : false,
      disabled: p.disabled || undefined,
    });
  return (
    <Playground title="Icon button" controls={ICON_BUTTON_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Icon button playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const BADGE_CONTROLS = {
  children: control.text("Needs approval", { label: "Label" }),
  color: control.enum(["neutral", "accent", "info", "success", "warning", "danger", "muted"], { default: "neutral", as: "select" }),
  type: control.enum(["filled", "outlined"], { default: "filled" }),
  size: control.enum(["xs", "sm", "md"], { default: "sm" }),
  rounded: control.boolean({ label: "Rounded" }),
  leftIcon: control.boolean({ label: "Left icon" }),
  rightIcon: control.boolean({ label: "Right icon" }),
  removable: control.boolean(),
  disabled: control.boolean(),
};

function BadgePlayground({ version }: { version: string }) {
  const tree = (p: { children: string; color: string; type: string; size: string; rounded: boolean; leftIcon: boolean; rightIcon: boolean; removable: boolean; disabled: boolean }) =>
    h(
      "Badge",
      {
        color: p.color === "neutral" ? undefined : p.color,
        type: p.type === "filled" ? undefined : p.type,
        size: p.size === "sm" ? undefined : p.size,
        rounded: p.rounded || undefined,
        leftSlot: p.leftIcon ? h("Icon.Clock") : undefined,
        rightSlot: p.rightIcon ? h("Icon.CaretDown") : undefined,
        removable: p.removable || undefined,
        disabled: p.disabled || undefined,
      },
      p.children,
    );
  return (
    <Playground title="Badge" controls={BADGE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Badge playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const INLINE_CHIP_SLOTS: Record<string, Tree | undefined> = {
  none: undefined,
  card: h("EntityIcon", { type: "card", variant: "gold" }),
  account: h("EntityIcon", { type: "account" }),
  person: h("Avatar", { name: "Maya Chen", src: MOCK_PHOTO }),
  token: h("CryptoIcon", { name: "usdc" }),
};
const INLINE_CHIP_TEXT: Record<string, string> = { caption: "typography-caption-regular", body: "typography-body-regular", title: "typography-title-regular" };
const INLINE_CHIP_CONTROLS = {
  children: control.text("Operations · 4821", { label: "Label" }),
  variant: control.enum(["text", "filled"], { default: "text" }),
  slot: control.enum(Object.keys(INLINE_CHIP_SLOTS), { default: "card", as: "select", label: "Left slot" }),
  action: control.enum(["none", "href", "onClick"], { default: "href", label: "Action" }),
  preview: control.boolean({ label: "Preview" }),
  text: control.enum(Object.keys(INLINE_CHIP_TEXT), { default: "body", label: "Text" }),
  selected: control.boolean(),
  removable: control.boolean(),
  unavailable: control.boolean(),
};

function InlineChipPlayground({ version }: { version: string }) {
  const tree = (p: { children: string; variant: string; slot: string; action: string; preview: boolean; text: string; selected: boolean; removable: boolean; unavailable: boolean }) =>
    h(
      "InlineChip",
      {
        variant: p.variant === "filled" ? "filled" : undefined,
        leftSlot: INLINE_CHIP_SLOTS[p.slot],
        href: p.action === "href" ? "#card" : undefined,
        onClick: p.action === "onClick" ? noop() : undefined,
        preview: p.preview ? chipPreview : undefined,
        selected: p.selected || undefined,
        removable: p.removable || undefined,
        onRemove: p.removable ? noop() : undefined,
        unavailable: p.unavailable || undefined,
      },
      p.children,
    );
  return (
    <Playground title="Inline chip" controls={INLINE_CHIP_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => (
        <SystemFrame
          system={SYSTEM}
          version={version}
          title="Inline chip playground"
          minHeight={200}
          items={[{ tree: sentence(INLINE_CHIP_TEXT[p.text] ?? INLINE_CHIP_TEXT.body, "I paused ", tree(p), " after three declined charges.") }]}
        />
      )}
    </Playground>
  );
}

const INPUT_CONTROLS = {
  label: control.text("Amount"),
  placeholder: control.text("0.00"),
  variant: control.enum(["default", "ghost"], { default: "default" }),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  prefix: control.text("$", { label: "Prefix" }),
  suffix: control.text("", { label: "Suffix" }),
  iconLeft: control.boolean({ label: "Left icon" }),
  iconRight: control.boolean({ label: "Right icon" }),
  button: control.boolean({ label: "Button" }),
  clearable: control.boolean({ label: "Clearable" }),
  counter: control.text("", { label: "Counter" }),
  kbd: control.boolean({ label: "Shortcut" }),
  required: control.boolean(),
  disabled: control.boolean(),
};

function InputPlayground({ version }: { version: string }) {
  type P = { label: string; placeholder: string; variant: string; validationState: string; size: string; prefix: string; suffix: string; counter: string; required: boolean; disabled: boolean } & Record<"iconLeft" | "iconRight" | "button" | "clearable" | "kbd", boolean>;
  const tree = (p: P) =>
    h(
      "Input.Root",
      { validationState: p.validationState === "default" ? undefined : p.validationState, size: p.size === "lg" ? undefined : p.size },
      h("Input.Label", { required: p.required || undefined }, p.label),
      h("Input.Field", {
        placeholder: p.placeholder,
        variant: p.variant === "ghost" ? "ghost" : undefined,
        defaultValue: p.clearable ? "1250" : undefined,
        disabled: p.disabled || undefined,
        prefix: p.prefix || undefined,
        suffix: p.suffix || undefined,
        counter: p.counter || undefined,
        iconLeft: p.iconLeft ? icon("CurrencyDollar") : undefined,
        iconRight: p.iconRight ? icon("Info") : undefined,
        clearable: p.clearable || undefined,
        kbd: p.kbd ? "/" : undefined,
        button: p.button ? h("Input.Button", { icon: icon("Copy"), "aria-label": "Copy" }) : undefined,
      }),
      p.validationState === "error" ? h("Input.ErrorMessage", null, "Over the account's limit.") : null,
      p.validationState === "success" ? h("Input.SuccessMessage", null, "Within the limit.") : null,
    );
  return (
    <Playground title="Input" controls={INPUT_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Input playground" items={[{ tree: tree(p), width: 280 }]} />}
    </Playground>
  );
}

const INPUT_GROUP_CONTROLS = {
  label: control.text("Amount"),
  placeholder: control.text("0.00"),
  picker: control.enum(["before", "after"], { default: "before", label: "Picker" }),
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  prefix: control.text("", { label: "Prefix" }),
  disabled: control.boolean(),
};

// A currency before an amount, or a period after a limit.
function InputGroupPlayground({ version }: { version: string }) {
  type P = { label: string; placeholder: string; picker: string; size: string; validationState: string; prefix: string; disabled: boolean };
  const tree = (p: P) => {
    const after = p.picker === "after";
    const field = h("Input.Field", { placeholder: p.placeholder, inputMode: "decimal", prefix: p.prefix || undefined, disabled: p.disabled || undefined });
    const select = after ? picker(LIMIT_PERIODS, "month", "Period") : picker(CURRENCIES, "usd", "Currency");
    return h(
      "Input.Root",
      { size: p.size === "lg" ? undefined : p.size, validationState: p.validationState === "default" ? undefined : p.validationState },
      h("Input.Label", null, p.label),
      h("InputGroup", null, ...(after ? [field, select] : [select, field])),
      p.validationState === "error" ? h("Input.ErrorMessage", null, "Over the account's limit of $100,000.") : null,
      p.validationState === "success" ? h("Input.SuccessMessage", null, "Within the limit.") : null,
    );
  };
  return (
    <Playground title="Input group" controls={INPUT_GROUP_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Input group playground" items={[{ tree: tree(p), width: 300 }]} minHeight={320} />}
    </Playground>
  );
}

// A list long enough to search.
const MANY_CARDS = [
  ...CARDS,
  ...["Marketing", "Payroll", "Software", "Events", "Hardware", "Office", "Recruiting", "Legal", "Research"].map((name) => ({ value: name.toLowerCase(), label: `${name} card` })),
];

const SELECT_CONTROLS = {
  label: control.text("Charge to"),
  placeholder: control.text("Pick a card"),
  variant: control.enum(["default", "ghost"], { default: "default" }),
  // auto: the variant's own, fit for ghost and full for a field.
  width: control.enum(["auto", "fit", "full"], { default: "auto" }),
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  picked: control.boolean({ default: true, label: "Picked" }),
  search: control.boolean({ label: "Search" }),
  iconLeft: control.boolean({ label: "Left icon" }),
  prefix: control.text("", { label: "Prefix" }),
};

type SelectPlaygroundProps = {
  label: string;
  placeholder: string;
  variant: string;
  width: string;
  size: string;
  validationState: string;
  picked: boolean;
  search: boolean;
  iconLeft: boolean;
  prefix: string;
};

function SelectPlayground({ version }: { version: string }) {
  const tree = (p: SelectPlaygroundProps) => {
    const ghost = p.variant === "ghost";
    const items = p.search ? MANY_CARDS : CARDS;
    const select = h(
      "Select.Root",
      {
        items,
        ...(p.picked ? { defaultValue: "ops" } : {}),
        // A ghost select stands alone, so it takes its size and name itself.
        ...(ghost ? { variant: "ghost", ...(p.size === "lg" ? {} : { size: p.size }) } : {}),
        ...(p.search ? { search: "Search cards" } : {}),
        ...(p.width === "auto" ? {} : { width: p.width }),
      },
      h(
        "Select.Trigger",
        { iconLeft: p.iconLeft ? icon("CreditCard") : undefined, prefix: p.prefix || undefined, ...(ghost ? { "aria-label": p.label } : {}) },
        h("Select.Value", p.placeholder ? { placeholder: p.placeholder } : null),
        h("Select.Icon"),
      ),
      p.search ? h("Select.Popup", { empty: "No cards match" }) : h("Select.Popup", null, ...items.map((c) => h("Select.Item", { value: c.value }, c.label))),
    );
    if (ghost) return select;
    return h(
      "Input.Root",
      { size: p.size === "lg" ? undefined : p.size, validationState: p.validationState === "default" ? undefined : p.validationState },
      h("Input.Label", null, p.label),
      select,
    );
  };
  return (
    <Playground title="Select" controls={SELECT_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => (
        // A ghost select is as wide as its value, so only the field gets a width.
        <SystemFrame system={SYSTEM} version={version} title="Select playground" items={[{ tree: tree(p), ...(p.variant === "ghost" && p.width !== "full" ? {} : { width: 260 }) }]} minHeight={360} />
      )}
    </Playground>
  );
}

const TABS_CONTROLS = {
  orientation: control.enum(["horizontal", "vertical"], { default: "horizontal" }),
  divider: control.boolean({ default: true }),
  icons: control.boolean({ default: true, label: "Icons" }),
  counts: control.boolean({ default: false }),
  counterColor: control.enum(["neutral", "accent", "danger"], { default: "neutral", label: "Counter color" }),
  danger: control.boolean({ label: "Danger tab" }),
};

function TabsPlayground({ version }: { version: string }) {
  const tree = (p: { orientation: string; divider: boolean; icons: boolean; counts: boolean; counterColor: string; danger: boolean }) =>
    tabs(
      {
        orientation: p.orientation === "horizontal" ? undefined : p.orientation,
        divider: (p.divider && p.orientation === "horizontal") || undefined,
      },
      p.counts,
      false,
      p.danger,
      { icons: p.icons, counterColor: p.counterColor },
    );
  return (
    <Playground title="Tabs" controls={TABS_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) =>
        p.orientation === "vertical" ? (
          <SystemFrame system={SYSTEM} version={version} title="Tabs playground" items={[{ tree: tree(p) }]} minHeight={200} />
        ) : (
          <SystemFrame system={SYSTEM} version={version} title="Tabs playground" items={[{ tree: tree(p) }]} layout="fill" />
        )
      }
    </Playground>
  );
}

const TABLE_CONTROLS = {
  lines: control.enum(["double", "single"], { default: "double" }),
  selection: control.enum(["none", "hover", "always"], { default: "hover" }),
  pin: control.enum(["none", "first", "first + actions", "more"], { default: "first + actions", label: "Pinned columns" }),
  visual: control.enum(["icon", "avatar icon", "avatar initials", "entity", "crypto", "none"], { default: "avatar icon", label: "Name visual" }),
  sortable: control.boolean({ default: true, label: "Sortable" }),
  cellActions: control.boolean({ default: true, label: "Cell actions" }),
  rowActions: control.boolean({ default: true, label: "Row actions" }),
  clickable: control.boolean({ default: true, label: "Clickable rows" }),
  bordered: control.boolean(),
  empty: control.boolean({ label: "Empty" }),
};

const PLAY_ROWS = [
  { merchant: "Figma", category: "Software", icon: "Storefront", card: "Design team", last4: "4021", art: "gold", coin: "usdc", account: "Operating", memo: "Annual seats for the design team, renewed", date: "Dec 14", amount: "$14,250.00" },
  { merchant: "Amazon Web Services", category: "Cloud hosting", icon: "Cloud", card: "Engineering", last4: "1187", art: "black", coin: "ethereum", account: "Operating", memo: "November compute and storage", date: "Dec 12", amount: "$6,104.87" },
  { merchant: "United Airlines", category: "Travel", icon: "Airplane", card: "Maya Chen", last4: "7750", art: "virtual", coin: "base", account: "Travel", memo: "SFO to JFK for the customer summit", date: "Dec 9", amount: "$842.10" },
  { merchant: "Sweetgreen", category: "Meals", icon: "ForkKnife", card: "Office", last4: "3302", art: "silver", coin: "solana", account: "Office", memo: "Team lunch on launch day", date: "Dec 8", amount: "$318.44" },
  { merchant: "Gusto", category: "Payroll", icon: "Users", card: "Finance", last4: "9014", art: "partner", coin: "usdc", account: "Payroll", memo: "December payroll run, first half", date: "Dec 5", amount: "$48,912.33" },
  { merchant: "PG&E", category: "Utilities", icon: "Lightning", card: "Office", last4: "3302", art: "silver", coin: "ethereum", account: "Office", memo: "Electricity for the San Francisco office", date: "Dec 2", amount: "$1,206.58" },
] as const;

type TablePlayValues = {
  lines: string;
  selection: string;
  pin: string;
  visual: string;
  sortable: boolean;
  cellActions: boolean;
  rowActions: boolean;
  clickable: boolean;
  bordered: boolean;
  empty: boolean;
};

/** The playground's table: wider than its canvas, so it scrolls sideways and pinned columns show. */
const playTable = (p: TablePlayValues) => {
  const double = p.lines === "double";
  const pinStart = p.pin !== "none";
  const pinActions = p.pin === "first + actions" || p.pin === "more";
  const pinMore = p.pin === "more";
  const sort = (key: string) => (p.sortable ? { sortKey: key } : {});
  const act = (label?: string) => (p.cellActions ? { onClick: noop(), ...(label ? { actionLabel: label } : {}) } : {});
  const lead = (r: (typeof PLAY_ROWS)[number]) =>
    p.visual === "icon"
      ? { icon: icon(r.icon) }
      : p.visual === "avatar icon"
        ? { avatar: { name: r.merchant, icon: icon(r.icon) } }
        : p.visual === "avatar initials"
        ? { avatar: { name: r.merchant } }
        : p.visual === "entity"
          ? { entity: { type: "card", ...(r.art === "virtual" ? {} : { variant: r.art }) } }
          : p.visual === "crypto"
            ? { crypto: r.coin }
            : {};
  return h(
    "Table.Root",
    {
      "aria-label": "Transactions",
      ...(double ? {} : { lines: "single" }),
      ...(p.selection === "none" ? {} : { selectionMode: "multiple", defaultSelectedKeys: [PLAY_ROWS[1].merchant] }),
      ...(p.selection === "always" ? { selection: "always" } : {}),
      ...(p.bordered ? { bordered: true } : {}),
      ...(p.sortable ? { defaultSort: { column: "amount", direction: "descending" } } : {}),
    },
    h(
      "Table.Header",
      null,
      h("Table.HeaderCell", { ...sort("merchant"), ...(pinStart ? { pin: "start" } : {}) }, "Merchant"),
      h("Table.HeaderCell", pinMore ? { pin: "start" } : null, "Category"),
      h("Table.HeaderCell", null, "Card"),
      h("Table.HeaderCell", null, "Account"),
      h("Table.HeaderCell", null, "Memo"),
      h("Table.HeaderCell", null, "Status"),
      h("Table.HeaderCell", { ...sort("date"), ...(pinMore ? { pin: "end" } : {}) }, "Date"),
      h("Table.HeaderCell", { align: "end", ...sort("amount"), ...(pinMore ? { pin: "end" } : {}) }, "Amount"),
      p.rowActions ? h("Table.HeaderCell", pinActions ? { pin: "end" } : null, h("span", { className: "sr-only" }, "Actions")) : null,
    ),
    h(
      "Table.Body",
      p.empty ? { empty: h("Table.Empty", { icon: icon("Receipt"), title: "No transactions yet", description: "Card spend and payments show up here as they post." }) } : null,
      ...(p.empty
        ? []
        : PLAY_ROWS.map((r, i) =>
            h(
              "Table.Row",
              {
                id: r.merchant,
                textValue: r.merchant,
                ...(p.clickable ? { onClick: noop() } : {}),
                ...(p.clickable && i === 0 ? { current: true } : {}),
              },
              h("Table.Cell", { ...lead(r), ...(double ? { subtitle: r.category } : {}) }, r.merchant),
              h("Table.Cell", act(`Filter by ${r.category}`), r.category),
              h("Table.Cell", { entity: { type: "card", ...(r.art === "virtual" ? {} : { variant: r.art }) }, last4: r.last4, ...act() }, r.card),
              h("Table.Cell", act(), r.account),
              h("Table.Cell", act(), r.memo),
              h("Table.Cell", null, h("Badge", { color: i === 2 ? "warning" : "success" }, i === 2 ? "Needs receipt" : "Complete")),
              h("Table.Cell", act(), r.date),
              h("Table.Cell", { align: "end", numeric: true, ...act() }, r.amount),
              p.rowActions ? h("Table.ActionsCell", null, h("IconButton", { size: "md", icon: icon("DotsThree"), label: `More for ${r.merchant}` })) : null,
            ),
          )),
    ),
  );
};

const SPREADSHEET_CONTROLS = {
  visual: control.enum(["logo", "icon", "avatar icon", "avatar initials", "entity", "crypto", "none"], { default: "logo", label: "Name visual" }),
  marks: control.boolean({ default: true, label: "Marks" }),
  pinned: control.boolean({ default: true, label: "Pinned columns" }),
  empty: control.boolean({ label: "Empty" }),
};

function SpreadsheetPlayground({ version }: { version: string }) {
  const tree = (p: { visual: string; marks: boolean; pinned: boolean; empty: boolean }) =>
    ledgerSheet({ visual: p.visual as SheetVisual, marks: p.marks, pinned: p.pinned, empty: p.empty });
  return (
    <Playground title="Spreadsheet" resizable controls={SPREADSHEET_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Spreadsheet playground" items={[{ tree: tree(p) }]} layout="fill" minHeight={460} />}
    </Playground>
  );
}

function TablePlayground({ version }: { version: string }) {
  return (
    <Playground title="Table" resizable controls={TABLE_CONTROLS} code={(p) => toJsx(playTable(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Table playground" items={[{ tree: playTable(p) }]} layout="fill" minHeight={460} />}
    </Playground>
  );
}

const DRAWER_CONTROLS = {
  placement: control.enum(["right", "left", "bottom", "full"], { default: "right" }),
  dots: control.boolean(),
  dividers: control.boolean({ default: true }),
  title: control.text("New card for Maya Chen", { label: "Title" }),
};

function DrawerPlayground({ version }: { version: string }) {
  const tree = (p: { placement: string; dots: boolean; dividers: boolean; title: string }) => drawer(p.placement, p.title, { dots: p.dots, dividers: p.dividers });
  return (
    <Playground title="Drawer" controls={DRAWER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Drawer playground" items={[{ tree: tree(p) }]} minHeight={480} />}
    </Playground>
  );
}

const DIALOG_CONTROLS = {
  size: control.enum(["md", "sm", "lg"], { default: "md" }),
  color: control.enum(["default", "danger"], { default: "default" }),
  dividers: control.boolean({ default: true }),
  alert: control.boolean(),
  body: control.boolean({ default: true, label: "Dialog.Body" }),
  avatar: control.boolean({ label: "Header avatar" }),
  side: control.enum(["none", "left", "right"], { default: "none", label: "Side column" }),
  sideSize: control.enum(["md", "sm", "lg"], { default: "md", label: "Column width" }),
  tabs: control.enum(["none", "two", "many"], { default: "none", label: "Header tabs" }),
  height: control.enum(["auto", "sm", "md", "lg"], { default: "auto" }),
  title: control.text("Rename card", { label: "Title" }),
};

function DialogPlayground({ version }: { version: string }) {
  const tree = (p: { size: string; height: string; color: string; dividers: boolean; alert: boolean; body: boolean; avatar: boolean; side: string; sideSize: string; tabs: string; title: string }) =>
    p.tabs === "none"
      ? dialog({ ...p, left: p.side === "left", preview: p.side === "right" })
      : tabbedDialog({ size: p.size, height: p.height === "auto" ? "md" : p.height, dividers: p.dividers, overflow: p.tabs === "many", avatar: p.avatar, left: p.side === "left", right: p.side === "right", sideSize: p.sideSize, title: p.title });
  return (
    <Playground fullBleed title="Dialog" controls={DIALOG_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p, { expanded }) => <SystemFrame system={SYSTEM} version={version} title="Dialog playground" items={[{ tree: tree(p) }]} minHeight={400} fill={expanded} />}
    </Playground>
  );
}

const TOAST_CONTROLS = {
  color: control.enum(["neutral", "success", "info", "warning", "danger"], { default: "success" }),
  loading: control.boolean(),
  title: control.text("Card frozen", { label: "Title" }),
  description: control.text("Maya Chen's card ending 4242", { label: "Description" }),
  action: control.text("", { label: "Action" }),
};

function ToastPlayground({ version }: { version: string }) {
  const tree = (p: { color: string; loading: boolean; title: string; description: string; action: string }) =>
    toasts(
      toastTrigger("Show the toast", {
        color: p.color === "neutral" ? undefined : p.color,
        loading: p.loading || undefined,
        title: p.title,
        description: p.description || undefined,
        actionProps: p.action ? { children: p.action } : undefined,
      }),
    );
  return (
    <Playground title="Toast" controls={TOAST_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Toast playground" items={[{ tree: tree(p) }]} minHeight={240} />}
    </Playground>
  );
}

const TOOLTIP_CONTROLS = {
  side: control.enum(["top", "right", "bottom", "left"], { default: "top" }),
  align: control.enum(["center", "start", "end"], { default: "center" }),
  color: control.enum([...TINTS], { default: "neutral" }),
  icon: control.boolean({ label: "Icon" }),
  content: control.text("Download as CSV", { label: "Content" }),
};

function TooltipPlayground({ version }: { version: string }) {
  const tree = (p: { side: string; align: string; color: string; icon: boolean; content: string }) => {
    const props = { side: p.side === "top" ? undefined : p.side, align: p.align === "center" ? undefined : p.align, color: p.color === "neutral" ? undefined : p.color, icon: p.icon || undefined };
    return tooltip(h("Button", { variant: "solid-neutral" }, "Export"), p.content, Object.values(props).some((v) => v !== undefined) ? props : null);
  };
  return (
    <Playground title="Tooltip" controls={TOOLTIP_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Tooltip playground" items={[{ tree: tree(p) }]} minHeight={160} />}
    </Playground>
  );
}

const HOVER_CARD_CONTROLS = {
  side: control.enum(["bottom", "top", "right", "left"], { default: "bottom" }),
  align: control.enum(["center", "start", "end"], { default: "center" }),
  color: control.enum([...TINTS], { default: "neutral" }),
};

function HoverCardPlayground({ version }: { version: string }) {
  const tree = (p: { side: string; align: string; color: string }) => {
    const props = { side: p.side === "bottom" ? undefined : p.side, align: p.align === "center" ? undefined : p.align, color: p.color === "neutral" ? undefined : p.color };
    return hoverCard(h("Button", { variant: "link-neutral" }, "Available balance"), balanceParts(), Object.values(props).some((v) => v !== undefined) ? props : null);
  };
  return (
    <Playground title="Hover card" controls={HOVER_CARD_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Hover card playground" items={[{ tree: tree(p) }]} minHeight={260} />}
    </Playground>
  );
}

const CHECKBOX_CONTROLS = {
  label: control.text("Email me when a request needs approval", { label: "Label" }),
  description: control.text("", { label: "Description" }),
  checked: control.enum(["unchecked", "checked", "indeterminate"], { default: "checked" }),
  labelPosition: control.enum(["end", "start"], { default: "end", label: "Label position" }),
  disabled: control.boolean(),
};

function CheckboxPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; description: string; checked: string; labelPosition: string; disabled: boolean }) =>
    checkbox(
      p.label,
      { labelPosition: p.labelPosition === "end" ? undefined : p.labelPosition, disabled: p.disabled || undefined },
      { defaultChecked: p.checked === "checked" || undefined, indeterminate: p.checked === "indeterminate" || undefined },
      p.description || undefined,
    );
  return (
    <Playground title="Checkbox" resizable controls={CHECKBOX_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Checkbox playground" layout="fill" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const SWITCH_CONTROLS = {
  label: control.text("Lock cards abroad", { label: "Label" }),
  description: control.text("Card payments outside the US are declined until you turn this off.", { label: "Description" }),
  checked: control.boolean({ default: true, label: "On" }),
  size: control.enum(["md", "sm"], { default: "md" }),
  labelPosition: control.enum(["end", "start"], { default: "end", label: "Label position" }),
  disabled: control.boolean(),
};

function SwitchPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; description: string; checked: boolean; size: string; labelPosition: string; disabled: boolean }) =>
    switchRow(p.label, { size: p.size === "md" ? undefined : p.size, labelPosition: p.labelPosition === "end" ? undefined : p.labelPosition, disabled: p.disabled || undefined }, { defaultChecked: p.checked || undefined }, p.description || undefined);
  return (
    <Playground title="Switch" resizable controls={SWITCH_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Switch playground" layout="fill" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const POPOVER_CONTROLS = {
  title: control.text("Waiting on Maya Chen", { label: "Title" }),
  side: control.enum(["bottom", "top", "left", "right"], { default: "bottom" }),
  align: control.enum(["center", "start", "end"], { default: "center" }),
  size: control.enum(["sm", "md", "lg", "content"], { default: "md" }),
  arrow: control.boolean(),
};

function PopoverPlayground({ version }: { version: string }) {
  const tree = (p: { title: string; side: string; align: string; size: string; arrow: boolean }) =>
    popover("Why pending?", {
      side: p.side === "bottom" ? undefined : p.side,
      align: p.align === "center" ? undefined : p.align,
      size: p.size === "md" ? undefined : p.size,
      arrow: p.arrow || undefined,
    }, p.title);
  return (
    <Playground title="Popover" controls={POPOVER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Popover playground" items={[{ tree: tree(p) }]} minHeight={260} />}
    </Playground>
  );
}

const RADIO_GROUP_CONTROLS = {
  label: control.text("Pay with", { label: "Group label" }),
  descriptions: control.boolean({ label: "Descriptions" }),
  labelPosition: control.enum(["end", "start"], { default: "end", label: "Label position" }),
  disabled: control.boolean(),
};

function RadioGroupPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; descriptions: boolean; labelPosition: string; disabled: boolean }) =>
    radioGroup({ label: p.label || undefined, "aria-label": p.label ? undefined : "Pay with", disabled: p.disabled || undefined }, p.descriptions, undefined, p.labelPosition === "end" ? undefined : p.labelPosition);
  return (
    <Playground title="Radio group" resizable controls={RADIO_GROUP_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Radio group playground" layout="fill" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const MENU_CONTROLS = {
  align: control.enum(["start", "center", "end"], { default: "start" }),
  icons: control.boolean({ label: "Icons" }),
  shortcuts: control.boolean({ default: true, label: "Shortcuts" }),
  submenu: control.boolean({ default: true, label: "Submenu" }),
  danger: control.boolean({ default: true, label: "Danger item" }),
};

function MenuPlayground({ version }: { version: string }) {
  const tree = (p: { align: string; icons: boolean; shortcuts: boolean; submenu: boolean; danger: boolean }) =>
    h(
      "Menu.Root",
      null,
      h("Menu.Trigger", null, h("Button", { variant: "solid-neutral" }, "Actions", h("Button.Icon", { icon: icon("CaretDown") }))),
      h(
        "Menu.Popup",
        p.align === "start" ? null : { align: p.align },
        h("Menu.Item", { icon: p.icons ? icon("PencilSimple") : undefined, shortcut: p.shortcuts ? "E" : undefined }, "Rename"),
        h("Menu.Item", { icon: p.icons ? icon("Copy") : undefined, shortcut: p.shortcuts ? "D" : undefined }, "Duplicate"),
        p.submenu
          ? h("Menu.Submenu", null, h("Menu.SubmenuTrigger", { icon: p.icons ? icon("FolderSimple") : undefined }, "Move to"), h("Menu.Popup", null, h("Menu.Item", null, "Operations"), h("Menu.Item", null, "Travel")))
          : null,
        p.danger ? h("Menu.Separator") : null,
        p.danger ? h("Menu.Item", { icon: p.icons ? icon("Trash") : undefined, danger: true }, "Delete card") : null,
      ),
    );
  return (
    <Playground title="Menu" controls={MENU_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Menu playground" items={[{ tree: tree(p) }]} minHeight={260} />}
    </Playground>
  );
}

const TEXTAREA_CONTROLS = {
  label: control.text("Note to Maya"),
  placeholder: control.text("Optional"),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  count: control.boolean({ label: "maxLength 280" }),
  disabled: control.boolean(),
};

function TextareaPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; placeholder: string; validationState: string; size: string; count: boolean; disabled: boolean }) =>
    h(
      "Input.Root",
      { validationState: p.validationState === "default" ? undefined : p.validationState, size: p.size === "lg" ? undefined : p.size },
      h("Input.Label", null, p.label),
      h("Textarea", { placeholder: p.placeholder, maxLength: p.count ? 280 : undefined, disabled: p.disabled || undefined }),
      p.validationState === "error" ? h("Input.ErrorMessage", null, "Add a note so Maya knows what to change.") : null,
      p.validationState === "success" ? h("Input.SuccessMessage", null, "Saved.") : null,
    );
  return (
    <Playground title="Textarea" controls={TEXTAREA_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Textarea playground" items={[{ tree: tree(p), width: 320 }]} />}
    </Playground>
  );
}

const SEGMENTED_CONTROL_CONTROLS = {
  content: control.enum(["text", "icon and text", "icon only"], { default: "text", label: "Options" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  fullWidth: control.boolean(),
  disabled: control.boolean(),
};

function SegmentedControlPlayground({ version }: { version: string }) {
  const tree = (p: { content: string; size: string; fullWidth: boolean; disabled: boolean }) => {
    const rootProps = { size: p.size === "md" ? undefined : p.size, fullWidth: p.fullWidth || undefined, disabled: p.disabled || undefined };
    return p.content === "text" ? periods(rootProps) : views(p.content === "icon only", rootProps);
  };
  return (
    <Playground title="Segmented control" controls={SEGMENTED_CONTROL_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Segmented control playground" items={[{ tree: tree(p), width: p.fullWidth ? 400 : undefined }]} />}
    </Playground>
  );
}

const COMBOBOX_CONTROLS = {
  label: control.text("Vendor"),
  placeholder: control.text("Search vendors"),
  empty: control.text("No vendors match", { label: "Empty text" }),
  variant: control.enum(["default", "ghost"], { default: "default" }),
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  multiple: control.boolean(),
  picked: control.boolean({ default: true, label: "Picked" }),
};

function ComboboxPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; placeholder: string; empty: string; variant: string; size: string; validationState: string; multiple: boolean; picked: boolean }) =>
    h(
      "Input.Root",
      { size: p.size === "lg" ? undefined : p.size, validationState: p.validationState === "default" ? undefined : p.validationState },
      h("Input.Label", null, p.label),
      combobox(
        // A new key when multiple or picked flips, so the root starts again with that kind of value.
        { key: `${p.multiple}-${p.picked}`, items: VENDORS, variant: p.variant === "ghost" ? "ghost" : undefined, multiple: p.multiple || undefined, defaultValue: p.picked ? (p.multiple ? ["figma", "linear"] : "figma") : undefined },
        p.placeholder,
        p.empty,
      ),
    );
  return (
    <Playground title="Combobox" controls={COMBOBOX_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Combobox playground" items={[{ tree: tree(p), width: 300 }]} minHeight={380} />}
    </Playground>
  );
}

const ALERT_CONTROLS = {
  color: control.enum(["neutral", "info", "success", "warning", "danger"], { default: "warning", as: "select" }),
  layout: control.enum(["column", "row"], { default: "column" }),
  icon: control.boolean({ default: true, label: "Alert.Icon" }),
  description: control.boolean({ default: true, label: "Alert.Description" }),
  actions: control.boolean({ label: "Alert.Actions" }),
  dismiss: control.boolean({ label: "Alert.Dismiss" }),
};

function AlertPlayground({ version }: { version: string }) {
  const tree = (p: { color: string; layout: string; icon: boolean; description: boolean; actions: boolean; dismiss: boolean }) =>
    alert(p.color, { layout: p.layout === "column" ? undefined : p.layout, icon: p.icon, description: p.description, actions: p.actions, dismiss: p.dismiss });
  return (
    <Playground title="Alert" resizable controls={ALERT_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Alert playground" layout="fill" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const EMPTY_STATE_CONTROLS = {
  variant: control.enum(["default", "table"], { default: "default" }),
  description: control.boolean({ default: true, label: "EmptyState.Description" }),
  actions: control.boolean({ default: true, label: "EmptyState.Actions" }),
};

function EmptyStatePlayground({ version }: { version: string }) {
  const tree = (p: { variant: string; description: boolean; actions: boolean }) => {
    const state = emptyState({ variant: p.variant === "default" ? undefined : p.variant, description: p.description, actions: p.actions });
    return p.variant === "table"
      ? h("Table.Root", { "aria-label": "Bills" }, h("Table.Header", null, h("Table.HeaderCell", null, "Vendor"), h("Table.HeaderCell", null, "Due"), h("Table.HeaderCell", { align: "end" }, "Amount")), h("Table.Body", { empty: state }))
      : state;
  };
  return (
    <Playground title="Empty state" controls={EMPTY_STATE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Empty state playground" items={[{ tree: tree(p) }]} layout="fill" />}
    </Playground>
  );
}

const BREADCRUMBS_CONTROLS = {
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  crumbs: control.enum(["1", "2", "3", "4", "5", "6"], { default: "3", label: "Crumbs" }),
  icon: control.boolean({ default: true, label: "Breadcrumbs.Icon" }),
};

function BreadcrumbsPlayground({ version }: { version: string }) {
  const tree = (p: { size: string; crumbs: string; icon: boolean }) =>
    breadcrumbs({ size: p.size === "md" ? undefined : p.size }, (Number(p.crumbs) > 3 ? LONG_TRAIL.slice(-Number(p.crumbs)) : ["Cards", "Card groups", "Marketing"].slice(0, Number(p.crumbs))), p.icon);
  return (
    <Playground title="Breadcrumbs" controls={BREADCRUMBS_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Breadcrumbs playground" items={[{ tree: tree(p) }]} minHeight={240} />}
    </Playground>
  );
}

const PAYMENT_CARD_CONTROLS = {
  material: control.enum(["virtual", "silver", "gold", "black"], { default: "virtual" }),
  size: control.enum(["md", "sm", "lg"], { default: "md" }),
};

function PaymentCardPlayground({ version }: { version: string }) {
  const tree = (p: { material: string; size: string }) =>
    h("PaymentCard", p.material === "virtual" && p.size === "md" ? null : { ...(p.material === "virtual" ? {} : { material: p.material }), ...(p.size === "md" ? {} : { size: p.size }) });
  return (
    <Playground title="Payment card" controls={PAYMENT_CARD_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Payment card playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const COUNTER_CONTROLS = {
  children: control.text("3", { label: "Number" }),
  color: control.enum(["neutral", "accent", "success", "warning", "danger", "info"], { default: "accent", as: "select" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  inTab: control.boolean({ default: true, label: "In a tab" }),
  disabled: control.boolean(),
};

function CounterPlayground({ version }: { version: string }) {
  const tree = (p: { children: string; color: string; size: string; inTab: boolean; disabled: boolean }) => {
    const size = p.size === "md" ? undefined : p.size;
    const counter = h("Counter", { size, color: p.color === "neutral" ? undefined : p.color }, p.children);
    return p.inTab
      ? h("Tabs.Root", { defaultValue: "action", divider: true }, h("Tabs.List", null, h("Tabs.Tab", { value: "action", disabled: p.disabled || undefined }, "Action required", counter)))
      : h("Counter", { size, color: p.color === "neutral" ? undefined : p.color, disabled: p.disabled || undefined }, p.children);
  };
  return (
    <Playground title="Counter" controls={COUNTER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Counter playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const COLLAPSIBLE_CONTROLS = {
  variant: control.enum(["ghost-neutral", "solid-neutral"], { default: "ghost-neutral" }),
  caretPosition: control.enum(["end", "start"], { default: "end", label: "Caret position" }),
  caret: control.enum(["auto", "down", "right"], { default: "auto" }),
  disabled: control.boolean(),
};

function CollapsiblePlayground({ version }: { version: string }) {
  const tree = (p: { variant: string; caret: string; caretPosition: string; disabled: boolean }) =>
    collapsible(
      { disabled: p.disabled || undefined },
      {
        variant: p.variant === "ghost-neutral" ? undefined : p.variant,
        caret: p.caret === "auto" ? undefined : p.caret,
        caretPosition: p.caretPosition === "end" ? undefined : p.caretPosition,
      },
    );
  return (
    <Playground title="Collapsible" controls={COLLAPSIBLE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Collapsible playground" items={[{ tree: tree(p), width: 320 }]} minHeight={200} />}
    </Playground>
  );
}

const BUTTON_GROUP_CONTROLS = {
  variant: control.enum(["solid-neutral", "solid-filter", "solid-cta", "solid-danger"], { default: "solid-neutral", as: "select" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  fullWidth: control.boolean(),
};

function ButtonGroupPlayground({ version }: { version: string }) {
  const tree = (p: { variant: string; size: string; fullWidth: boolean }) => {
    const size = p.size === "md" ? undefined : p.size;
    const variant = p.variant === "solid-neutral" ? undefined : p.variant;
    return h(
      "ButtonGroup",
      { "aria-label": "Export", fullWidth: p.fullWidth || undefined },
      h("Button", { variant, size }, "Export CSV"),
      h("IconButton", { icon: icon("CaretDown"), label: "More export options", variant: p.variant, size, tooltip: false }),
    );
  };
  return (
    <Playground title="Button group" controls={BUTTON_GROUP_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Button group playground" items={[{ tree: tree(p), width: p.fullWidth ? 320 : undefined }]} />}
    </Playground>
  );
}

const CALENDAR_CONTROLS = {
  range: control.boolean(),
  twoMonths: control.boolean({ label: "Two months" }),
  limits: control.boolean({ label: "min · max · unavailable" }),
  disabled: control.boolean(),
};

function CalendarPlayground({ version }: { version: string }) {
  const tree = (p: { range: boolean; twoMonths: boolean; limits: boolean; disabled: boolean }) =>
    h("Calendar", {
      range: p.range || undefined,
      months: p.twoMonths ? 2 : undefined,
      "aria-label": p.range ? "Statement period" : "Payment date",
      defaultValue: p.range ? { start: "2026-12-08", end: "2026-12-18" } : "2026-12-18",
      min: p.limits ? "2026-12-07" : undefined,
      max: p.limits ? "2027-01-29" : undefined,
      unavailable: p.limits ? ["2026-12-24", "2026-12-25", "2027-01-01"] : undefined,
      disabled: p.disabled || undefined,
    });
  return (
    <Playground title="Calendar" controls={CALENDAR_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Calendar playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const DATE_PICKER_CONTROLS = {
  label: control.text("Payment date"),
  range: control.boolean(),
  presets: control.boolean({ label: "Presets (range)" }),
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  picked: control.boolean({ default: true, label: "Picked" }),
  disabled: control.boolean(),
};

function DatePickerPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; range: boolean; presets: boolean; size: string; validationState: string; picked: boolean; disabled: boolean }) =>
    datePicker(
      p.label,
      {
        range: p.range || undefined,
        defaultValue: p.picked ? (p.range ? RANGE_PRESETS[1].value : "2026-12-18") : undefined,
        presets: p.range && p.presets ? RANGE_PRESETS : undefined,
        disabled: p.disabled || undefined,
      },
      [p.validationState === "error" ? h("Input.ErrorMessage", null, "Pick a payment date.") : null],
      { size: p.size === "lg" ? undefined : p.size, validationState: p.validationState === "default" ? undefined : p.validationState },
    );
  return (
    <Playground title="Date picker" controls={DATE_PICKER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Date picker playground" items={[{ tree: tree(p), width: p.range ? 300 : 240 }]} minHeight={400} />}
    </Playground>
  );
}

const FILTER_PILL_CONTROLS = {
  kind: control.enum(["list", "search", "date", "sort"], { default: "list" }),
  label: control.text("Status"),
  multiple: control.boolean({ default: true, label: "Multiple (list)" }),
  conditional: control.boolean({ label: "Conditional (list)" }),
  icon: control.boolean({ default: true }),
  picked: control.boolean({ label: "Picked" }),
  disabled: control.boolean(),
};

function FilterPillPlayground({ version }: { version: string }) {
  const tree = (p: { kind: string; label: string; multiple: boolean; conditional: boolean; icon: boolean; picked: boolean; disabled: boolean }) => {
    const disabled = p.disabled || undefined;
    if (p.kind === "search") return h("FilterPill.Search", { label: p.label, defaultValue: p.picked ? "figma" : undefined, disabled });
    if (p.kind === "date") return h("FilterPill.Date", { defaultValue: p.picked ? "30" : undefined, disabled });
    if (p.kind === "sort") return h("FilterPill.Sort", { label: p.label, options: SORTS, defaultValue: p.picked ? "newest" : undefined, disabled });
    return h("FilterPill", {
      label: p.label,
      icon: p.icon ? icon("CircleDashed") : undefined,
      multiple: p.multiple || undefined,
      conditional: p.conditional || undefined,
      options: STATUSES,
      defaultValue: p.picked ? (p.multiple ? ["settled", "pending"] : "settled") : undefined,
      disabled,
    });
  };
  return (
    <Playground title="Filter pill" controls={FILTER_PILL_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Filter pill playground" items={[{ tree: tree(p) }]} minHeight={260} />}
    </Playground>
  );
}

const SEPARATOR_CONTROLS = {
  orientation: control.enum(["horizontal", "vertical"], { default: "horizontal" }),
  variant: control.enum(["subtle", "strong"], { default: "subtle" }),
};

function SeparatorPlayground({ version }: { version: string }) {
  const tree = (p: { orientation: string; variant: string }) => {
    const props = { variant: p.variant === "subtle" ? undefined : p.variant };
    return p.orientation === "vertical" ? inARow({ orientation: "vertical", ...props }) : stacked(props.variant ? props : null);
  };
  return (
    <Playground title="Separator" controls={SEPARATOR_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Separator playground" items={[{ tree: tree(p), width: p.orientation === "vertical" ? undefined : 260 }]} />}
    </Playground>
  );
}

const CARD_CONTROLS = {
  variant: control.enum(["default", "raised"], { default: "default" }),
  padding: control.enum(["md", "sm"], { default: "md" }),
  dividers: control.boolean(),
  header: control.boolean({ default: true, label: "Header" }),
  description: control.boolean({ default: true, label: "Description" }),
  action: control.boolean({ default: true, label: "Action" }),
  footer: control.boolean({ default: true, label: "Footer" }),
};

function CardPlayground({ version }: { version: string }) {
  type P = { variant: string; padding: string; dividers: boolean; header: boolean; description: boolean; action: boolean; footer: boolean };
  const tree = (p: P) => {
    const root: Record<string, PropValue> = {};
    if (p.variant !== "default") root.variant = p.variant;
    if (p.padding !== "md") root.padding = p.padding;
    if (p.dividers) root.dividers = true;
    return card({ header: p.header, description: p.description, action: p.action, footer: p.footer }, root);
  };
  return (
    <Playground title="Card" controls={CARD_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => (
        <SystemFrame
          system={SYSTEM}
          version={version}
          title="Card playground"
          // Raised sits on the gray panel it's made for.
          items={[{ tree: p.variant === "raised" ? grayPanel(tree(p)) : tree(p), width: p.padding === "sm" ? 340 : 420 }]}
        />
      )}
    </Playground>
  );
}

const SCROLL_AREA_CONTROLS = {
  orientation: control.enum(["vertical", "horizontal", "both"], { default: "vertical" }),
  fade: control.boolean({ default: true, label: "Fade" }),
  // Fade on and the scrollbar off is the default way to use it.
  scrollbar: control.boolean({ default: false, label: "Scrollbar" }),
  border: control.boolean({ default: false, label: "In a frame" }),
};

function ScrollAreaPlayground({ version }: { version: string }) {
  type P = { orientation: string; fade: boolean; scrollbar: boolean; border: boolean };
  const tree = (p: P) => {
    const frame = p.border ? "rounded-lg border border-neutral-normal-default" : "";
    const props: Record<string, PropValue> = {};
    if (p.orientation !== "vertical") props.orientation = p.orientation;
    if (p.fade) props.fade = true;
    if (!p.scrollbar) props.scrollbar = false;
    if (p.orientation === "horizontal") {
      if (frame) props.className = frame;
      // Room under the chips for the scrollbar, only when there is one.
      props.contentClassName = p.border ? "flex gap-2 p-3" : p.scrollbar ? "flex gap-2 pb-3" : "flex gap-2";
      return h("ScrollArea", props, ...scrollChips());
    }
    props.className = `${frame} h-60`.trim();
    return p.orientation === "both" ? h("ScrollArea", props, scrollGrid()) : h("ScrollArea", props, ...scrollRows());
  };
  return (
    <Playground title="Scroll area" controls={SCROLL_AREA_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Scroll area playground" items={[{ tree: tree(p), width: p.orientation === "vertical" ? 320 : 360 }]} />}
    </Playground>
  );
}

const FLOW_SHELL_CONTROLS = {
  header: control.enum(["switcher", "title", "none"], { default: "switcher", label: "Header" }),
  steps: control.boolean({ default: true, label: "Steps" }),
  aside: control.boolean({ default: true, label: "Side panel" }),
  ratio: control.enum(["40-60", "50-50", "60-40"], { default: "40-60", label: "Column ratio" }),
  width: control.enum(["narrow", "wide"], { default: "narrow", label: "Form width" }),
  footer: control.enum(["center", "between", "none"], { default: "center", label: "Footer" }),
};

function FlowShellPlayground({ version }: { version: string }) {
  type P = { header: string; steps: boolean; aside: boolean; ratio: string; width: string; footer: string };
  const tree = (p: P) =>
    h(
      "FlowShell.Root",
      { style: { height: 720 } },
      p.header === "none"
        ? null
        : p.header === "title"
          ? h("FlowShell.Header", { onClose: noop(), start: h("FlowShell.Title", { icon: icon("PaperPlaneTilt") }, "Send money") })
          : h(
              "FlowShell.Header",
              { onClose: noop() },
              h(
                "FlowShell.Switcher",
                { "aria-label": "Move money", value: "send", onValueChange: noop() },
                h("FlowShell.SwitcherItem", { value: "send", icon: icon("PaperPlaneTilt") }, "Send money"),
                h("FlowShell.SwitcherItem", { value: "add", icon: icon("PlusCircle") }, "Add funds"),
              ),
            ),
      h(
        "FlowShell.Body",
        p.ratio !== "40-60" ? { ratio: p.ratio } : null,
        p.steps ? h("FlowShell.Steps", null, sendSteps("details")) : null,
        h(
          "FlowShell.Main",
          p.width === "wide" ? { width: "wide" } : null,
          h("FlowShell.Heading", null, "Payment details"),
          h(
            "Form.Root",
            null,
            pick("Recipient", RECIPIENTS.map(([label]) => ({ value: label.toLowerCase(), label })), { defaultValue: "figma" }),
            h("Form.Row", null, textField("Amount", { prefix: "$", defaultValue: "14,250.00", inputMode: "decimal" }), pick("Method", [{ value: "ach", label: "ACH" }, { value: "wire", label: "Wire" }], { defaultValue: "ach" })),
            textField("Memo", { placeholder: "e.g. Invoice INV-2026-0100" }),
          ),
        ),
        p.aside ? h("FlowShell.Aside", null, paymentSummary()) : null,
      ),
      p.footer === "none"
        ? null
        : h(
            "FlowShell.Footer",
            p.footer === "between" ? { align: "between" } : null,
            p.footer === "between" ? h("FlowShell.Note", null, "Arrives Dec 18 by ACH") : null,
            p.footer === "between" ? h("div", { className: "flex gap-2" }, h("Button", { variant: "ghost-neutral" }, "Cancel payment"), h("Button", { variant: "solid-cta" }, "Continue")) : h("Button", { variant: "ghost-neutral" }, "Cancel payment"),
            p.footer === "between" ? null : h("Button", { variant: "solid-cta" }, "Continue"),
          ),
    );
  return (
    <Playground title="Flow shell" controls={FLOW_SHELL_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => (
        // A whole screen: drawn at three times the width, then zoomed out, so the steps and the side panel show.
        <div style={{ width: "300%", zoom: 1 / 3 }}>
          <SystemFrame system={SYSTEM} version={version} title="Flow shell playground" items={[{ tree: tree(p) }]} layout="fill" />
        </div>
      )}
    </Playground>
  );
}

const CHART_CONTROLS = {
  type: control.enum(["bar", "line"], { default: "bar" }),
  data: control.enum(["months", "90 days"], { default: "months", label: "Data" }),
  series: control.enum(["1", "2", "3"], { default: "3", label: "Series" }),
  stacked: control.boolean({ default: true, label: "Stacked (bars)" }),
  curve: control.enum(["linear", "step"], { default: "linear", label: "Curve (lines)" }),
  yAxis: control.enum(["auto", "on", "off"], { default: "auto", label: "Y axis" }),
  legend: control.enum(["bottom", "top", "none"], { default: "bottom", label: "Legend" }),
};

function ChartPlayground({ version }: { version: string }) {
  type P = { type: string; data: string; series: string; stacked: boolean; curve: string; yAxis: string; legend: string };
  const tree = (p: P) => {
    const daily = p.data === "90 days";
    const count = Number(p.series);
    // Months: spend by method; 90 days: cash and treasury, two at most.
    const series = daily ? BALANCE_SERIES.slice(0, Math.min(2, count)) : SPEND_SERIES.slice(0, count);
    const line = p.type === "line";
    return h("Chart", {
      "aria-label": daily ? "Balances, last 90 days" : "Spend by month, by method",
      ...(line ? { type: "line" } : {}),
      ...(!line && !p.stacked ? { stacked: false } : {}),
      ...(line && p.curve === "step" ? { curve: "step" } : {}),
      ...(p.yAxis === "on" ? { yAxis: true } : p.yAxis === "off" ? { yAxis: false } : {}),
      ...(p.legend !== "bottom" ? { legend: p.legend } : {}),
      data: daily ? DAILY_BALANCE : SPEND_BY_MONTH,
      index: daily ? "day" : "month",
      series,
    });
  };
  return (
    <Playground title="Chart" controls={CHART_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Chart playground" items={[{ tree: tree(p) }]} layout="fill" minHeight={340} />}
    </Playground>
  );
}

const UPLOAD_ZONE_CONTROLS = {
  icon: control.enum(["CloudArrowUp", "UploadSimple", "Receipt", "FilePdf", "Image"], { default: "CloudArrowUp", as: "select" }),
  text: control.enum(["default", "own"], { default: "default", label: "Text" }),
  multiple: control.boolean({ default: true, label: "Multiple" }),
  files: control.boolean({ label: "Picked files" }),
  disabled: control.boolean(),
};

function UploadZonePlayground({ version }: { version: string }) {
  type P = { icon: string; text: string; multiple: boolean; files: boolean; disabled: boolean };
  const tree = (p: P) => {
    const own = p.text === "own";
    // CloudArrowUp is the default: leave it out of the code.
    const shown = p.icon === "CloudArrowUp" ? undefined : icon(p.icon);
    const zone = h(
      "UploadZone.Root",
      { accept: own ? ".pdf" : BILL_TYPES, multiple: p.multiple || undefined, disabled: p.disabled || undefined, icon: own ? undefined : shown, onFilesChange: noop() },
      ...(own ? [h("UploadZone.Title", shown ? { icon: shown } : null, "Upload invoice"), h("UploadZone.Description", null, "PDF, up to 10 MB")] : []),
    );
    if (!p.files) return zone;
    return h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8 } },
      zone,
      h("UploadZone.File", { name: "figma-invoice-dec-2026.pdf", size: 182400, onRemove: noop() }),
      h("UploadZone.File", { name: "receipt-wework.jpg", uploading: true, onRemove: noop() }),
    );
  };
  return (
    <Playground title="Upload zone" controls={UPLOAD_ZONE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Upload zone playground" items={[{ tree: tree(p), width: 360 }]} />}
    </Playground>
  );
}

const STEPPER_CONTROLS = {
  size: control.enum(["lg", "md", "sm"], { default: "lg" }),
  min: control.enum(["none", "0", "1"], { default: "1", label: "Min" }),
  max: control.enum(["none", "10", "50"], { default: "50", label: "Max" }),
  step: control.enum(["1", "5", "10"], { default: "1", label: "Step" }),
  validationState: control.enum(["default", "error"], { default: "default", label: "Validation" }),
  disabled: control.boolean(),
};

function StepperPlayground({ version }: { version: string }) {
  type P = { size: string; min: string; max: string; step: string; validationState: string; disabled: boolean };
  const tree = (p: P) =>
    h(
      "Input.Root",
      { ...(p.size !== "lg" ? { size: p.size } : {}), ...(p.validationState !== "default" ? { validationState: p.validationState } : {}) },
      h("Input.Label", null, "No. of cards"),
      h("Stepper", {
        defaultValue: 1,
        ...(p.min !== "none" ? { min: Number(p.min) } : {}),
        ...(p.max !== "none" ? { max: Number(p.max) } : {}),
        ...(p.step !== "1" ? { step: Number(p.step) } : {}),
        ...(p.disabled ? { disabled: true } : {}),
      }),
      p.validationState === "error" ? h("Input.ErrorMessage", null, "Up to 50 at a time") : null,
    );
  return (
    <Playground title="Stepper" controls={STEPPER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Stepper playground" items={[{ tree: tree(p), width: 200 }]} />}
    </Playground>
  );
}

const SKELETON_CONTROLS = {
  shape: control.enum(["rect", "circle", "text"], { default: "rect" }),
  variant: control.enum(["solid", "pixels"], { default: "solid" }),
  lines: control.enum(["1", "2", "3", "4"], { default: "3", label: "Lines (text)" }),
  fade: control.boolean({ label: "Fade (pixels)" }),
};

function SkeletonPlayground({ version }: { version: string }) {
  const tree = (p: { shape: string; variant: string; lines: string; fade: boolean }) => {
    const variant = p.variant === "solid" ? undefined : p.variant;
    // Fade belongs to pixels; solid ignores it, so the code shows it only there.
    const fade = p.variant === "pixels" && p.fade ? true : undefined;
    return p.shape === "text"
      ? h("Skeleton", { variant, fade, shape: "text", lines: Number(p.lines) })
      : p.shape === "circle"
        ? h("Skeleton", { variant, fade, shape: "circle" })
        : h("Skeleton", { variant, fade, width: 160, height: 32 });
  };
  return (
    <Playground title="Skeleton" controls={SKELETON_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Skeleton playground" items={[{ tree: tree(p), width: 280 }]} />}
    </Playground>
  );
}

const SPINNER_CONTROLS = {
  size: control.enum(["sm", "md", "lg", "xl"], { default: "md" }),
  label: control.text("Loading", { label: "Label" }),
};

function SpinnerPlayground({ version }: { version: string }) {
  const tree = (p: { size: string; label: string }) => h("Spinner", { size: p.size === "md" ? undefined : p.size, label: p.label === "Loading" ? undefined : p.label });
  return (
    <Playground title="Spinner" controls={SPINNER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Spinner playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const AVATAR_BADGES = ["none", "money out", "money in", "scheduled", "Base", "Ethereum", "Solana"];
const AVATAR_BADGE_TREE: Record<string, PropValue> = {
  "money out": { icon: icon("ArrowDown"), color: "danger", label: "Money out" },
  "money in": { icon: icon("ArrowUp"), color: "success", label: "Money in" },
  scheduled: { icon: icon("Clock"), color: "neutral", label: "Scheduled" },
  Base: { crypto: "base" },
  Ethereum: { crypto: "ethereum" },
  Solana: { crypto: "solana" },
};
// The corners in the order badges take them.
const AVATAR_CORNERS = [
  ["bottomRight", "bottom-right", "Bottom right badge"],
  ["topRight", "top-right", "Top right badge"],
  ["bottomLeft", "bottom-left", "Bottom left badge"],
  ["topLeft", "top-left", "Top left badge"],
] as const;

const AVATAR_CONTROLS = {
  name: control.text("Maya Chen", { label: "Name" }),
  content: control.enum(["initials", "photo", "icon"], { default: "initials" }),
  size: control.enum(["xs", "sm", "md", "lg", "xl", "2xl"], { default: "md" }),
  variant: control.enum(["bordered", "borderless"], { default: "bordered" }),
  color: control.enum(["neutral", "accent", "info", "success", "warning", "danger"], { default: "neutral", as: "select" }),
  bottomRight: control.enum(AVATAR_BADGES, { default: "none", as: "select", label: "Bottom right badge" }),
  topRight: control.enum(AVATAR_BADGES, { default: "none", as: "select", label: "Top right badge" }),
  bottomLeft: control.enum(AVATAR_BADGES, { default: "none", as: "select", label: "Bottom left badge" }),
  topLeft: control.enum(AVATAR_BADGES, { default: "none", as: "select", label: "Top left badge" }),
};

type AvatarPlaygroundProps = { name: string; content: string; size: string; variant: string; color: string } & Record<(typeof AVATAR_CORNERS)[number][0], string>;

/** The chosen badges, most important corner first; each names its corner unless it's on the bottom right. */
function avatarBadges(p: AvatarPlaygroundProps): PropValue {
  const badges = AVATAR_CORNERS.filter(([key]) => p[key] !== "none").map(([key, corner]) => {
    const badge = AVATAR_BADGE_TREE[p[key]] as Record<string, PropValue>;
    return corner === "bottom-right" ? badge : { ...badge, corner };
  });
  return badges.length === 0 ? undefined : badges.length === 1 ? badges[0] : badges;
}

function AvatarPlayground({ version }: { version: string }) {
  const tree = (p: AvatarPlaygroundProps) =>
    h("Avatar", {
      name: p.name,
      src: p.content === "photo" ? MOCK_PHOTO : undefined,
      icon: p.content === "icon" ? icon("Bank") : undefined,
      size: p.size === "md" ? undefined : p.size,
      variant: p.variant === "bordered" ? undefined : p.variant,
      color: p.color === "neutral" ? undefined : p.color,
      badge: avatarBadges(p),
    });
  return (
    <Playground title="Avatar" controls={AVATAR_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Avatar playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const PROGRESS_BAR_CONTROLS = {
  label: control.text("Uploading 5 receipts", { label: "Label" }),
  value: control.enum(["0", "25", "60", "100", "null"], { default: "60", label: "Value" }),
  color: control.enum(["accent", "neutral", "info", "success", "warning", "danger"], { default: "accent", as: "select" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  showValue: control.boolean({ default: true, label: "ProgressBar.Value" }),
};

function ProgressBarPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; value: string; color: string; size: string; showValue: boolean }) =>
    h(
      "ProgressBar.Root",
      { value: p.value === "null" ? null : Number(p.value), color: p.color === "accent" ? undefined : p.color, size: p.size === "md" ? undefined : p.size },
      h("ProgressBar.Label", null, p.label),
      p.showValue ? h("ProgressBar.Value") : null,
      h("ProgressBar.Track"),
    );
  return (
    <Playground title="Progress bar" controls={PROGRESS_BAR_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Progress bar playground" items={[{ tree: tree(p), width: 300 }]} />}
    </Playground>
  );
}

const DESCRIPTION_LIST_CONTROLS = {
  layout: control.enum(["row", "stacked"], { default: "row" }),
  align: control.enum(["start", "end"], { default: "start" }),
  dividers: control.boolean({ default: true }),
  icons: control.boolean({ label: "Icons" }),
  sections: control.boolean({ label: "Sections" }),
  more: control.boolean({ label: "Show more" }),
  truncate: control.boolean({ label: "Truncate the memo" }),
  slot: control.boolean({ label: "Slot row" }),
};

function DescriptionListPlayground({ version }: { version: string }) {
  type P = { layout: string; align: string; dividers: boolean; icons: boolean; sections: boolean; more: boolean; truncate: boolean; slot: boolean };
  const tree = (p: P) => {
    const withIcon = (name: string) => (p.icons ? { icon: icon(name) } : {});
    const main = [
      p.slot ? h("DescriptionList.Slot", null, balanceCard) : null,
      detail("Status", h("Badge", { color: "success" }, "Settled")),
      detailWith("Transaction ID", withIcon("Hash"), copyAction("txn_8KQ2M4XR", "Copy transaction ID")),
      detailWith("Merchant", withIcon("Storefront"), "Figma"),
      detailWith("Memo", { ...withIcon("Note"), ...(p.truncate ? { truncate: true } : {}) }, "Team offsite in Lisbon: flights, hotel and two dinners"),
    ];
    const card = [
      detailWith("Card", withIcon("CreditCard"), h("DescriptionList.Action", { label: "Open card" }, "Operations · 4821")),
      detailWith("Cardholder", withIcon("User"), "Maya Chen"),
    ];
    const body = p.sections
      ? [h("DescriptionList.Section", { title: "Main details" }, ...main), h("DescriptionList.Section", { title: "Card details" }, ...card)]
      : [...main, ...card];
    const rootProps = { layout: p.layout === "row" ? undefined : p.layout, align: p.align === "start" ? undefined : p.align, dividers: p.dividers || undefined };
    return p.more
      ? h("DescriptionList.Root", rootProps, body[0], h("DescriptionList.More", null, ...body.slice(1)))
      : h("DescriptionList.Root", rootProps, ...body);
  };
  return (
    <Playground title="Description list" controls={DESCRIPTION_LIST_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Description list playground" items={[{ tree: tree(p), width: 380 }]} minHeight={420} />}
    </Playground>
  );
}

const LIST_ITEM_CONTROLS = {
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  variant: control.enum(["inset", "flush"], { default: "inset" }),
  leading: control.enum(["avatar", "entity icon", "icon", "none"], { default: "avatar", label: "Leading" }),
  flags: control.enum(["none", "one", "two"], { default: "none", label: "Flags" }),
  description: control.boolean({ default: true, label: "Description" }),
  descriptionPicture: control.enum(["none", "icon", "entity icon"], { default: "none", label: "Description picture" }),
  trailing: control.enum(["value", "badge", "none"], { default: "value", label: "Trailing" }),
  valuePicture: control.enum(["none", "icon", "entity icon"], { default: "none", label: "Value description picture" }),
  color: control.enum(["neutral", "muted", "danger"], { default: "neutral", label: "Row color" }),
  valueColor: control.enum(["row", "success", "danger"], { default: "row", label: "Value color" }),
  clickable: control.boolean({ default: true, label: "Clickable" }),
  isSelected: control.boolean({ label: "Selected" }),
  disabled: control.boolean({ label: "Disabled" }),
  actions: control.boolean({ label: "Actions" }),
  caret: control.boolean({ label: "Caret" }),
  control: control.enum(["none", "checkbox", "switch"], { default: "none", label: "Control" }),
};

// A picture before a description: a plain icon, or a card's art.
const descriptionPicture = (kind: string, name: string): Record<string, PropValue> | null =>
  kind === "icon" ? { icon: icon(name) } : kind === "entity icon" ? { entityIcon: { type: "card", variant: "black" } } : null;

// One flag, in the warning default, or two, the second in danger.
const playgroundFlags = (count: string): PropValue => {
  const one = h("ListItem.Flag", { label: "Missing memo" });
  return count === "one" ? one : [one, h("ListItem.Flag", { label: "Out of policy", icon: icon("Prohibit"), color: "danger" })];
};

function ListItemPlayground({ version }: { version: string }) {
  type P = { size: string; variant: string; leading: string; flags: string; description: boolean; descriptionPicture: string; trailing: string; valuePicture: string; color: string; valueColor: string; clickable: boolean; isSelected: boolean; disabled: boolean; actions: boolean; caret: boolean; control: string };
  const tree = (p: P) =>
    h(
      "ListItem.Root",
      {
        ...(p.size === "md" ? {} : { size: p.size }),
        ...(p.variant === "inset" ? {} : { variant: p.variant }),
        ...(p.clickable ? { onClick: noop() } : {}),
        ...(p.isSelected ? { isSelected: true } : {}),
        ...(p.disabled ? { disabled: true } : {}),
        ...(p.color === "neutral" ? {} : { color: p.color }),
      },
      // A checkbox first, for picking several rows; a switch at the end, for turning what the row is on or off.
      p.control === "checkbox" ? h("ListItem.Leading", null, h("Checkbox.Control", { "aria-label": "Select Figma" })) : null,
      p.leading === "avatar"
        ? h("ListItem.Leading", { avatar: { name: "Figma" } })
        : p.leading === "entity icon"
          ? h("ListItem.Leading", { entityIcon: { type: "card", variant: "virtual" } })
          : p.leading === "icon"
            ? h("ListItem.Leading", { icon: icon("Storefront") })
            : null,
      h(
        "ListItem.Content",
        null,
        h("ListItem.Title", p.flags === "none" ? null : { flags: playgroundFlags(p.flags) }, "Figma"),
        p.description ? h("ListItem.Description", descriptionPicture(p.descriptionPicture, "CreditCard"), "Card spend") : null,
      ),
      p.trailing === "value"
        ? h("ListItem.Trailing", null, h("ListItem.Value", p.valueColor === "row" ? null : { color: p.valueColor }, "$14,250.00"), p.description ? h("ListItem.Description", descriptionPicture(p.valuePicture, "Bank"), "Operations · 4821") : null)
        : p.trailing === "badge"
          ? h("ListItem.Trailing", null, h("Badge", { color: "success", size: "xs" }, "Settled"))
          : null,
      p.control === "switch" || p.actions
        ? h(
            "ListItem.Actions",
            null,
            p.control === "switch" ? h("Switch.Control", { "aria-label": "Figma card on" }) : null,
            p.actions ? h("IconButton", { icon: icon("DotsThree"), label: "More actions for Figma" }) : null,
          )
        : null,
      p.caret ? h("ListItem.Caret") : null,
    );
  return (
    <Playground title="List item" controls={LIST_ITEM_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="List item playground" items={[{ tree: tree(p), width: 400 }]} />}
    </Playground>
  );
}

const LIST_CONTROLS = {
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  variant: control.enum(["inset", "flush"], { default: "inset" }),
  dividers: control.boolean({ label: "Dividers" }),
  groups: control.boolean({ default: true, label: "Groups" }),
  pill: control.boolean({ label: "Date dividers" }),
  meta: control.boolean({ default: true, label: "Header meta" }),
  clickable: control.boolean({ default: true, label: "Clickable" }),
  selected: control.boolean({ label: "Select one" }),
};

function ListPlayground({ version }: { version: string }) {
  type P = { size: string; variant: string; dividers: boolean; groups: boolean; pill: boolean; meta: boolean; clickable: boolean; selected: boolean };
  const tree = (p: P) => {
    const row = (t: ListTx, picked = false) =>
      h(
        "ListItem.Root",
        p.clickable ? { onClick: noop(), ...(picked ? { isSelected: true } : {}) } : null,
        h("ListItem.Leading", { avatar: { name: t.merchant, icon: icon("ShoppingBag") } }),
        h("ListItem.Content", null, h("ListItem.Title", null, t.merchant), p.size === "sm" ? null : h("ListItem.Description", null, t.kind)),
        h("ListItem.Trailing", null, h("ListItem.Value", null, t.amount), p.size === "sm" ? null : h("ListItem.Description", null, t.method)),
      );
    const today = LIST_TX.slice(0, 3).map((t, i) => row(t, p.selected && i === 1));
    const earlier = LIST_TX_YESTERDAY.map((t) => row(t));
    const rootProps = {
      ...(p.size === "md" ? {} : { size: p.size }),
      ...(p.variant === "inset" ? {} : { variant: p.variant }),
      ...(p.dividers ? { dividers: true } : {}),
    };
    const body = p.groups
      ? [
          h("List.Group", { title: "Today", ...(p.pill ? { pill: true } : {}), ...(p.meta ? { meta: "$19,004.54" } : {}) }, ...today),
          h("List.Group", { title: "December 20, 2026", ...(p.pill ? { pill: true } : {}), ...(p.meta ? { meta: "$1,302.95" } : {}) }, ...earlier),
        ]
      : [...today, ...earlier];
    return h("List.Root", Object.keys(rootProps).length ? rootProps : null, ...body);
  };
  return (
    <Playground title="List" controls={LIST_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="List playground" items={[{ tree: p.variant === "flush" ? listCard(tree(p), true) : tree(p), width: 420 }]} minHeight={420} />}
    </Playground>
  );
}

const CHOICEBOX_CONTROLS = {
  type: control.enum(["radio", "checkbox"], { default: "radio" }),
  layout: control.enum(["column", "row"], { default: "column" }),
  controlPosition: control.enum(["end", "start"], { default: "end", label: "Control position" }),
  label: control.boolean({ default: true, label: "Group label" }),
  leading: control.enum(["icon", "avatar", "entity icon", "none"], { default: "icon", label: "Leading" }),
  description: control.boolean({ default: true, label: "Description" }),
  trailing: control.enum(["text", "badge", "counter", "none"], { default: "text", label: "Trailing" }),
  disabled: control.boolean({ label: "Disable one" }),
};
// What each payment way shows at its end, for each kind of trailing.
const CHOICE_PAY_BADGE = [{ color: "success", text: "Free" }, { color: "info", text: "Fast" }, { color: "neutral", text: "Fee" }];
const CHOICE_PAY_COUNT = ["12", "3", "1"];
const CHOICE_PAY_COLOR = ["neutral", "info", "success"];

function ChoiceboxPlayground({ version }: { version: string }) {
  type P = { type: string; layout: string; controlPosition: string; label: boolean; leading: string; description: boolean; trailing: string; disabled: boolean };
  const tree = (p: P) =>
    h(
      "Choicebox.Root",
      {
        ...(p.type === "checkbox" ? { type: "checkbox", defaultValue: ["ach"] } : { defaultValue: "ach" }),
        ...(p.label ? { label: "Pay with" } : { "aria-label": "Pay with" }),
        ...(p.layout === "column" ? {} : { layout: p.layout }),
        ...(p.controlPosition === "end" ? {} : { controlPosition: p.controlPosition }),
      },
      ...CHOICE_PAY.map((o, i) =>
        h("Choicebox.Item", {
          value: o.value,
          ...(p.leading === "icon"
            ? { icon: icon(o.icon) }
            : p.leading === "avatar"
              ? { avatar: { name: o.title, icon: icon(o.icon) } }
              : p.leading === "entity icon"
                ? { entityIcon: { type: "account", color: CHOICE_PAY_COLOR[i] } }
                : {}),
          title: o.title,
          ...(p.description ? { description: o.description } : {}),
          ...(p.trailing === "text"
            ? { trailing: o.trailing }
            : p.trailing === "badge"
              ? { trailing: h("Badge", { color: CHOICE_PAY_BADGE[i].color, size: "xs" }, CHOICE_PAY_BADGE[i].text) }
              : p.trailing === "counter"
                ? { trailing: h("Counter", null, CHOICE_PAY_COUNT[i]) }
                : {}),
          ...(p.disabled && i === 2 ? { disabled: true } : {}),
        }),
      ),
    );
  return (
    <Playground title="Choicebox" controls={CHOICEBOX_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Choicebox playground" items={[{ tree: tree(p), width: p.layout === "column" ? 420 : 640 }]} />}
    </Playground>
  );
}

const TRUNCATE_CONTROLS = {
  text: control.text(FILE, { label: "Text" }),
  position: control.enum(["end", "middle", "start"], { default: "end" }),
  keepStart: control.enum(["0", "4", "6"], { default: "0", label: "Keep start" }),
  keepEnd: control.enum(["0", "4", "8"], { default: "0", label: "Keep end" }),
  fill: control.boolean({ default: true, label: "Fill" }),
  width: control.enum(["120", "200", "320"], { default: "200", label: "Width" }),
};

function TruncatePlayground({ version }: { version: string }) {
  type P = { text: string; position: string; keepStart: string; keepEnd: string; fill: boolean; width: string };
  const tree = (p: P) =>
    h("Truncate", {
      position: p.position === "end" ? undefined : p.position,
      keepStart: p.keepStart === "0" ? undefined : Number(p.keepStart),
      keepEnd: p.keepEnd === "0" ? undefined : Number(p.keepEnd),
      fill: p.fill ? undefined : false,
    }, p.text);
  return (
    <Playground title="Truncate" controls={TRUNCATE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Truncate playground" items={[{ tree: text(tree(p)), width: Number(p.width) }]} />}
    </Playground>
  );
}

const TIMESTAMP_AGO: Record<string, number> = { "just now": 0, "5 minutes": 5 * MIN, "3 hours": 180 * MIN, "2 days": 2880 * MIN, "5 days": 7200 * MIN, "in 2 hours": -121 * MIN };
const TIMESTAMP_CONTROLS = {
  format: control.enum(["default", "accounting"], { default: "default" }),
  relative: control.boolean({ default: false, label: "Relative (default format)" }),
  time: control.enum(["auto", "on", "off"], { default: "auto", label: "Time" }),
  ago: control.enum(Object.keys(TIMESTAMP_AGO), { default: "5 minutes", as: "select", label: "When" }),
};

function TimestampPlayground({ version }: { version: string }) {
  type P = { format: string; relative: boolean; time: string; ago: string };
  const tree = (p: P) => {
    const accounting = p.format === "accounting";
    return h("Timestamp", {
      date: ago(TIMESTAMP_AGO[p.ago] ?? 0),
      format: accounting ? "accounting" : undefined,
      relative: p.relative && !accounting ? true : undefined,
      time: p.time === "auto" ? undefined : p.time === "on",
    });
  };
  return (
    <Playground title="Timestamp" controls={TIMESTAMP_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Timestamp playground" items={[{ tree: text(tree(p)) }]} />}
    </Playground>
  );
}

const ENTITY_ICON_CONTROLS = {
  type: control.enum(["card", "card-group", "account"], { default: "card" }),
  variant: control.enum([...CARD_ARTS], { default: "virtual", as: "select", label: "Card art" }),
  state: control.enum(["active", "paused", "disabled", "selected", "unselected"], { default: "active", as: "select" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  color: control.enum(["neutral", "accent", "info", "success", "warning", "danger"], { default: "neutral", as: "select", label: "Color (group, account)" }),
  tone: control.enum(["prominent", "subtle", "normal"], { default: "prominent", as: "select", label: "Tone (group, account)" }),
};

// Each type takes only some states; one it doesn't take falls back to its default.
const ENTITY_STATES: Record<string, string[]> = { card: ["active", "paused"], "card-group": ["active", "disabled"], account: ["selected", "unselected"] };

function EntityIconPlayground({ version }: { version: string }) {
  const tree = (p: { type: string; variant: string; state: string; size: string; color: string; tone: string }) => {
    const states = ENTITY_STATES[p.type] ?? [];
    const tinted = p.type !== "card";
    return h("EntityIcon", {
      type: p.type,
      variant: p.type === "card" && p.variant !== "virtual" ? p.variant : undefined,
      state: states.includes(p.state) && p.state !== states[0] ? p.state : undefined,
      size: p.size === "md" ? undefined : p.size,
      color: tinted && p.color !== "neutral" ? p.color : undefined,
      tone: tinted && p.tone !== "prominent" ? p.tone : undefined,
    });
  };
  return (
    <Playground title="Entity icon" controls={ENTITY_ICON_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Entity icon playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const PAGE_HEADER_CONTROLS = {
  title: control.text("Action center", { label: "Title" }),
  icon: control.boolean({ default: true, label: "Icon" }),
  actions: control.boolean({ default: true, label: "Actions" }),
  tabs: control.boolean({ default: true, label: "Tabs" }),
};

const AGGREGATIONS_CONTROLS = {
  count: control.enum(["1", "2", "3", "4"], { default: "3", label: "Items" }),
  progress: control.boolean({ label: "Progress circle" }),
};

const AGGREGATION_FIGURES: [string, string][] = [
  ["$65,162.33", "to approve"],
  ["7", "bills"],
  ["1", "overdue"],
  ["$12,387,075.69", "money in"],
];

function AggregationsPlayground({ version }: { version: string }) {
  const tree = (p: { count: string; progress: boolean }) => {
    const figures = AGGREGATION_FIGURES.slice(0, Number(p.count)).map(([value, label]) => h("Aggregations.Item", { value, label }));
    // The item with a progress circle comes first.
    if (p.progress) figures.splice(0, 1, h("Aggregations.Item", { progressCircle: { value: 3, max: 7 }, value: "3 of 7", label: "approved" }));
    return h("Aggregations.Root", null, ...figures);
  };
  return (
    <Playground title="Aggregations" controls={AGGREGATIONS_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Aggregations playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const TABLE_TOOLBAR_CONTROLS = {
  aggregations: control.boolean({ default: true, label: "Aggregations" }),
  filters: control.boolean({ default: true, label: "Filters" }),
  sort: control.boolean({ default: true, label: "TableToolbar.Actions (sort)" }),
};

function TableToolbarPlayground({ version }: { version: string }) {
  const tree = (p: Required<TableToolbarParts>) => tableToolbar(p);
  return (
    <Playground title="Table toolbar" controls={TABLE_TOOLBAR_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Table toolbar playground" items={[{ tree: tree(p) }]} layout="fill" minHeight={300} />}
    </Playground>
  );
}

function PageHeaderPlayground({ version }: { version: string }) {
  const tree = (p: Required<PageHeaderParts>) => pageHeader(p);
  return (
    <Playground title="Page header" controls={PAGE_HEADER_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Page header playground" items={[{ tree: tree(p) }]} layout="fill" />}
    </Playground>
  );
}

const PLAYGROUNDS: Record<string, (props: { version: string }) => React.ReactNode> = {
  button: ButtonPlayground,
  checkbox: CheckboxPlayground,
  "icon-button": IconButtonPlayground,
  badge: BadgePlayground,
  "inline-chip": InlineChipPlayground,
  input: InputPlayground,
  "input-group": InputGroupPlayground,
  select: SelectPlayground,
  tabs: TabsPlayground,
  table: TablePlayground,
  spreadsheet: SpreadsheetPlayground,
  switch: SwitchPlayground,
  "radio-group": RadioGroupPlayground,
  textarea: TextareaPlayground,
  "segmented-control": SegmentedControlPlayground,
  popover: PopoverPlayground,
  menu: MenuPlayground,
  combobox: ComboboxPlayground,
  alert: AlertPlayground,
  "empty-state": EmptyStatePlayground,
  breadcrumbs: BreadcrumbsPlayground,
  counter: CounterPlayground,
  "payment-card": PaymentCardPlayground,
  collapsible: CollapsiblePlayground,
  "button-group": ButtonGroupPlayground,
  calendar: CalendarPlayground,
  "date-picker": DatePickerPlayground,
  "filter-pill": FilterPillPlayground,
  separator: SeparatorPlayground,
  bleed: BleedPlayground,
  spinner: SpinnerPlayground,
  skeleton: SkeletonPlayground,
  card: CardPlayground,
  "upload-zone": UploadZonePlayground,
  stepper: StepperPlayground,
  chart: ChartPlayground,
  "flow-shell": FlowShellPlayground,
  "scroll-area": ScrollAreaPlayground,
  avatar: AvatarPlayground,
  "progress-bar": ProgressBarPlayground,
  "description-list": DescriptionListPlayground,
  "list-item": ListItemPlayground,
  list: ListPlayground,
  choicebox: ChoiceboxPlayground,
  truncate: TruncatePlayground,
  timestamp: TimestampPlayground,
  "entity-icon": EntityIconPlayground,
  "page-header": PageHeaderPlayground,
  "table-toolbar": TableToolbarPlayground,
  aggregations: AggregationsPlayground,
  drawer: DrawerPlayground,
  dialog: DialogPlayground,
  toast: ToastPlayground,
  tooltip: TooltipPlayground,
  "hover-card": HoverCardPlayground,
};

export function SlashPlayground({ id, version }: { id: string; version: string }) {
  const Shown = PLAYGROUNDS[id];
  return Shown ? <Shown version={version} /> : null;
}
