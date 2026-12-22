# slash-app changelog

One version line for the whole system. Tags look like `slash-app@0.1.0`. Each change adds a changeset, and `pnpm ds:version` writes them here as a release with its date. Every line starts with the entries it changes.

## 3.0.1 (2026-12-22)

### Patch Changes

- 030cb2c: Icon button: Its entry says it lists only the variants that suit an icon.

## 3.0.0 (2026-12-21)

### Major Changes

- f352936: Bleed, Card, List, Table, Table toolbar, Dialog, Drawer, Popover, Hover card: Containers set their side padding as --inset-x; a flush List, Table, Table toolbar and the new Bleed run to a container's edges by it. Never zero a container's padding, a must rule; Card's p-0 rule is gone.
- 402589c: Dialog: Dialog.Left and Dialog.Right are the side columns, the same look on either side; Dialog.Preview is now Dialog.Right.
- 9a11ad5: Table: Rebuilt on React Aria's table, with virtualization for long lists. Rows need an id; selectionMode on Table.Root replaces Table.SelectHeaderCell and Table.SelectCell; Row's selected is now current; Table.Body's empty replaces an Empty child with colSpan; HeaderCell takes width, minWidth and maxWidth.

### Minor Changes

- 14a3d43: Scroll area: A guideline to use it with fade on and the scrollbar off, unless the content needs a scrollbar; the props' defaults don't change.
- 721c6b6: List item: New. One row of a list, like a transaction or a card: a picture, a title over a description, and a value, badges, actions or a caret at its end; sm, md and lg, inset or flush, static or one click target, selected and disabled.
- aec7fbd: Dialog: The playground adds a header avatar and Dialog.Left.
- 14a3d43: List: A Group's date divider (pill) sticks to the top while the list scrolls; in a Scroll area with fade, rows fade out under it.
- 1f8f36d: Transaction list: New pattern. Days newest first, scheduled on top; a direction badge on every picture; muted until settled, danger when declined, success coming in; one flag for what's missing.
- 33e0fbb: Table: GroupHeader, a header over each group's rows with its count and actions, that folds the group and piles up under the column header as a virtualized table scrolls.
- d6f30de: Dialog, Tabs: Top-level tabs go in Dialog.Header's tabs, on the header's rule, and scroll sideways in a ScrollArea when they don't fit; inside the body, a segmented control or filled tabs.
- 14a3d43: List: Dividers that touch a hovered or selected row's fill fade out.
- 3384dbc: List item: A Description takes an icon or an Entity icon before its text; flags sit 6px after the title.
- ecb9068: List item: Leading takes avatar and entityIcon, sized to the row.
- c4520ae: Icons: SlashLogo, Slash's S, for an avatar standing for Slash, like cashback in a transaction list.
- adb4eb2: List: Date dividers, a Group's pill header renamed to match Table, stick as Table's do: the stuck one stays put and the next slides over it, with no fill of their own.
- ecb9068: Choicebox: A card's title, description, end and picture are props; icon, avatar and entityIcon draw the picture at the card's size. Content, Title and Description parts are gone.
- 61acf6b: Choicebox: The radio or box can sit at the card's start, with controlPosition start.
- d4559c2: Choicebox: New. Options as cards, each with a picture, a title over a description and something at its end; pick one, type radio, or any, type checkbox; in a column, or a row that wraps onto the next line.
- b33b304: Table: GroupRow, a divider over the rows it names, like a day over its transactions; in a virtualized table it sticks under the header until the next one pushes it up.
- b2f78b0: Table, Spreadsheet: A sorted column keeps the up and down caret; the half that points the sort's way turns prominent.
- c4520ae: Transaction list: Pictures by who it is: a merchant's logo over a shopping bag, Slash's S for money from Slash, a recipient's initials.
- 76d4c28: Transaction list, List item: A flag people act on, like a missing memo, opens a Popover on click, not a Hover card, so it works on touch screens.
- 733b3e0: Dialog: A two-column dialog takes a fixed height, never auto.
- 0f257d1: Dialog: Dialog.Left's list is List items, each card's figure as its value and the picked one selected, not vertical tabs.
- 3384dbc: List item: Flag, a small icon after the title, in the warning color by default, that can open a Hover card; Title takes them in flags.
- 9a61d65: Dialog: A dialog with Dialog.Left or Dialog.Right is lg tall unless height says otherwise, and takes one side column.
- 3384dbc: List: A Group's title can be a pill, a neutral Badge, like the dates in Slash's transactions.
- 11424df: List item: color on the Root colors the whole row, Title, Value and Descriptions; a part's own color wins.
- 721c6b6: List: New. List items one under another, with their size and edge, dividers in line with the text, and groups under a header, like a day, with something at its end.
- 5245f43: Dialog: Dialog.Left and Dialog.Right take a size, sm 280px, md 380px or lg 480px; the card keeps its width, and the column gives way first in a narrow window.

### Patch Changes

- 62c6e85: List item: The description is in the normal text color, not subtle.
- 9a11ad5: Empty state: colSpan only wraps it in a row for a Spreadsheet; in a Table it goes in Table.Body's empty.
- 1b54bf4: Dialog: On a short phone, a stacked side column takes at most 30% of the screen, so the card's footer stays in view.
- 0f257d1: List item: The selected row takes filled tabs' current fill, darker than hover and visible on any surface, like a dialog's frame.
- 3384dbc: Transaction list: The flag sits right after the title, as a List item Flag in the warning color.
- 005a3b2: Card, List: A flush List in a Card.Body runs edge to edge, its text in line with the card's header, not padded twice.
- 11424df: List: The next day's pill stays sharp on its way up; a stuck pill covers the rows and fades them out itself.
- 3384dbc: Transaction list: Days under date dividers; a card's art or the rail's icon before the method.
- 11424df: Transaction list: Pending and declined color the whole row; money in colors only the amount.
- 70c5755: List item, List, Table, Spreadsheet, Dialog: Links and flush rows show the pressed fill; a header that stops being a date divider loses its clip; meta={0} shows; Table keeps one-shot items and redraws on dependencies, and piled headers' actions stay out of tab order; a resized pinned column moves its neighbors; a two-column dialog stacks under 640px.
- 20b3fe6: Slash app: Keyboard focus shows Slash's gold ring again; outline-none had turned it off in every component that uses focusRing, Scroll area and Chart.
- d1e7743: List item, Dialog: A List item's focus ring sits inside the row, so a scrolling column never clips it; Dialog.Left is 12px from the card, so a picked row's fill is 4px from the card and the frame alike.
- 62c6e85: List item: A checkbox in Leading takes only the box's width, 8px before the picture.

## 2.4.0 (2026-12-17)

### Minor Changes

- 8d6751a: Select: width, fit or full. Full fills the container with the icon and value at the left and the caret at the right edge; with a should rule for ghost selects.

## 2.3.0 (2026-12-17)

### Minor Changes

- 7e3154e: Combobox: ghost variant, no edge, fill or shadow until hovered, typed in or opened, with a should rule for when to use it.
- 7e3154e: Scroll area, Select, Combobox, Menu, Filter pill, Sidebar, Spreadsheet: every menu's list scrolls in a Scroll area with faded edges and no scrollbar, with a should rule for it.
- 7e3154e: Select: search, a search field atop the list that filters it, in either variant.

### Patch Changes

- 7e3154e: Input: the ghost variant takes the hover fill on hover and while typing, as a ghost Select or Combobox does; Filter pill's search field stays plain.
- 7e3154e: Input group: an open picker keeps its outer corners.
- 7e3154e: Select, Combobox: the list is the same at every size; a small field no longer shrinks its rows.

## 2.2.0 (2026-12-17)

### Minor Changes

- 9a5dbce: Inline chip: New. A reference to a thing inside text, like a card or a person, at the text's size: text in an agent's message, filled in a prompt; links, previews and unavailable, with selected and removable when filled.
- 9a5dbce: Hover card: A should rule to center it on its trigger, the default.

## 2.1.0 (2026-12-17)

### Minor Changes

- a534059: Timestamp: One way to write a date across the product: absolute, relative with the exact time on hover, or accounting's MM/DD/YYYY.

### Patch Changes

- a534059: Sidebar: Sits on the subtle surface, without the dotted gradient; the active item's icon stays regular; the nav scrolls in a Scroll area with fade and shows no scrollbar, expanded or collapsed.
- a534059: Scroll area: The browser's own scrollbars never show, even in a frame where Base UI can't add its style.

## 2.0.0 (2026-12-16)

### Major Changes

- 1607ab4: Table, Typography: amounts are body regular, Inter with tabular figures, never the number style; values are prominent or normal, subtle only for empty or unknown ones.
- 75517df: Tabs: the segmented variant and the variant prop are gone; use a full-width SegmentedControl for a form's sections.
- 75517df: Tabs: the spacing and indicator props are gone; tabs keep the default spacing and the standard underline.
- 1607ab4: Icons, Typography: an icon on its own must take the color of the text it sits with; only a state colors it apart. Table's bare name icon takes the name's color.
- 75517df: Tabs: one size, 48px; the size prop and its sm and content values are gone.
- 1607ab4: Table: rowHeight is lines, double (56px) or single (40px); a double-line table is one where a cell can take a second line.
- 5f58912: Sizes, Icons, Crypto icon, Spinner, Button, Icon button, Table, Spreadsheet: no 14px icons; the rail drops icons sm (14px), and icons take it, 16px in small controls and cells. Crypto icon drops sm; Spinner sm is 12px. Table and Spreadsheet cell visuals are 16px, the name's 32px where it's large.
- 1607ab4: Table, Entity icon: a card shows its Entity icon and its last four after an interpunct, Design team · 4021, never ••4021; Table.Cell takes last4. A cell's visual is 32px only beside a subtitle in a double-line table.

### Minor Changes

- 75517df: Tabs: vertical tabs look like ghost buttons, the current one filled with prominent text, no rail; Tabs.Tab takes counter and counterColor, neutral by default.
- 898bf70: Flow shell: new, the full-window frame of send money, a new invoice or a bill: header with a switcher or title, steps, form, side panel and footer.
- 898bf70: Select, Input: Select takes a ghost variant, a borderless picker as wide as its value; Input.Label takes an action at its right.
- d4eee9c: Card: dividers, a hairline under the header and over the footer; off by default, and the footer has no rule without it. size is now padding, since it sets only the space inside.
- 4782e97: Skeleton: fade, for pixels: the outer edges fade out a little so a large area melts into the page.
- d4eee9c: Flow shell: ratio on Body, how the form and the side panel share the width: 40-60 by default, 50-50 or 60-40.
- 898bf70: Form: new, sections, rows of fields side by side, and actions, for a form's layout.
- 5f58912: Spreadsheet: new, a Table you edit like a spreadsheet, for accounting: an active cell, ranges, copy and paste, input and combobox cells with marks, resizable columns. Table: HeaderCell takes after.
- 1607ab4: Table: row actions are medium IconButtons, 32px, in single- and double-line rows.
- d4eee9c: Chart: lines fade into a gradient between dotted edges, with a step curve, and read like Home's balance chart; yAxis; the readout is a hover card with each series' share; one series hides the legend.
- 75517df: Scroll area: new, a box that scrolls vertically, horizontally or both, with thin overlay scrollbars, or none at all with scrollbar={false}, and optional faders at the edges.
- 1607ab4: Table: a name cell's icon stands on its own, 14px beside one line and 20px beside two; for an icon in a box, pass avatar with an icon.
- 1607ab4: Table: a name cell's visual is an icon, an avatar, an entity icon or a crypto mark, 20px in a single-line table and 32px in a double-line one.
- 5f58912: Table, Spreadsheet: at the large size, an icon, an Entity icon or a crypto mark before a name is 20px; an Avatar stays 32px.
- 75517df: Tabs: without a divider, a horizontal row is filled like vertical tabs; page tabs keep the underline. Wider side padding, and a counter sits as far from the end as from the top and bottom.
- 5f58912: Entity icon: each size is a square, like an icon's, 16, 20 or 32px, with the picture centered in it, so it lines up with icons in the same place.
- 898bf70: Chart: new, bars or lines in the data-vis colors, with a readout on hover and by keyboard.
- d4eee9c: Upload zone: icon, in place of the upload icon before the default text.
- 898bf70: Card: new, a bordered box with a header, body and footer, default on the page or raised on a gray panel.
- 898bf70: Stepper: new, a number field with minus and plus to nudge a small count, on Base UI's NumberField; a flow's steps are vertical Tabs.
- 5f58912: Table: Cell takes visualSize, to pick the visual's size, and before, a word like To in the subtle color before the value. Spreadsheet: the name column's visual is 32px.
- 75517df: Tabs: give each tab an icon by default; add a neutral count only where it matters.
- 1607ab4: Table: boxes show on a row's hover by default, in the first column's gutter, or always with selection="always"; HeaderCell's pin keeps columns on the left or right; a Cell with onClick acts on its value with a fill; cells keep one line with an ellipsis and 14px icons; HeaderCell's wrap allows two lines.
- 898bf70: Upload zone: new, a dashed box to drop or pick files, with rows for picked files.
- 898bf70: Colors: data vis 01 to 15 and the balance chart colors, Slash's chart palette.

### Patch Changes

- 4782e97: Skeleton: pixels are 2px squares with no corners, only whole ones, each snapping between accent shades and opacities on its own clock, with no fade.
- 75517df: Tabs: filled and vertical tabs take a 32px ghost button's layout, vertical ones 4px apart; vertical tabs' fill hugs their content, and hovering anywhere on the row fills it.
- 5f58912: Table: every visual before a name takes the same slot, so names line up; a bordered table draws one rule at a pinned edge, and none after the box column.
- 75517df: Tabs: a current danger tab's label and underline are bright red, not the darkest red.
- 1607ab4: Table: the actions cell's right padding is 16px, so a 32px IconButton's icon sits 24px from the edge, like text.
- 5f58912: Table: a name's bare icon is the visual's size, 20px or 32px, like a card or an avatar, with nothing around it.

## 1.0.0 (2026-12-15)

### Major Changes

- d0d74c3: Description list: label and value share a baseline; Value takes icon and truncate; Action makes a value one button that copies or runs onClick, in place of DescriptionList.Copy, which is removed; Section, More and Slot are new parts.
- 2e94dac: Badge, Counter, Progress bar, Progress circle, Aggregations: Counter is its own component, not a Badge type; Badge drops radius for each size's own corners and rounded for a pill; Progress is now Progress bar and Progress circle, and an aggregation can lead with a Progress circle.
- 2ee545b: Input, Select, Combobox, Date picker, Textarea, Badge: Sizes follow one height scale, xs 20 · sm 24 · md 32 · lg 40 · xl 48. Fields' regular, sm and xs are now lg, md and sm; Badge's small is sm.
- abcd05d: Alert: Every alert has a title; a title can stand alone, and a description never goes without one.
- 2e94dac: Page header, Table toolbar, Aggregations, Table: Page header keeps the bar and tabs; its Stats and Toolbar are now Aggregations and Table toolbar, over the table they belong to, and the table's first and last columns sit 24px in, in line with them.
- 3eb1fec: Alert, Progress bar, Progress circle, Toast, Tabs, Button, Menu: color props are color everywhere. Alert's and Progress's tone and Toast's type become color, with loading its own prop; Tabs' tone becomes indicator, default or bold; Button's destructive variants and Menu.Item's destructive become danger.

### Minor Changes

- fe95ae9: Popover: A small card that opens from a button, with a title, a description, a close part, sides, sizes and an arrow.
- cf0ef91: Toast: A short message about something that just happened, in the bottom right corner: neutral, success, info, warning, danger or loading, with a description and an action, stacking.
- 370c8cd: Input: Input.Field takes prefix, suffix, iconLeft, iconRight, button and clearable; icon is now iconLeft, and Input.Left and Input.Right are for anything else.
- b79d372: Sidebar: Slash's nav, with the entity switcher, sections of items with icons, counts and the current page, groups, a footer, and a collapsed column of icons with tooltips.
- 79c3660: Segmented control: Pick one of two to five options that change a view, in three sizes, with icons or icons alone.
- 788110d: Input: Input.Button, a button at the field's edge in Input.Left or Input.Right, like a currency picker or copy; Input.Field takes iconRight.
- c690d31: Button group: Buttons joined into one control, like a split button or a set of related actions.
- 63ebd32: Collapsible: A section that opens and closes under a full-width trigger with a caret, on Base UI's Collapsible.
- 3fb0864: Alert: Column is the default layout; the dismiss button takes the alert's tone and keeps a column of its own, so it never moves the actions.
- f1cdf87: Date picker, Input: A field for a date or a range, typed a part at a time or picked from a Calendar, with presets; Input.Label has an id for it to point at.
- 8341eee: Filter pill: Slash's quick filters above a table, for a list, a search, a date range and the sort.
- 2df56ae: Input: Input.Field takes counter, a Counter after the text, like an account's balance; the playground's prefix and suffix take any text.
- fb5b498: Kbd: a keyboard shortcut in one key cap, with modifiers as symbols. Input: Input.Field takes kbd, the shortcut that focuses it.
- 6e96794: Combobox: Pick from a long list by typing, single or multiple with the picks as Badges, with groups and empty text.
- e00e848: Textarea: A multi-line field for an Input.Root that grows to a few lines and counts characters against a limit.
- ae5653b: App shell: The frame of a Slash screen, with the sidebar fixed at the left and the page in a card beside it, holding whether the sidebar is collapsed.
- 997b628: Spacing, Panel: Slash's named spacing (p-general-*, gap-list-item-*, p-content-normal, px-panel, px-page) is dropped for Tailwind's 4px step. Panels use px-3 and pages px-6, the same 12px and 24px.
- d40076d: Separator: A 1px line between groups of content, horizontal or vertical, subtle or strong.
- 1f5acd6: Menu: A list of actions or choices from a button, with icons, shortcuts, destructive, link, checkbox and radio items, groups and a submenu.
- 24e2be7: Select, Input: a leading icon, with the field's left padding tightened around it; Select.Trigger and Input.Field take an icon.
- 188527e: Switch: Turns one setting on or off at once, with a label row, a description and two sizes.
- 6d5867c: Avatar, Crypto icon: An avatar takes badges on its corners, each a direction on a solid color or a crypto network, with a halo; Crypto icon is new, the marks of sixteen networks and eight tokens, from @web3icons/core, in their own colors or a system color.
- 08761de: Alert, Aggregations: Alert's icon matches its title and its description is the tone's secondary text; Alert.Action is a medium button in the alert's tone; the dismiss button stays on the title's line. An aggregation with a progress circle comes first.
- bebc2b6: New pattern, New component: A pattern is how existing components answer a recurring situation, like a creation flow, with no code of its own. The placeholder Page header and Sidebar shell are gone.
- 4703e60: Tooltip, Icon button: Tooltip is a few words about a control on hover and focus, with a provider that groups them; Icon button's label tooltip is now a Tooltip, 8px off, wrapping at 320px.
- b7f61f7: Radio group: Pick one of a few options in a form, with a group label and a label and description per option.
- 545167f: Dialog: a height, auto or a fixed 480, 640 or 800px, so tabs over a form don't move it; the preview column is 380px.
- 2f719a3: Tooltip, Hover card: the tooltip is a white card in a frame tinted by its color, with a color and a status icon, as in Slash's UI kit; Hover card is new, the same look for more than a few words, and stays open under the pointer.
- b9b730e: Skeleton: new, a block in the shape of content that's loading, rect, circle or text lines, or around a component, in a muted fill that pulses.
- b5bf4d5: Badge, Select: Tag is now Badge, Internal app's name for the same thing. Select's rows use the system's shared list styles, which menus and comboboxes reuse.
- 9d54d2f: Alert: A message in the page about the page or a part of it, in a tone, with an icon, a title, actions and a dismiss button.
- 3fef55d: Entity icon: The small picture before a card, a card group or a virtual account, with each card's art and its state.
- 961f947: Breadcrumbs: Where a page sits, as links back up, with an icon box on the first crumb; a page title is a trail of one.
- b55f38b: Calendar: A month of days to pick a date or a range from, in Slash's gold.
- 6eabfc4: Select, Combobox, Tooltip, Drawer: The floating part is Popup, as in Popover, Menu and Dialog; Drawer's Container is Popup and its Content is Card.
- a30dae3: Dialog: A short task in the middle of the page, like confirming a delete, at 480 or 400px, with an alert kind for what can't be undone.
- eafc8d2: Counter: Success, warning, danger and info colors; hover and disabled follow the control it sits in.
- a527fb0: Payment card: a Slash card as it looks, flat, in virtual, silver, gold or black, at 208, 280 or 360px.
- 3c62bef: Empty state: What a list, table or panel shows when there's nothing in it, with an icon, a title, a description and actions, and a table variant.
- a18f308: Input: a ghost variant, no edge, fill or shadow, for a field whose container is its frame. Filter pill: the search popover is one ghost field.
- ba411fd: Collapsible: The caret can point right, and sit before the label.
- 422a98a: Select, Combobox: options take an icon and a detail, like an account's balance, and the field shows the picked one's; Combobox.Field takes an icon for while nothing is picked.
- 2df56ae: Input group: fields joined into one control, like a currency Select beside an amount. Select: in an Input group, the trigger leaves the label to the text field.
- fa2e849: Checkbox: A box to turn something on or off, with a label, a description and a mixed state.
- a46b5af: Switch, Checkbox, Radio group: a labelPosition for the label at the start, the control at the row's end; each part keeps its place whatever the order.
- 11c0a0b: Select, Combobox: an option's icon can be an element, like an Entity icon.
- 1b09778: Drawer: Panel is now Drawer, Internal app's name, from the right or left; its center placement is Dialog's now.
- da74be3: Filter pill: every list has search; multiple lists use checkboxes; conditional pills offer is and is not; the date pill picks any range on a calendar beside its presets; Sort reads Sort by Newest, with no colon.
- 60421f1: Description list: A record's details as label-value pairs, side by side or stacked, with dividers and a copy button for a value.
- 03f63bd: Dialog: Preview, a second column beside the form for what it makes, like Slash's two-column modal; the header moves into the frame over both.
- bbb80d7: Spinner, Button: A loading spinner at the icon sizes that takes the text color; Button's loading state shows it.
- 631bca7: Dialog: Slash's simple modal look, a white card in a 4px gradient frame; dividers can be turned off, and the parts then sit closer; color danger tints the frame; size lg is 800px, md 512px and sm 352px.
- b80aaee: New component, New pattern: Guides to adding a component, built from scratch to follow Slash's design, and a pattern made of the system's components.
- 0b60e44: Filter pill: picks that don't fit read as +2 after the ones that do.
- 545167f: Avatar: a borderless variant, for beside a title.
- b633759: Avatar: In a group, each avatar has a 2px halo in the surface color; the count of the rest is an avatar of its own.
- 89ceb19: Tabs: 48px tabs (36px small) 8px apart, the hover fill on the label, a darker underline, a divider, a danger color and a vertical orientation, as in Slash's UI kit. Counter: data-slot="counter".
- 11c0a0b: Entity icon: card groups and accounts have a soft light from the top left, like the black card, and take a color and a tone.
- a527fb0: Dialog: Header takes an avatar before the title.
- 410538b: Collapsible: The caret points right by default at the start, down at the end.
- 464819d: Avatar: A person or a company as a photo, initials or an icon, at six sizes, with Avatar.Group for several and a count of the rest.
- 6eabfc4: Checkbox, Menu: Checkbox.Box is the box for looking only; Menu's checkbox items draw it instead of a box of their own.
- f60aa0c: Counter: sizes sm (16px) and lg (24px) beside md, the 20px default. Input: a small field's counter is sm.
- 3fb0864: Aggregations: Item takes progressCircle, a 16px Progress circle before the figure, and anything in leading sits 8px from it.
- 61f3851: Select: Select.Trigger takes iconLeft (was icon) and prefix, text before the value like Sort by. Combobox: Combobox.Field's icon is now iconLeft.
- 25086af: Colors, Icons, Select: Icon colors (fill-icon-*) are gone. Icons take the content colors, text-*, like text, through currentColor; Select's check is text-accent-normal-default.
- 0af65e4: Icons: Phosphor's icons get Slash's 1.2px line from the system's styles, and the system has its own icons for what Phosphor doesn't: SVGs in icons/, imported from the system by name, with Phosphor's props.
- 985889c: Page header: The top of a page card, with the title in Slash's icon box, actions, stats, tabs and a toolbar.
- 314cf34: Truncate: new. One line of text cut at its end, start or middle, with characters kept at either side, filling the width it has or not.
- a527fb0: Tabs: a segmented variant, SegmentedControl's look for a form's sections, and an icon before a tab's label.
- 753839e: Skeleton: variant pixels, any shape as a grid of accent pixels that twinkle, in place of the gray fill.
- 7b557ff: Table: Sortable header cells with useSort, a box column to pick rows, row actions, a name cell with an icon and a subtitle, and a section header.
- c9294b4: Breadcrumbs: Five crumbs or more collapse to the first, an ellipsis with a menu of the ones between, and the last two.
- a0a35e0: Icons, Select, Button: Icons' rules follow Slash's line: regular everywhere, fill for a selected state or a status mark, and no weight for emphasis. Select's check is regular, and ButtonIcon's weight is regular or fill.
- 29e7589: Progress bar, Progress circle: How far a task has got, as a bar with a label, a value, tones, sizes and an indeterminate state, or as a ring in little room.
- 2496dab: Drawer: placement bottom, a sheet as tall as its content, and full, the window below 64px, for a flow like sending money, 24px at the sides like a page; both put the close button in the header. The header is plain white unless dots is on, and dividers can be turned off.

### Patch Changes

- 26e4048: Segmented control, Sidebar, Select: Tooltips and the list check use the shared Tooltip and listIndicator; Checkbox, Button and Input name the components that now cover what they left out.
- 828842f: Input: Input.Button is 24px tall in a large field too, 8px from the edge.
- 1af21f9: Description list: Show more is a medium ghost Button.
- c690d31: Button: Carries its variant as data-variant, so a Button group can draw a line between solid fills.
- c9294b4: Badge: Icons in its slots and the remove × take the label's color.
- cdb8774: Avatar: The medium size has 6px corners, and the extra small size's initials are 10px, so they clear its edges.
- 8d4ec3a: Filter pill: a picked pill keeps its rest fill and border; only what's picked turns prominent.
- 5df49db: Input, Select, Combobox: icons at the edges are neutral prominent; carets and clear buttons neutral normal. Combobox: once something is picked, the clear button takes the caret's place.
- 88005c2: Filter pill: with no colon, the label, operator and value sit a word space apart.
- 6d5867c: Avatar: A photo that fails to load looks like any initials avatar, the photo's white and lighter edge only once it loads.
- 634fd42: Slash app: Origin notes, token descriptions and code comments name what each entry follows in Slash's design, not Slash's v2 code.
- d2e306c: Counter: 4px sides, as in Slash's kit.
- 314cf34: Description list, Icons, Typography: a value's icon takes the value's color, and an Action's hover fill covers it too; Icons and Typography say an icon beside text takes the text's color.
- 38dfa70: Button group: In a full-width group, icon buttons keep their square.
- 545167f: Payment card: a cleaner chip, its contact pads parted by hairlines.
- db88a7a: Combobox: with multiple picks, clear or the caret centers on the first row of picks.
- 4204682: Combobox: the field's icon is a leading icon, and the field's left padding tightens around it.
- 775be51: Switch: its description is in the normal text color, as Checkbox's.
- 9e468a7: Input: the clear X takes Input.Button's colors.
- 3d8ca69: Collapsible: The caret points down while closed and up while open, like Sidebar's groups.
- 89744ed: Alert: The description is the tone's normal text, not its subtle text.
- ebbcaff: Table, Page header: Table.Empty is Empty state's table row and takes an icon; Page header shows its Breadcrumbs example.
- a4a4fba: Toast: its viewport carries data-slot="toast-viewport", so a frame can tell toasts are showing.
- 70a1fc8: Checkbox: The description is the normal text color; the check and dash are drawn for the 14px box.
- 631bca7: Dialog: the close button is a ghost Icon button in the header, and the header has no dotted gradient.
- 775be51: Popover: buttons inside it are md, the default size.
- 422a98a: Payment card: the virtual card's chip is tinted to its warm gray.
- 3d8ca69: Switch: In dark mode the thumb is a light gray, and a mid gray when disabled.
- ed7bbfb: Dialog, Drawer: the blanket carries data-overlay, so a page showing one in a frame can cover the window while it's open.
- 2df56ae: Select: the trigger's right padding tightens around the caret, like an icon at a field's edge. Input group: joins skip Select's hidden form input, so the last picker keeps its corners and edge.

## 0.1.0 (2026-12-15)

### Minor Changes

- Colors: Slash's colors from its design system v2, as data. A base palette of six warm OKLCH hues (neutral, gold, red, blue, orange, green), steps 100 to 1200 with neutral from 000, in a light and a dark version, plus the alpha steps the semantic colors use. Semantic colors keep Slash's names, area + family + emphasis + state: `bg-neutral-subtle-default`, `text-accent-normal-hover`, `fill-icon-danger-normal-default`, with the surfaces, transparent hover washes, overlays, the blanket and the two solid button fills. A dark theme with Slash's own dark values. Focus has its own token, `outline-focus`, in Slash's gold.
- Borders: Border colors on the same ladder, `border-neutral-normal-default`, that dividers share with `divide-`. Widths are Tailwind's `border` and `border-2`.
- Typography: Inter (variable, for Slash's 450 and 525 weights) and IBM Plex Mono. Slash's text styles, one class each with family, size, line height, tracking and weight: h1 to h3, title, body, caption, tiny, uppercase, button, link, number and counter, like `typography-body-regular` and `typography-number-small`.
- Spacing, Sizes: Tailwind's 4px step, as Slash's components use it, and Slash's named spacing: `p-general-md`, `gap-list-item-default`, `p-content-normal`, `px-panel` and `px-page`. Icon sizes `size-icons-xxs` to `size-icons-3xl`, and the sidebar's `w-sidebar-width` and `w-sidebar-collapsed-width`.
- Slash app: `@slash-universe/slash-app/data` exports the tokens, entries and changelog without the runtime, and `@slash-universe/slash-app/fonts.css` the fonts alone, so the design system space can show the system as data, never with its styles.
- Button, Icon button, Tag: Slash's ButtonV2, IconButton and TagV2, written fresh on their structure. Button has twelve of Slash's variants (solid CTA, neutral, filter, accent, destructive and destructive subtle; neutral, accent and destructive ghosts and links) at sm, md, lg and xl, with `Button.Icon` sized from the button, a selected filter, joined edges, and a spinner while an `onClick` promise runs. Icon button is a square Button, 24, 32 or 40px, whose required label shows as a tooltip. Tag is filled, outlined or a counter, in a color, at xs, small, md or counter size, with slots and a remove button.
- Input, Select: Slash's InputV2 and SelectV2 as compound parts. `Input.Root` is the field (label, control, caption or message), `Input.Field` the frame with `Input.Left` and `Input.Right` inside it, in Slash's field styles at 40, 32 or 24px, default, error or success. `Select.Root`, `Trigger`, `Value`, `Icon`, `Content`, `Item` and groups, on Base UI; in an Input.Root the trigger takes the field's label, size and state.
- Tabs, Table, Panel: Slash's TabsV2 (`Tabs.Root`, `List`, `Tab`, `Panel`, an underline that slides, at sm, md or content height), a Table after Slash's table views (56 or 40px rows, a caption header, cells on one line that scroll sideways when the table is wider than its space, clickable and selected rows, numeric cells, an empty row) and PanelV2 (`Panel.Root`, `Container`, `Content`, `Header`, `Title`, `Body`, `Footer`, `Close`, `XClose`), a 400px card from the right, left or center over a blurred blanket, its header on Slash's dotted gradient.
- Sidebar shell, Page header: Patterns for a Slash screen. Sidebar shell is the app frame, a 280px sidebar on the dotted gradient with sections of items, collapsible to 57px, beside the page. Page header is the title row with its icon tile and actions, and a toolbar row for filters.
- Radii, Shadows, Motion: Slash's radii from `rounded-2xs` (2px) to `rounded-3xl` (24px) and `rounded-full`; its drop shadows `shadow-sm` to `shadow-2xl`, `shadow-inner-sm` and the bevels of its solid buttons; 100ms and 200ms with ease-out and ease-in-out.
