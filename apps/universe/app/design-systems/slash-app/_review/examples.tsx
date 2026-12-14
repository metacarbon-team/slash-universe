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

const MOCK_PHOTO = "/mock/avatar-photo.svg";
const CARDHOLDERS = ["Maya Chen", "Sam Ortiz", "Priya Nair", "Leo Brandt", "Ava Kim", "Noah Park"];
const avatarGroup = (count: number, max?: number) =>
  h("Avatar.Group", { size: "xs", max, "aria-label": "Cardholders" }, ...CARDHOLDERS.slice(0, count).map((name) => h("Avatar", { name })));

const AVATAR: Canvas[] = [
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
    description: "Overlapping by 4px, at one size. With max, the rest become a count.",
    items: [
      { caption: "Group", tree: avatarGroup(3) },
      { caption: "Max", tree: avatarGroup(6, 3) },
    ],
  },
];

const progressBar = (label: string, rootProps: Record<string, PropValue>, value: Tree = h("Progress.Value")) =>
  h("Progress.Root", rootProps, h("Progress.Label", null, label), value, h("Progress.Track"));

const PROGRESS: Canvas[] = [
  {
    id: "bar",
    title: "Bar",
    description: "A label, its percentage, and the bar under them. The fill grows as the value rises, and reaches the end when it's done.",
    items: [
      { caption: "progressing", width: 280, tree: progressBar("Uploading 5 receipts", { value: 40 }) },
      { caption: "complete", width: 280, tree: progressBar("Uploaded 5 receipts", { value: 100, tone: "success" }) },
    ],
  },
  {
    id: "circle",
    title: "Circle",
    description: "For a tight spot, like a row. Text can stand in for the percentage, and a circle alone takes an aria-label.",
    items: [
      { caption: "with a label", tree: h("Progress.Root", { value: 60 }, h("Progress.Circle"), h("Progress.Label", null, "Syncing transactions"), h("Progress.Value")) },
      { caption: "2 of 5", tree: h("Progress.Root", { value: 2, max: 5, "aria-label": "Receipts matched", "aria-valuetext": "2 of 5" }, h("Progress.Circle"), h("Progress.Value", null, "2 of 5")) },
      { caption: "alone", tree: h("Progress.Root", { value: 75, tone: "warning", "aria-label": "Limit used" }, h("Progress.Circle")) },
    ],
  },
  {
    id: "tones",
    title: "Tones",
    description: "Accent for most tasks; a status tone when the value means one, like danger over a limit.",
    items: (["accent", "neutral", "info", "success", "warning", "danger"] as const).map((tone) => ({
      caption: tone,
      width: 200,
      tree: h("Progress.Root", { value: 64, tone: tone === "accent" ? undefined : tone, "aria-label": `Progress, ${tone}` }, h("Progress.Circle"), h("Progress.Value"), h("Progress.Track")),
    })),
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Bars of 4, 6 and 8px, and circles of 16, 20 and 24px.",
    items: (["sm", "md", "lg"] as const).map((size) => ({
      caption: size,
      width: 200,
      tree: h("Progress.Root", { value: 48, size: size === "md" ? undefined : size, "aria-label": `Progress, ${size}` }, h("Progress.Circle"), h("Progress.Value"), h("Progress.Track")),
    })),
  },
  {
    id: "indeterminate",
    title: "Indeterminate",
    description: "With value null, a short bar slides across, and the circle's arc turns. With reduced motion, the bar fades and the arc stays still.",
    items: [
      { caption: "bar", width: 280, tree: progressBar("Preparing the export", { value: null }) },
      { caption: "circle", tree: h("Progress.Root", { value: null }, h("Progress.Circle"), h("Progress.Label", null, "Connecting to QuickBooks")) },
    ],
  },
];

const detail = (label: string, ...value: Tree[]) => h("DescriptionList.Item", null, h("DescriptionList.Label", null, label), h("DescriptionList.Value", null, ...value));
const transactionDetails = (rootProps: Record<string, PropValue> | null) =>
  h(
    "DescriptionList.Root",
    rootProps,
    detail("Status", h("Badge", { color: "success" }, "Settled")),
    detail("Transaction ID", "txn_8KQ2M4XR", h("DescriptionList.Copy", { value: "txn_8KQ2M4XR", label: "Copy transaction ID" })),
    detail("Card", h("Button", { variant: "link-accent" }, "Operations card ••4821")),
    detail("Merchant", "Figma"),
    detail("Amount", "$14,250.00"),
  );
const vendorDetails = (rootProps: Record<string, PropValue> | null) =>
  h(
    "DescriptionList.Root",
    rootProps,
    detail("Vendor", "Northwind Office Supply"),
    detail("Remit to", "1200 Harbor Blvd, Suite 400, Oakland, CA 94607"),
    detail("Routing number", "021000021", h("DescriptionList.Copy", { value: "021000021", label: "Copy routing number" })),
  );

const DESCRIPTION_LIST: Canvas[] = [
  {
    id: "in-a-panel",
    title: "In a panel",
    description: "Side by side, values at the end, with dividers, like a transaction's panel. A status badge, a link to the card and a copy button line up with their labels.",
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
    id: "wrapping",
    title: "Wrapping",
    description: "A long value wraps, anywhere if it must, and its label stays at the top.",
    items: [
      {
        width: 300,
        tree: h(
          "DescriptionList.Root",
          { dividers: true },
          detail("Memo", "Team offsite in Lisbon: flights, hotel and two dinners for the design team"),
          detail("Reference", "ACH-2026-12-14-0000918273645"),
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
    description: "Drawn in the text colors, so they follow the theme: darker when active or selected.",
    items: [
      { caption: "card-group · active", tree: h("EntityIcon", { type: "card-group" }) },
      { caption: "card-group · disabled", tree: h("EntityIcon", { type: "card-group", state: "disabled" }) },
      { caption: "account · selected", tree: h("EntityIcon", { type: "account" }) },
      { caption: "account · unselected", tree: h("EntityIcon", { type: "account", state: "unselected" }) },
    ],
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
        named(h("EntityIcon", { type: "card", variant: "gold", size: size === "md" ? undefined : size, "aria-hidden": true }), "Operations card ••4821"),
        named(h("EntityIcon", { type: "card-group", size: size === "md" ? undefined : size, "aria-hidden": true }), "Marketing"),
        named(h("EntityIcon", { type: "account", size: size === "md" ? undefined : size, "aria-hidden": true }), "Payroll account"),
      ),
    })),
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
  separator: SEPARATOR,
  spinner: SPINNER,
  avatar: AVATAR,
  progress: PROGRESS,
  "description-list": DESCRIPTION_LIST,
  "entity-icon": ENTITY_ICON,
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

const AVATAR_CONTROLS = {
  name: control.text("Maya Chen", { label: "Name" }),
  content: control.enum(["initials", "photo", "icon"], { default: "initials" }),
  size: control.enum(["xs", "sm", "md", "lg", "xl", "2xl"], { default: "md" }),
  color: control.enum(["neutral", "accent", "info", "success", "warning", "danger"], { default: "neutral", as: "select" }),
};

function AvatarPlayground({ version }: { version: string }) {
  const tree = (p: { name: string; content: string; size: string; color: string }) =>
    h("Avatar", {
      name: p.name,
      src: p.content === "photo" ? MOCK_PHOTO : undefined,
      icon: p.content === "icon" ? icon("Bank") : undefined,
      size: p.size === "md" ? undefined : p.size,
      color: p.color === "neutral" ? undefined : p.color,
    });
  return (
    <Playground title="Avatar" controls={AVATAR_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Avatar playground" items={[{ tree: tree(p) }]} />}
    </Playground>
  );
}

const PROGRESS_CONTROLS = {
  label: control.text("Uploading 5 receipts", { label: "Label" }),
  shape: control.enum(["bar", "circle"], { default: "bar" }),
  value: control.enum(["0", "25", "60", "100", "null"], { default: "60", label: "Value" }),
  tone: control.enum(["accent", "neutral", "info", "success", "warning", "danger"], { default: "accent", as: "select" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  showValue: control.boolean({ default: true, label: "Progress.Value" }),
};

function ProgressPlayground({ version }: { version: string }) {
  const tree = (p: { label: string; shape: string; value: string; tone: string; size: string; showValue: boolean }) =>
    h(
      "Progress.Root",
      { value: p.value === "null" ? null : Number(p.value), tone: p.tone === "accent" ? undefined : p.tone, size: p.size === "md" ? undefined : p.size },
      p.shape === "circle" ? h("Progress.Circle") : null,
      h("Progress.Label", null, p.label),
      p.showValue ? h("Progress.Value") : null,
      p.shape === "bar" ? h("Progress.Track") : null,
    );
  return (
    <Playground title="Progress" controls={PROGRESS_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Progress playground" items={[{ tree: tree(p), width: 300 }]} />}
    </Playground>
  );
}

const DESCRIPTION_LIST_CONTROLS = {
  layout: control.enum(["row", "stacked"], { default: "row" }),
  align: control.enum(["start", "end"], { default: "end" }),
  dividers: control.boolean({ default: true }),
};

function DescriptionListPlayground({ version }: { version: string }) {
  const tree = (p: { layout: string; align: string; dividers: boolean }) =>
    transactionDetails({ layout: p.layout === "row" ? undefined : p.layout, align: p.align === "start" ? undefined : p.align, dividers: p.dividers || undefined });
  return (
    <Playground title="Description list" controls={DESCRIPTION_LIST_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Description list playground" items={[{ tree: tree(p), width: 380 }]} />}
    </Playground>
  );
}

const ENTITY_ICON_CONTROLS = {
  type: control.enum(["card", "card-group", "account"], { default: "card" }),
  variant: control.enum([...CARD_ARTS], { default: "virtual", as: "select", label: "Card art" }),
  state: control.enum(["active", "paused", "disabled", "selected", "unselected"], { default: "active", as: "select" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
};

// Each type takes only some states; one it doesn't take falls back to its default.
const ENTITY_STATES: Record<string, string[]> = { card: ["active", "paused"], "card-group": ["active", "disabled"], account: ["selected", "unselected"] };

function EntityIconPlayground({ version }: { version: string }) {
  const tree = (p: { type: string; variant: string; state: string; size: string }) => {
    const states = ENTITY_STATES[p.type] ?? [];
    return h("EntityIcon", {
      type: p.type,
      variant: p.type === "card" && p.variant !== "virtual" ? p.variant : undefined,
      state: states.includes(p.state) && p.state !== states[0] ? p.state : undefined,
      size: p.size === "md" ? undefined : p.size,
    });
  };
  return (
    <Playground title="Entity icon" controls={ENTITY_ICON_CONTROLS} code={(p) => toJsx(tree(p))}>
      {(p) => <SystemFrame system={SYSTEM} version={version} title="Entity icon playground" items={[{ tree: tree(p) }]} />}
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
  separator: SeparatorPlayground,
  spinner: SpinnerPlayground,
  avatar: AvatarPlayground,
  progress: ProgressPlayground,
  "description-list": DescriptionListPlayground,
  "entity-icon": EntityIconPlayground,
};

export function SlashPlayground({ id, version }: { id: string; version: string }) {
  const Shown = PLAYGROUNDS[id];
  return Shown ? <Shown version={version} /> : null;
}
