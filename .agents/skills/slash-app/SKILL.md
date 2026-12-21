---
name: slash-app
description: Build prototypes on App design canvases with the Slash app design system, Slash's product look. Use when writing or changing a prototype screen, or any token or entry in systems/slash-app.
---

# Building with the Slash app system

The system lives in `systems/slash-app`. Its entries are in `manifest/` (DSDS 0.23.1) and its tokens in `manifest/tokens/` (DTCG). Read the entry for anything you use; its `for: agent` guidelines are written for you, and its origin note says what it follows and how it differs.

Prototypes load one published version: `runtime.js` (every component, React from the page's import map) and `styles.css` (tokens, utilities and fonts), from the same folder. Import components from `@slash-universe/slash-app`, which a frame's import map points at that runtime; never from the workspace, and never Internal app's. A prototype's own classes (`flex`, `gap-4`, `hover:…`) get their CSS from a Tailwind pass over its files against this system's theme, so only this system's tokens work there too. How a prototype's files are laid out is in the prototype kit's guide (`packages/prototype-kit/GUIDE.md`; over MCP, `ds_get_entry` with id `slash-app`).

## Tokens become utilities

Slash's own class names. Only this system's tokens exist as utilities: Tailwind's palette, type scale, radii and shadows are off.

```
background   bg-{family}-{emphasis}-{state}        bg-neutral-subtle-default  hover:bg-neutral-subtle-hover
             families   neutral accent(gold) info success warning danger
             emphasis   subtle normal prominent muted(neutral) bold bolder boldest
             states     default hover active disabled
             surfaces   bg-surface-neutral (the page, white)  bg-surface-subtle (app background, row hover)
             washes     bg-interactive-neutral-{subtle|normal|prominent}-{state}  (clear until hovered)
             overlays   bg-overlay-normal-* (white)  bg-overlay-reversed-* (black)  bg-blanket (scrim)
             buttons    bg-button-cta-*  bg-button-destructive-*
content      text-{family}-{emphasis}-{state}      text-neutral-normal-default (body)  -prominent- (titles)
             -subtle- (meta, placeholders)  bold+ is for a bold fill   text-link-{default|hover|visited}
             icons take the same colors through currentColor; there are no icon colors. An icon on its own
             always takes the color of the text it sits with (set it on what holds both); only a state colors it apart
border       border-{family}-{emphasis}-{state}    border-neutral-normal-default (inputs, tables, rules)
             divide-* takes the same names; widths are border and border-2
focus        outline-focus   focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus
type         typography-{group}-{variant}, family and weight included
             h1 h2 h3 (medium semibold)  title body caption tiny (regular medium semibold bold)
             uppercase-{medium|small}  button-{large|medium|small}  link-default
             number-{medium|small|extra-small}  counter-default   (IBM Plex Mono)
             default app text: typography-body-regular; labels typography-caption-regular
space        Tailwind's 4px step, everywhere: px-2 gap-1 h-8; no named spacing
             steps 0 0.5 1 1.5 2 2.5 3 4 5 6 8 10 12 16   page sides px-6 (24); a container's sides are its own (see Insets), never px-0
size         size-icons-{xxs xs sm md m lg xl 2xl 3xl}   w-sidebar-width  w-sidebar-collapsed-width
             controls h-6 (sm) h-8 (md) h-10 (lg)
radius       rounded-2xs 2  xs 4  sm 6  md 8  lg 10  xl 12  2xl 16  3xl 24  full   (Slash's rounded-border-radius-*)
shadow       shadow-sm md lg xl 2xl  shadow-inner-sm  shadow-cta-{neutral|destructive}-{default|pressed|active}
motion       transition-colors duration-100 ease-out hover:transition-none; drawers duration-200 ease-in-out
```

## Components and patterns

Import components from the runtime. Each has an entry in `manifest/components/`; read its `for: agent` guidelines before using it. Icons are Phosphor components, passed by component: `icon={Check}`.

Patterns have no code. Each is an entry in `manifest/patterns/` on a situation screens keep meeting, like creating something: which of these components to use, and how, so every screen answers it the same way. Before you build a situation that has a pattern, read it.

- Transaction list, `manifest/patterns/transaction-list.dsds.yaml`: money that moved, read one by one, in a panel, a card or a drawer. Days newest first, scheduled on top; an Avatar with a direction badge; the amount signed, muted until it settles, danger when declined, success coming in; one flag for what's missing.

```
action      Button (solid-cta · solid-neutral · solid-filter · solid-accent · solid-danger ·
            solid-danger-subtle · ghost-neutral · ghost-accent · ghost-danger · link-neutral ·
            link-accent · link-danger; sm md lg xl; <Button.Icon icon={Check} />; isSelected for a
            filter that's on; loading, or return a promise from onClick)
            IconButton (any Button variant, ghost-neutral by default; sm md lg squares; label required,
            shows as a tooltip; tooltip={false} to drop it)
            ButtonGroup (aria-label; fullWidth): buttons joined into one control, like a split button; same
            variant and size on each, as its direct children, no cutoffLeft/cutoffRight
display     Badge (type filled · outlined; color neutral accent info success warning danger muted; size xs 20 · sm 24 · md 32,
            each with its own corners; rounded for a pill; leftSlot rightSlot removable); a state, never a count
            InlineChip (variant text · filled; leftSlot; href · onClick · preview; unavailable; selected removable
            filled only): a reference to a thing inside text, like a card or a person; text in messages,
            filled in a prompt; neutral, the text's size, never a state
            Counter (color neutral · accent; the number as its child): a count after a tab's or item's label
            Skeleton (shape rect · circle · text; width height size lines; loading around children): content
            still loading, in its shape; set aria-busy on the region
            Table.Root / Header / HeaderCell / Body / Row / Cell / Empty (React Aria; lines double 56 · single 40, for the
            tallest cell; selectionMode="multiple" + selectedKeys/onSelectionChange, selection hover · always;
            virtualized for anything past 50 rows, in a parent with a fixed height, every HeaderCell with width
            or minWidth, rows from Body items={rows}; HeaderCell pin start · end, wrap only when not virtualized; Row id (required) + onClick + current;
            Body empty={<Table.Empty …/>}; GroupRow id + label for a day's divider over its rows, sticky when virtualized; GroupHeader id + count + actions for a group that folds (defaultExpanded, or expanded + onExpandedChange), headers pile up when virtualized, never with GroupRow; Cell
            align="end" numeric for amounts, onClick on every value but the name; one line, ellipsis, 16px visuals;
            a card: entity + last4="4021", shown Design team · 4021, never ••4021 or a CreditCard icon;
            the name prominent, values normal, subtle only for empty or unknown; amounts in body text, not mono;
            the name's visual: icon (bare) · avatar (icon or initials) · entity · crypto, 20px in single, 32px in
            double beside a subtitle or at visualSize lg, where an icon, entity or crypto is 20px, never sized by hand)
            Spreadsheet.Root (always 56px rows, no lines) / Header / HeaderCell (width px, resizable) / Body / Row (no onClick) / Cell /
            InputCell (value onValueChange placeholder) / ComboboxCell (items value onValueChange placeholder
            searchPlaceholder empty) / SelectHeaderCell / SelectCell / ActionsCell / Empty: a bordered Table you edit
            like a spreadsheet, for accounting; mark={{ icon, label, onClick }} says how a value was filled;
            the name cell takes visualSize="lg" (an Avatar 32px, an icon, entity or crypto 20px) and before="To" or "From" in the subtle color
            Collapsible.Root (defaultOpen, open, disabled) / Trigger (variant ghost-neutral · solid-neutral; draws
            its own caret) / Panel (className lays out the content)
feedback    Alert.Root (color neutral · info · success · warning · danger; layout column, the default · row) / Icon (the color's
            icon unless icon=) / Title (always) / Description (optional, never alone) / Actions of Action (medium, in the color; icon) / Dismiss (hides it); role="alert"
            only when it appears after an action
            EmptyState.Root (variant default · table; colSpan only in a Spreadsheet) / Icon (icon=) / Title / Description /
            Actions; in a Table it's Table.Body's empty prop; in a Spreadsheet the body's only child, colSpan = the header cells
            Separator (orientation horizontal · vertical; variant subtle · strong; no margin: space it with
            the parent's gap)
            ScrollArea (orientation vertical · horizontal · both; fade; its size in className, content layout in
            contentClassName; scrollbar={false} for none; by default fade on and scrollbar off): a fixed box that
            scrolls, never overflow-auto on a div
            Avatar (name required: initials and accessible name; src for a photo or logo, icon={Bank} for a
            thing; size xs 20 · sm 24 · md 32 · lg 40 · xl 48 · 2xl 56; color only for a state) /
            Avatar.Group (size, max: overlaps, then +N)
            DescriptionList.Root (layout row · stacked; align start · end; dividers) / Item / Label /
            Value (icon, truncate) / Action (copy or onClick, label) / Section (title) / More (showLabel), last /
            Slot, a whole row of anything; in a panel align="end" dividers; a Badge goes in a Value
            List.Root (size sm · md · lg; variant inset · flush; dividers) / Group (title, meta, pill for a date divider, like Table's GroupRow), a ul of
            ListItems; ListItem.Root (onClick or href makes the whole row one button, never wrap it; isSelected;
            disabled; color muted · danger colors the whole row, for pending or declined) / Leading (icon={Bank}, avatar={{ name, src }} or entityIcon={{ type, … }}, sized by the row; else children) / Content /
            Title (color, flags) / Flag (label, icon, color warning · danger · info · neutral; a button, after the title) / Description (icon or entityIcon before the text) / Trailing / Value (color) / Actions (controls, raised over the row) /
            Caret; for rows read one by one; a Table when they're compared by column
            Truncate (position end · middle · start; keepStart, keepEnd; fill): one line of plain text cut to fit;
            in a value, cell or title, for any cut a Value's own truncate doesn't make
            Timestamp (date; format default · accounting; relative; time): every date in the product, never
            formatted by hand; relative for activity, accounting for ledgers and exports, never both
            EntityIcon (type card · card-group · account; variant virtual black gold silver partner for
            cards; state active paused · active disabled · selected unselected; size sm md lg; aria-hidden
            beside the name)
            Card.Root (variant default, on the white page · raised, on a gray panel; padding md · sm; dividers) / Header / Title /
            Description / Action / Body / Footer; one thing beside other content, never a card in a card
            Chart (aria-label, data, index, series { key, label, color "01"–"15" · balance-high · balance-low ·
            treasury · inactive }, type bar · line, stacked, curve linear · step, yAxis, format currency · number ·
            percent, legend bottom · top · none, height): in a Card; colors are the datavis and chart-balance tokens, never hard-coded
feedback    Spinner (size sm md lg xl, the icon sizes; takes the text color; label for screen readers, or
            aria-hidden beside text; in a button use Button's loading instead)
            ProgressBar.Root (value 0–100 or null; min max; color accent neutral info success warning danger;
            size sm md lg) / Label / Value (children for "2 of 5") / Track; no label means an aria-label on Root
            ProgressCircle (value required, min, max, color, size sm 16 · md 20 · lg 24; no null: a Spinner): a ring; alone an
            aria-label, beside a figure that says the same aria-hidden; in aggregations use Item's progressCircle
            Table additions: HeaderCell sortKey + Root sort/onSortChange from useSort(rows, values);
            boxes come from Root selectionMode, never cells by hand; ActionsCell of md (32px) IconButtons;
            Cell icon/leftSlot + subtitle for a name; SectionHeader (title, description, actions) above Root
form        Form.Root (onSubmit; never leaves the page) / Section (title, description, action, disabled) / Row
            (columns 2 · 1 · 3 · 4, or className grid-cols-[…]) / Actions (align end · start · between); the
            fields are Input.Roots, and errors stay on them
            Input.Root / Label (required; action, a small ghost Button like New vendor) / Field / Left / Right / Caption / ErrorMessage / SuccessMessage
            Input.Field props: prefix, suffix, iconLeft, iconRight, button (right, last; an Input.Button),
            clearable, kbd. Left / Right only for what the props don't cover. Kbd for shortcuts (meta, shift…)
            InputGroup joins a picker (a Select with aria-label) to an Input.Field, like a currency
            (Root holds validationState default · error · success and size lg 40 · md 32 · sm 24)
            Select.Root (items, value) / Trigger / Value / Icon / Popup / Item / Group / GroupLabel /
            Separator; put it in an Input.Root for its label. variant="ghost" (on Root): borderless until hovered,
            as wide as its value, for a picker in a row like a total's currency; size sm, aria-label on Trigger.
            search="Search currencies" (on Root) for a list over about 10: a search field atop the list, and
            <Select.Popup empty="No currencies match" /> with no children renders the items, filtered.
            Every menu's list scrolls with faded edges and no scrollbar, built in
            UploadZone.Root (accept ".pdf,.jpg", multiple, disabled, icon, onFilesChange(files)) / Title (icon) /
            Description, or no children for the default text / File (name, size, uploading, error, onRemove) rows under it
            Stepper (value, defaultValue, onValueChange, min, max, step, format): a number with minus and plus,
            for a small count like No. of cards; in an Input.Root in place of Input.Field, never Left / Right buttons
            Textarea (rows 3, maxRows 8, maxLength shows a count); in an Input.Root in place of Input.Field, never
            a height in className
            Combobox.Root (items { value, label } or groups { label, items }; value; multiple, picks as Badges) /
            Field (placeholder) / Popup (empty text; renders the rows itself) / Item; a long list to search, in an
            Input.Root like Select
            Checkbox.Root (disabled, labelPosition end · start) / Control (checked or defaultChecked, onCheckedChange, indeterminate) /
            Label / Description; a Control alone needs an aria-label, like a table row's
            Switch.Root (disabled, size md · sm, labelPosition end · start) / Control (checked or defaultChecked, onCheckedChange) / Label /
            Description; for a setting that takes effect at once, never a form's choice; alone needs an aria-label
            RadioGroup.Root (label, value or defaultValue, onValueChange, disabled) / Item (value, disabled, labelPosition end · start) / Label /
            Description; the item draws the radio; two to five options, more is a Select
            Choicebox.Root (type radio · checkbox, label, value or defaultValue, onValueChange, layout column · row, which wraps, controlPosition end · start, disabled) /
            Item (value, title, description, trailing, icon · avatar · entityIcon, disabled) / Leading and Trailing children for anything else; options as cards, a picture or a line each; the item draws the control
            SegmentedControl.Root (aria-label, value or defaultValue, onValueChange, size sm · md · lg, fullWidth) /
            Item (value, icon, label for an icon alone); switches a view, never a form's choice; one is always on
            Calendar (aria-label; value "2026-12-18" or, with range, { start, end }: ISO strings, not Dates;
            months 1 · 2; min max unavailable disabled)
            DatePicker (value "2026-12-18", or range with { start, end }; presets; min max unavailable disabled);
            put it in an Input.Root for its label, size and state, like Select
            FilterPill (label, icon, options { value, label }, multiple, value "" or [], searchable) / .Search
            (label, value) / .Date (value "7" "30" "90") / .Sort (always set); a row above a table, gap-2,
            Sort last with ml-auto; never in a form
navigation  Tabs.Root (48px underline with a divider, 32px filled without; orientation horizontal · vertical;
            divider; value) / List / Tab (icon; color neutral · danger; counter, counterColor neutral · accent ·
            danger) / Panel; vertical tabs are filled, 32px like buttons; for a form's sections use SegmentedControl.
            Default: an icon and a label per tab; a neutral count only where it matters (accounting); accent is rare
            Breadcrumbs.Root (size md · sm · lg) / Item (href, or onClick in a prototype; the last is the current
            page) / Icon (icon=, on the first crumb only); a page title is one Item with an Icon
            PageHeader.Root / Bar / Title (icon) / Actions / Tabs; a Tabs.Root goes inside PageHeader.Tabs
            TableToolbar.Root / Filters / Actions: between the header and the table it belongs to; Aggregations
            first, then a Filters row of FilterPills, with Actions (like Approve 3) at its end
            Aggregations.Root / Item (value, label, progressCircle { value, max, color }, leading): totals of the
            filtered list; the item with a progressCircle first
            Sidebar.Root / Header / AccountSwitcher (accounts, user) / CollapseButton / Nav / Section (label) /
            Item (icon, active, count, meta; a link, render for a router's) / Group (icon, label, active) / Footer;
            inside AppShell.Root the shell holds collapsed, so don't set it on Sidebar.Root
            AppShell.Root (sidebar, collapsed, defaultCollapsed) / Page (scroll page · inside): every full
            screen; PageHeader.Root first in the Page
            FlowShell.Root / Header (start, end, onClose) / Title (icon) / Switcher (value) / SwitcherItem (value,
            icon) / Body (ratio 40-60 · 50-50 · 60-40) / Steps / Main (width narrow · wide) / Heading / Aside / Footer (align center · between) /
            Note: a task that takes the screen, like send money, a new invoice or a bill; never inside AppShell.
            Its steps are Tabs.Root orientation="vertical" (value, onValueChange) in FlowShell.Steps, with a
            Tabs.Tab (value, icon) each, steps not yet reached disabled; you show the step's content yourself
overlay     Drawer.Root (placement right · left · bottom · full; open) / Trigger / Popup / XClose / Card /
            Header / Title / Description / Body / Footer / Close; a side panel for one record
            Dialog.Root (alert; open) / Trigger / Popup (size md 512 · sm 352 · lg 800; height auto · sm 480 · md 640 · lg 800; color default · danger) /
            Header / Title / Description / Body / Footer / Preview / Close; a short task in the middle, Preview
            for two columns, a form beside what it makes; alert, and
            color danger, for what can't be undone
            Toast.Provider (limit, timeout) once around the app, then useToast().add({ color success · info ·
            warning · danger, loading, title, description, actionProps }) or .promise(); Toast.Trigger toast={…} wraps a button
            Tooltip.Root / Trigger (the control as its child) / Popup (side top · right · bottom · left; align;
            color neutral info success warning danger; icon for the color's status icon); Tooltip.Provider around a
            toolbar opens the next at once; IconButton's label is already one
            HoverCard.Root / Trigger (one focusable child, like a link Button; delay closeDelay) / Popup (side · align
            · color): more than a tooltip holds, like a figure explained; stays open under the pointer
            Popover.Root (open) / Trigger (one element child, like a Button) / Popup (side · align · size sm md
            lg content · arrow) / Title / Description / Close; content to read, not a list of actions
            Menu.Root / Trigger (one element child) / Popup (side · align) / Item (icon={PencilSimple} shortcut="⌘E"
            danger disabled) / LinkItem (href) / CheckboxItem (checked, stays open) / RadioGroup (value) /
            RadioItem / Group / GroupLabel / Separator / Submenu (SubmenuTrigger + its own Popup); actions, not content
helpers     cn() and tv() for a prototype's own pieces
```

A list with a detail drawer and an approve action, in parts:

```tsx
<main className="flex flex-col">
  <h1 className="typography-h3-semibold text-neutral-prominent-default px-6 py-4">Action center</h1>
  <Tabs.Root value={tab} onValueChange={setTab} divider className="px-6">…</Tabs.Root>
  <Table.Root aria-label="Requests">…<Table.Row id={r.id} onClick={() => setOpenId(r.id)} current={r.id === openId}>…</Table.Row>…</Table.Root>
  <Drawer.Root open={Boolean(openId)} onOpenChange={(o) => !o && setOpenId(null)}>
    <Drawer.Popup><Drawer.XClose /><Drawer.Card>
      <Drawer.Header><Drawer.Title>{request.title}</Drawer.Title></Drawer.Header>
      <Drawer.Body>…</Drawer.Body>
      <Drawer.Footer>
        <Drawer.Close><Button variant="solid-danger-subtle">Reject</Button></Drawer.Close>
        <Button variant="solid-cta" onClick={approve}><Button.Icon icon={Check} />Approve</Button>
      </Drawer.Footer>
    </Drawer.Card></Drawer.Popup>
  </Drawer.Root>
</main>
```

## Rules

- Never set a font size, line height, tracking, weight or family on its own: `text-sm`, `font-medium` and `leading-*` don't exist. Pick a `typography-*` style.
- Never write a hex, an oklch() value, a palette variable (`--palette-*`) or Slash's raw palette classes (`bg-light-product-gold-100`). Use a semantic token; if none fits, ask before adding one.
- A family means something: neutral for most UI, accent (gold) for the brand and what's picked, info, success, warning and danger for states.
- Sizes name one height scale everywhere: xs 20 · sm 24 · md 32 · lg 40 · xl 48. Buttons default to md, fields to lg; match heights by name, like an lg Button next to a field.
- Pass variants as props. `className` is for layout (`ml-auto`, `w-60`, `px-6`), never colors, heights or text styles on a component.
- For a dark page or area, put `data-theme="dark"` on it; the same classes flip. `dark:` follows it, not the OS.
- Space everything with Tailwind's 4px step, from the scale on the Spacing page.
- Icons: Phosphor from `@phosphor-icons/react`, regular weight (fill only for a selected state or a status mark, never bold for emphasis), `size-icons-md` beside body text. The system's styles give them Slash's 1.2px line; don't pass `color` or set a stroke. For what Phosphor doesn't have, import the system's own icon by name from `@slash-universe/slash-app`; adding one is an SVG in `systems/slash-app/icons/` (see its README).
- Sentence case everywhere.

## Changing the system

Adding something new? Pick the guide for what it is, and follow it step by step:

- A component, with behavior of its own, like Checkbox or Menu: New component, `manifest/patterns/new-component.dsds.yaml` (Patterns › New component in the design system space). It covers starting from a reference in Slash's UI kit or screens, mapping its values to tokens, compound parts with `tv()` and `cn()`, the entry with its spec tree and origin note, the runtime export, examples, the changeset and the checks.
- A pattern, a situation screens keep meeting, answered with the components the system has, like a creation flow: New pattern, `manifest/patterns/new-pattern.dsds.yaml`. It covers telling a pattern from a component, finding the situation in Slash's screens, its entry (when it applies, the flow, the rules and what it `uses`), examples and the changeset. A pattern never has code.

For any change:

1. Edit the DTCG file or the DSDS entry. A component's spec tree is a `slash.spec-tree` section: branches are `label` + `items`, cases may link an `example` and a `check`, or be `none: true`. End with Keyboard and Errors; every trait value shows up as a case. Keep each entry's origin note current: what it follows, and how it differs.
2. Write a new component with `tv()` and `cn()` from `src/lib/tv.ts`, as compound parts (`Thing.Root`, `Thing.Part`) with context where parts share variants. Export it from `src/runtime.ts`.
3. Add a changeset: `pnpm changeset --minor @slash-universe/slash-app -m "Badge: A dot slot for status."` One line, starting with the entries it changes by name, or `Slash app: …` for the system. Never edit `CHANGELOG.md` or a version by hand.
4. `pnpm ds:build`, then `pnpm ds:check` must pass. `pnpm ds:publish` builds the version folder prototypes load, in `.published/systems/slash-app/<version>/`.
