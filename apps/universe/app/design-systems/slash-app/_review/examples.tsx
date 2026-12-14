"use client";

// Slash app's examples and playgrounds, on the same canvases as Internal app's. What's on a canvas
// renders in a frame that loads Slash app's published version (see ../../_review/frame), so its
// styles never meet the page's. Each canvas's id is "example-" plus the id its spec tree links to.

import { Playground, control } from "@slash-universe/internal-app";
import { SystemFrame } from "../../_review/frame/system-frame";
import { h, icon, itemsJsx, noop, toJsx, wait, type FrameItem, type PropValue, type Tree } from "../../_review/frame/tree";

const SYSTEM = "slash-app";

type Canvas = {
  id: string;
  title: string;
  description: string;
  items: FrameItem[];
  layout?: "row" | "fill";
  /** For things that open over the canvas, like a select's list or a panel. */
  minHeight?: number;
};

// ---- Examples ------------------------------------------------------------------------------

const BUTTON: Canvas[] = [
  {
    id: "variants",
    title: "Solid",
    description: "CTA for the one main action, neutral for most, filter in a toolbar, accent for a brand moment, destructive to delete or reject.",
    items: [
      { caption: "solid-cta", tree: h("Button", { variant: "solid-cta" }, "Approve") },
      { caption: "solid-neutral", tree: h("Button", { variant: "solid-neutral" }, "Export") },
      { caption: "solid-filter", tree: h("Button", { variant: "solid-filter" }, "Created") },
      { caption: "solid-accent", tree: h("Button", { variant: "solid-accent" }, "Upgrade") },
      { caption: "solid-destructive", tree: h("Button", { variant: "solid-destructive" }, "Delete card") },
      { caption: "solid-destructive-subtle", tree: h("Button", { variant: "solid-destructive-subtle" }, "Reject") },
    ],
  },
  {
    id: "ghost-and-link",
    title: "Ghost and link",
    description: "Quiet actions in rows and toolbars; links inside text, with no height of their own.",
    items: [
      { caption: "ghost-neutral", tree: h("Button", { variant: "ghost-neutral" }, "Clear filters") },
      { caption: "ghost-accent", tree: h("Button", { variant: "ghost-accent" }, "See all") },
      { caption: "ghost-destructive", tree: h("Button", { variant: "ghost-destructive" }, "Remove") },
      { caption: "link-neutral", tree: h("Button", { variant: "link-neutral" }, "Details") },
      { caption: "link-accent", tree: h("Button", { variant: "link-accent" }, "View the policy") },
      { caption: "link-destructive", tree: h("Button", { variant: "link-destructive" }, "Cancel request") },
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
    description: "Ghost by default, for actions in rows and toolbars; solid where it needs an edge, like the close button beside a panel.",
    items: [
      { caption: "ghost-neutral", tree: h("IconButton", { icon: icon("DotsThree"), label: "More actions" }) },
      { caption: "solid-neutral", tree: h("IconButton", { icon: icon("X"), label: "Close", variant: "solid-neutral" }) },
      { caption: "solid-cta", tree: h("IconButton", { icon: icon("Plus"), label: "New request", variant: "solid-cta" }) },
      { caption: "solid-filter", tree: h("IconButton", { icon: icon("Funnel"), label: "Filters", variant: "solid-filter" }) },
      { caption: "ghost-destructive", tree: h("IconButton", { icon: icon("Trash"), label: "Delete", variant: "ghost-destructive" }) },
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
    title: "Sizes and counters",
    description: "Extra small in dense rows, medium as a chip to act on, and counters for a tab's count, accent when it needs attention.",
    items: [
      { caption: "xs", tree: h("Badge", { size: "xs", color: "info" }, "Processing") },
      { caption: "small", tree: h("Badge", { color: "info" }, "Processing") },
      { caption: "md", tree: h("Badge", { size: "md", type: "outlined" }, "Maya Chen") },
      { caption: "counter", tree: h("Badge", { size: "counter", type: "counter", color: "counter" }, "12") },
      { caption: "counter · accent", tree: h("Badge", { size: "counter", type: "counter", color: "accent" }, "3") },
    ],
  },
  {
    id: "slots",
    title: "Slots and radius",
    description: "Something before or after the label, a remove button, and a pill.",
    items: [
      { caption: "leftSlot", tree: h("Badge", { color: "success", leftSlot: h("Icon.CheckCircle", { weight: "fill" }) }, "Approved") },
      { caption: "removable", tree: h("Badge", { size: "md", type: "outlined", removable: true }, "Ops team") },
      { caption: "radius full", tree: h("Badge", { color: "warning", radius: "full" }, "Pending") },
      { caption: "disabled", tree: h("Badge", { color: "neutral", disabled: true }, "Draft") },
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
        tree: field("Limit", h("Input.Field", { defaultValue: "250000" }, h("Input.Left", null, "$")), [h("Input.ErrorMessage", null, "Over the account's limit of $100,000.")], { validationState: "error" }),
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
    description: "Regular, 40px, in forms and panels; small in a toolbar; extra small inline in a row.",
    items: (["regular", "sm", "xs"] as const).map((size) => ({
      caption: size,
      width: 220,
      tree: h("Input.Root", { size }, h("Input.Field", { placeholder: "Search", "aria-label": "Search" }, h("Input.Left", null, h("Icon.MagnifyingGlass")))),
    })),
  },
  {
    id: "parts",
    title: "Left, right, required, disabled",
    description: "A sign or an icon before the text, a unit after it, a required star, and a field that can't be changed.",
    items: [
      { caption: "Left · Right", width: 220, tree: field("Amount", h("Input.Field", { placeholder: "0.00" }, h("Input.Left", null, "$"), h("Input.Right", null, "USD"))) },
      { caption: "required", width: 220, tree: h("Input.Root", null, h("Input.Label", { required: true }, "Merchant"), h("Input.Field", { placeholder: "Figma" })) },
      { caption: "disabled", width: 220, tree: field("Account", h("Input.Field", { defaultValue: "Operating ••4821", disabled: true })) },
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
    h("Select.Content", null, ...CARDS.map((c) => h("Select.Item", { value: c.value }, c.label))),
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
    description: "Regular, small and extra small, like Input's.",
    minHeight: 200,
    items: (["regular", "sm", "xs"] as const).map((size) => ({ caption: size, width: 200, tree: select({ size, defaultValue: "travel", "aria-label": "Card" }) })),
  },
];

const tabs = (rootProps: Record<string, unknown> = {}, counts = true, disabled = false) =>
  h(
    "Tabs.Root",
    { defaultValue: "action", ...rootProps },
    h(
      "Tabs.List",
      null,
      h("Tabs.Tab", { value: "action" }, "Action required", counts ? h("Badge", { size: "counter", type: "counter", color: "accent" }, "3") : null),
      h("Tabs.Tab", { value: "pending" }, "Pending", counts ? h("Badge", { size: "counter", type: "counter", color: "accent" }, "2") : null),
      h("Tabs.Tab", { value: "completed" }, "Completed"),
      disabled ? h("Tabs.Tab", { value: "archived", disabled: true }, "Archived") : null,
    ),
  );

const TABS: Canvas[] = [
  { id: "default", title: "Page tabs", description: "Medium, under a page header, with counts that need attention in accent. The underline slides to the current tab.", layout: "fill", items: [{ tree: tabs({ className: "border-b border-neutral-normal-default" }) }] },
  { id: "sizes", title: "Small", description: "Inside a panel or a card.", layout: "fill", items: [{ tree: tabs({ size: "sm" }, false) }] },
  { id: "tones", title: "Boldest underline, and a disabled tab", description: "The darkest neutral for the underline.", layout: "fill", items: [{ tree: tabs({ tone: "boldest" }, false, true) }] },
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
      null,
      ...(opts.empty
        ? [h("Table.Empty", { colSpan: 4, title: "Nothing needs you", description: "Requests that need your approval show up here." })]
        : ROWS.map(([title, type, who, color, status, amount], i) =>
            h(
              "Table.Row",
              opts.clickable ? { onClick: noop(), selected: opts.selected === i || undefined } : null,
              h("Table.Cell", null, h("div", { className: "typography-body-medium text-neutral-prominent-default" }, title), rootProps.rowHeight === "compact" ? null : h("div", { className: "typography-caption-regular text-neutral-subtle-default" }, type)),
              h("Table.Cell", null, who),
              h("Table.Cell", null, h("Badge", { color }, status)),
              h("Table.Cell", { align: "end", numeric: true }, amount),
            ),
          )),
    ),
  );

const TABLE: Canvas[] = [
  { id: "default", title: "Clickable rows", description: "56px rows; a click opens the record, and the open one stays selected.", layout: "fill", items: [{ tree: table({}, { clickable: true, selected: 1 }) }] },
  { id: "compact", title: "Compact", description: "40px rows, one line each.", layout: "fill", items: [{ tree: table({ rowHeight: "compact" }) }] },
  { id: "bordered", title: "Bordered", description: "Rules between rows and columns, like an accounting table.", layout: "fill", items: [{ tree: table({ bordered: true, rowHeight: "compact" }) }] },
  { id: "empty", title: "Empty", description: "Why it's empty, and what shows up here.", layout: "fill", items: [{ tree: table({}, { empty: true }) }] },
];

const panel = (placement: string, title: string) =>
  h(
    "Panel.Root",
    { placement },
    h("Panel.Trigger", null, h("Button", { variant: "solid-neutral" }, "Open the panel")),
    h(
      "Panel.Container",
      null,
      h("Panel.XClose"),
      h(
        "Panel.Content",
        null,
        h("Panel.Header", null, h("Panel.Title", null, title), h("Panel.Description", null, "Card request · requested by Maya Chen")),
        h(
          "Panel.Body",
          null,
          h("div", { style: { display: "flex", flexDirection: "column", gap: 16 } },
            h("div", { className: "typography-caption-regular text-neutral-subtle-default" }, "Amount"),
            h("div", { className: "typography-h2-medium text-neutral-prominent-default" }, "$2,000.00"),
            h("Input.Root", null, h("Input.Label", null, "Note to Maya"), h("Input.Field", { placeholder: "Optional" })),
          ),
        ),
        h("Panel.Footer", null, h("Panel.Close", null, h("Button", { variant: "solid-destructive-subtle" }, "Reject")), h("Button", { variant: "solid-cta", onClick: wait(800) }, h("Button.Icon", { icon: icon("Check") }), "Approve")),
      ),
    ),
  );

const PANEL: Canvas[] = [
  { id: "right", title: "From the right", description: "The default, for a record's details beside its list. Open it; Esc or the button beside it closes it.", minHeight: 480, items: [{ caption: "right", tree: panel("right", "New card for Maya Chen") }] },
  { id: "center", title: "In the center", description: "Like a dialog, for a task of its own.", minHeight: 480, items: [{ caption: "center", tree: panel("center", "New card for Maya Chen") }] },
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
    description: "Boxes alone, each named with an aria-label. The header box is mixed while some rows are picked.",
    layout: "fill",
    items: [
      {
        tree: h(
          "Table.Root",
          { "aria-label": "Bills to pay", rowHeight: "compact" },
          h(
            "Table.Header",
            null,
            h("Table.HeaderCell", { style: { width: 40 } }, h("Checkbox.Control", { "aria-label": "Select all bills", indeterminate: true })),
            h("Table.HeaderCell", null, "Bill"),
            h("Table.HeaderCell", { align: "end" }, "Amount"),
          ),
          h(
            "Table.Body",
            null,
            ...PICK_ROWS.map(([bill, amount, picked]) =>
              h(
                "Table.Row",
                { selected: picked || undefined },
                h("Table.Cell", null, h("Checkbox.Control", { "aria-label": `Select ${bill}`, defaultChecked: picked || undefined })),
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
    items: (["regular", "sm", "xs"] as const).map((size) => ({ caption: size, width: 200, tree: h("Input.Root", { size }, h("DatePicker", { "aria-label": "Due date", defaultValue: "2026-12-18" })) })),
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
    description: "One pick or several. Once something is picked, the pill reads it and a button clears it. Over seven options, a search field narrows the list.",
    minHeight: 340,
    items: [
      { caption: "single", tree: h("FilterPill", { label: "Card", icon: icon("CreditCard"), options: [{ value: "ops", label: "Operations card" }, { value: "travel", label: "Travel card" }] }) },
      { caption: "multiple · picked", tree: h("FilterPill", { label: "Status", icon: icon("CircleDashed"), multiple: true, options: STATUSES, defaultValue: ["settled", "pending"] }) },
      { caption: "searchable", tree: h("FilterPill", { label: "Merchant", icon: icon("Storefront"), multiple: true, options: MERCHANTS }) },
    ],
  },
  {
    id: "kinds",
    title: "Search, date and sort",
    description: "Search opens a field and filters as people type; Enter closes it. Date picks one of Slash's ranges. Sort always has a value.",
    minHeight: 240,
    items: [
      { caption: "search", tree: h("FilterPill.Search", { label: "Search", defaultValue: "figma" }) },
      { caption: "date", tree: h("FilterPill.Date", { defaultValue: "30" }) },
      { caption: "sort", tree: h("FilterPill.Sort", { label: "Sort by", options: SORTS, defaultValue: "newest" }) },
      { caption: "disabled", tree: h("FilterPill", { label: "Status", options: STATUSES, disabled: true }) },
    ],
  },
];

const EXAMPLES: Record<string, Canvas[]> = {
  button: BUTTON,
  checkbox: CHECKBOX,
  "icon-button": ICON_BUTTON,
  badge: BADGE,
  input: INPUT,
  select: SELECT,
  tabs: TABS,
  table: TABLE,
  panel: PANEL,
  calendar: CALENDAR,
  "date-picker": DATE_PICKER,
  "filter-pill": FILTER_PILL,
};

/** An entry's canvases, each rendered in a frame of the given version. */
export function SlashExamples({ id, version }: { id: string; version: string }) {
  const canvases = EXAMPLES[id] ?? [];
  return (
    <div className="flex flex-col gap-6">
      {canvases.map((c) => (
        <Playground key={c.id} id={`example-${c.id}`} title={c.title} description={c.description} code={itemsJsx(c.items)}>
          <SystemFrame system={SYSTEM} version={version} title={`${c.title}, in Slash app ${version}`} items={c.items} layout={c.layout} minHeight={c.minHeight} />
        </Playground>
      ))}
    </div>
  );
}

// ---- Playgrounds ----------------------------------------------------------------------------

const BUTTON_CONTROLS = {
  children: control.text("Approve", { label: "Label" }),
  variant: control.enum(
    ["solid-cta", "solid-neutral", "solid-filter", "solid-accent", "solid-destructive", "solid-destructive-subtle", "ghost-neutral", "ghost-accent", "ghost-destructive", "link-neutral", "link-accent", "link-destructive"],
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
        size: p.size === "md" ? undefined : p.size,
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
  variant: control.enum(["ghost-neutral", "solid-neutral", "solid-cta", "solid-filter", "ghost-destructive"], { default: "ghost-neutral" }),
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
  color: control.enum(["neutral", "accent", "info", "success", "warning", "danger", "muted", "counter"], { default: "neutral", as: "select" }),
  type: control.enum(["filled", "outlined", "counter"], { default: "filled" }),
  size: control.enum(["xs", "small", "md", "counter"], { default: "small" }),
  radius: control.enum(["regular", "small", "full", "none"], { default: "regular", as: "select" }),
  removable: control.boolean(),
  disabled: control.boolean(),
};

function BadgePlayground({ version }: { version: string }) {
  const tree = (p: { children: string; color: string; type: string; size: string; radius: string; removable: boolean; disabled: boolean }) =>
    h(
      "Badge",
      {
        color: p.color === "neutral" ? undefined : p.color,
        type: p.type === "filled" ? undefined : p.type,
        size: p.size === "small" ? undefined : p.size,
        radius: p.radius === "regular" ? undefined : p.radius,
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

const INPUT_CONTROLS = {
  label: control.text("Amount"),
  placeholder: control.text("0.00"),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  size: control.enum(["regular", "sm", "xs"], { default: "regular" }),
  left: control.boolean({ default: true, label: "Input.Left" }),
  required: control.boolean(),
  disabled: control.boolean(),
};

function InputPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; placeholder: string; validationState: string; size: string; left: boolean; required: boolean; disabled: boolean }) =>
    h(
      "Input.Root",
      { validationState: p.validationState === "default" ? undefined : p.validationState, size: p.size === "regular" ? undefined : p.size },
      h("Input.Label", { required: p.required || undefined }, p.label),
      h("Input.Field", { placeholder: p.placeholder, disabled: p.disabled || undefined }, p.left ? h("Input.Left", null, "$") : null),
      p.validationState === "error" ? h("Input.ErrorMessage", null, "Over the account's limit.") : null,
      p.validationState === "success" ? h("Input.SuccessMessage", null, "Within the limit.") : null,
    );
  return (
    <Playground title="Input" controls={INPUT_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Input playground" items={[{ tree: tree(p), width: 280 }]} />}
    </Playground>
  );
}

const SELECT_CONTROLS = {
  label: control.text("Charge to"),
  placeholder: control.text("Pick a card"),
  size: control.enum(["regular", "sm", "xs"], { default: "regular" }),
  validationState: control.enum(["default", "error", "success"], { default: "default" }),
  picked: control.boolean({ default: true, label: "Picked" }),
};

function SelectPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; placeholder: string; size: string; validationState: string; picked: boolean }) =>
    h(
      "Input.Root",
      { size: p.size === "regular" ? undefined : p.size, validationState: p.validationState === "default" ? undefined : p.validationState },
      h("Input.Label", null, p.label),
      select(p.picked ? { defaultValue: "ops" } : {}, p.placeholder),
    );
  return (
    <Playground title="Select" controls={SELECT_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Select playground" items={[{ tree: tree(p), width: 260 }]} minHeight={220} />}
    </Playground>
  );
}

const TABS_CONTROLS = {
  size: control.enum(["sm", "md", "content"], { default: "md" }),
  tone: control.enum(["default", "boldest"], { default: "default" }),
  spacing: control.enum(["default", "compact"], { default: "default" }),
  counts: control.boolean({ default: true }),
};

function TabsPlayground({ version }: { version: string }) {
  const tree = (p: { size: string; tone: string; spacing: string; counts: boolean }) =>
    tabs({ size: p.size === "md" ? undefined : p.size, tone: p.tone === "default" ? undefined : p.tone, spacing: p.spacing === "default" ? undefined : p.spacing }, p.counts);
  return (
    <Playground title="Tabs" controls={TABS_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Tabs playground" items={[{ tree: tree(p) }]} layout="fill" />}
    </Playground>
  );
}

const TABLE_CONTROLS = {
  rowHeight: control.enum(["default", "compact"], { default: "default" }),
  bordered: control.boolean(),
  clickable: control.boolean({ default: true, label: "Clickable rows" }),
  empty: control.boolean({ label: "Empty" }),
};

function TablePlayground({ version }: { version: string }) {
  const tree = (p: { rowHeight: string; bordered: boolean; clickable: boolean; empty: boolean }) =>
    table({ rowHeight: p.rowHeight === "default" ? undefined : p.rowHeight, bordered: p.bordered || undefined }, { clickable: p.clickable, empty: p.empty, selected: p.clickable ? 0 : undefined });
  return (
    <Playground title="Table" controls={TABLE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Table playground" items={[{ tree: tree(p) }]} layout="fill" />}
    </Playground>
  );
}

const PANEL_CONTROLS = {
  placement: control.enum(["right", "left", "center"], { default: "right" }),
  title: control.text("New card for Maya Chen", { label: "Title" }),
};

function PanelPlayground({ version }: { version: string }) {
  const tree = (p: { placement: string; title: string }) => panel(p.placement, p.title);
  return (
    <Playground title="Panel" controls={PANEL_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Panel playground" items={[{ tree: tree(p) }]} minHeight={480} />}
    </Playground>
  );
}

const CHECKBOX_CONTROLS = {
  label: control.text("Email me when a request needs approval", { label: "Label" }),
  description: control.text("", { label: "Description" }),
  checked: control.enum(["unchecked", "checked", "indeterminate"], { default: "checked" }),
  disabled: control.boolean(),
};

function CheckboxPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; description: string; checked: string; disabled: boolean }) =>
    checkbox(
      p.label,
      { disabled: p.disabled || undefined },
      { defaultChecked: p.checked === "checked" || undefined, indeterminate: p.checked === "indeterminate" || undefined },
      p.description || undefined,
    );
  return (
    <Playground title="Checkbox" controls={CHECKBOX_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Checkbox playground" items={[{ tree: tree(p) }]} />}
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
  size: control.enum(["regular", "sm", "xs"], { default: "regular" }),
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
      { size: p.size === "regular" ? undefined : p.size, validationState: p.validationState === "default" ? undefined : p.validationState },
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
  icon: control.boolean({ default: true }),
  picked: control.boolean({ label: "Picked" }),
  disabled: control.boolean(),
};

function FilterPillPlayground({ version }: { version: string }) {
  const tree = (p: { kind: string; label: string; multiple: boolean; icon: boolean; picked: boolean; disabled: boolean }) => {
    const disabled = p.disabled || undefined;
    if (p.kind === "search") return h("FilterPill.Search", { label: p.label, defaultValue: p.picked ? "figma" : undefined, disabled });
    if (p.kind === "date") return h("FilterPill.Date", { defaultValue: p.picked ? "30" : undefined, disabled });
    if (p.kind === "sort") return h("FilterPill.Sort", { label: p.label, options: SORTS, defaultValue: p.picked ? "newest" : undefined, disabled });
    return h("FilterPill", {
      label: p.label,
      icon: p.icon ? icon("CircleDashed") : undefined,
      multiple: p.multiple || undefined,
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

const PLAYGROUNDS: Record<string, (props: { version: string }) => React.ReactNode> = {
  button: ButtonPlayground,
  checkbox: CheckboxPlayground,
  "icon-button": IconButtonPlayground,
  badge: BadgePlayground,
  input: InputPlayground,
  select: SelectPlayground,
  tabs: TabsPlayground,
  table: TablePlayground,
  panel: PanelPlayground,
  calendar: CalendarPlayground,
  "date-picker": DatePickerPlayground,
  "filter-pill": FilterPillPlayground,
};

export function SlashPlayground({ id, version }: { id: string; version: string }) {
  const Shown = PLAYGROUNDS[id];
  return Shown ? <Shown version={version} /> : null;
}
