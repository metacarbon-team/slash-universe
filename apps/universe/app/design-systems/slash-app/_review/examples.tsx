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

const ALERT_TEXT: Record<string, [string, string]> = {
  neutral: ["Statements are ready", "November's statement for the operating account is ready to download."],
  info: ["Transfers take a day", "ACH transfers sent after 4pm ET arrive the next business day."],
  success: ["Bank connected", "Chase ••4821 is connected; balances update every hour."],
  warning: ["Receipts are missing", "3 transactions over $75 need a receipt by Friday."],
  danger: ["The card was declined", "Figma charged $14,250.00, over the card's limit of $10,000.00."],
};

const alert = (tone: string, opts: { title?: boolean; icon?: boolean; actions?: boolean; dismiss?: boolean; layout?: string } = {}) =>
  h(
    "Alert.Root",
    { tone: tone === "neutral" ? undefined : tone, layout: opts.layout },
    opts.icon === false ? null : h("Alert.Icon"),
    opts.title === false ? null : h("Alert.Title", null, ALERT_TEXT[tone][0]),
    h("Alert.Description", null, ALERT_TEXT[tone][1]),
    opts.actions ? h("Alert.Actions", null, h("Button", { size: "sm", variant: "solid-neutral" }, tone === "warning" ? "Upload receipts" : "Raise the limit")) : null,
    opts.dismiss ? h("Alert.Dismiss") : null,
  );

const ALERT: Canvas[] = [
  {
    id: "tones",
    title: "Tones",
    description: "Neutral for a note; info, success, warning and danger for a state. The icon follows the tone.",
    items: ["neutral", "info", "success", "warning", "danger"].map((tone) => ({ caption: tone, width: 460, tree: alert(tone) })),
  },
  {
    id: "parts",
    title: "Description alone",
    description: "Without a title the description sits beside the icon; without an icon it starts at the edge.",
    items: [
      { caption: "Icon · Description", width: 460, tree: alert("info", { title: false }) },
      { caption: "Description", width: 460, tree: alert("neutral", { title: false, icon: false }) },
    ],
  },
  {
    id: "actions",
    title: "Actions and dismiss",
    description: "Small buttons at the end of a row, or under the text in a column. The X hides the alert; Tab reaches the buttons.",
    items: [
      { caption: "row · Actions · Dismiss", width: 520, tree: alert("warning", { actions: true, dismiss: true }) },
      { caption: "column", width: 420, tree: alert("danger", { actions: true, dismiss: true, layout: "column" }) },
    ],
  },
];

const emptyState = (opts: { variant?: string; colSpan?: number; description?: boolean; actions?: boolean } = {}) =>
  h(
    "EmptyState.Root",
    { variant: opts.variant, colSpan: opts.colSpan },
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
          h(
            "Table.Body",
            null,
            h("EmptyState.Root", { variant: "table", colSpan: 4 }, h("EmptyState.Icon", { icon: icon("MagnifyingGlass") }), h("EmptyState.Title", null, "No bills match these filters")),
          ),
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
    description: "A ghost trigger at full width, the caret pointing back at its label. Click it, or Tab to it and press Enter or Space.",
    minHeight: 200,
    items: [{ caption: "ghost-neutral", width: 320, tree: collapsible() }],
  },
  {
    id: "variants",
    title: "Open, solid and disabled",
    description: "Open, the caret turns down and the panel shows; a solid trigger where it needs an edge; disabled, it can't open.",
    minHeight: 200,
    items: [
      { caption: "open", width: 320, tree: collapsible({ defaultOpen: true }) },
      { caption: "solid-neutral", width: 320, tree: collapsible({}, { variant: "solid-neutral" }) },
      { caption: "disabled", width: 320, tree: collapsible({ disabled: true }) },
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
        caption: "solid-destructive",
        tree: h("ButtonGroup", { "aria-label": "Delete card" }, h("Button", { variant: "solid-destructive" }, "Delete card"), h("IconButton", { icon: icon("CaretDown"), label: "More ways to delete", variant: "solid-destructive", tooltip: false })),
      },
      {
        caption: "fullWidth",
        width: 320,
        tree: h("ButtonGroup", { "aria-label": "Review", fullWidth: true }, h("Button", { variant: "solid-neutral" }, "Reject"), h("Button", { variant: "solid-neutral" }, "Approve")),
      },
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
  alert: ALERT,
  "empty-state": EMPTY_STATE,
  breadcrumbs: BREADCRUMBS,
  collapsible: COLLAPSIBLE,
  "button-group": BUTTON_GROUP,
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

const ALERT_CONTROLS = {
  tone: control.enum(["neutral", "info", "success", "warning", "danger"], { default: "warning", as: "select" }),
  layout: control.enum(["row", "column"], { default: "row" }),
  icon: control.boolean({ default: true, label: "Alert.Icon" }),
  title: control.boolean({ default: true, label: "Alert.Title" }),
  actions: control.boolean({ label: "Alert.Actions" }),
  dismiss: control.boolean({ label: "Alert.Dismiss" }),
};

function AlertPlayground({ version }: { version: string }) {
  const tree = (p: { tone: string; layout: string; icon: boolean; title: boolean; actions: boolean; dismiss: boolean }) =>
    alert(p.tone, { layout: p.layout === "row" ? undefined : p.layout, icon: p.icon, title: p.title, actions: p.actions, dismiss: p.dismiss });
  return (
    <Playground title="Alert" controls={ALERT_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Alert playground" items={[{ tree: tree(p), width: 480 }]} />}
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
    const state = emptyState({ variant: p.variant === "default" ? undefined : p.variant, colSpan: p.variant === "table" ? 3 : undefined, description: p.description, actions: p.actions });
    return p.variant === "table"
      ? h("Table.Root", { "aria-label": "Bills" }, h("Table.Header", null, h("Table.HeaderCell", null, "Vendor"), h("Table.HeaderCell", null, "Due"), h("Table.HeaderCell", { align: "end" }, "Amount")), h("Table.Body", null, state))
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
  crumbs: control.enum(["1", "2", "3"], { default: "3", label: "Crumbs" }),
  icon: control.boolean({ default: true, label: "Breadcrumbs.Icon" }),
};

function BreadcrumbsPlayground({ version }: { version: string }) {
  const tree = (p: { size: string; crumbs: string; icon: boolean }) =>
    breadcrumbs({ size: p.size === "md" ? undefined : p.size }, ["Cards", "Card groups", "Marketing"].slice(0, Number(p.crumbs)), p.icon);
  return (
    <Playground title="Breadcrumbs" controls={BREADCRUMBS_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Breadcrumbs playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const COLLAPSIBLE_CONTROLS = {
  variant: control.enum(["ghost-neutral", "solid-neutral"], { default: "ghost-neutral" }),
  disabled: control.boolean(),
};

function CollapsiblePlayground({ version }: { version: string }) {
  const tree = (p: { variant: string; disabled: boolean }) =>
    collapsible({ disabled: p.disabled || undefined },{ variant: p.variant === "ghost-neutral" ? undefined : p.variant });
  return (
    <Playground title="Collapsible" controls={COLLAPSIBLE_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Collapsible playground" items={[{ tree: tree(p), width: 320 }]} minHeight={200} />}
    </Playground>
  );
}

const BUTTON_GROUP_CONTROLS = {
  variant: control.enum(["solid-neutral", "solid-filter", "solid-cta", "solid-destructive"], { default: "solid-neutral", as: "select" }),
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
  alert: AlertPlayground,
  "empty-state": EmptyStatePlayground,
  breadcrumbs: BreadcrumbsPlayground,
  collapsible: CollapsiblePlayground,
  "button-group": ButtonGroupPlayground,
};

export function SlashPlayground({ id, version }: { id: string; version: string }) {
  const Shown = PLAYGROUNDS[id];
  return Shown ? <Shown version={version} /> : null;
}
