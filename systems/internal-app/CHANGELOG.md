# internal-app changelog

One version line for the whole system. Tags look like `internal-app@0.1.0`. Each change adds a changeset, and `pnpm ds:version` writes them here as a release with its date. Every line starts with the entries it changes.

## 2.3.0 (2026-12-22)

### Minor Changes

- 2e8f4e0: Canvas spec: CanvasSpecStateList shows every state one under another, all the same height, with the name and note in a narrow column.

## 2.2.1 (2026-12-22)

### Patch Changes

- 030cb2c: Meter: Its entry says the neutral tone is the one you get with tone left out.

## 2.2.0 (2026-12-22)

### Minor Changes

- a33a5a8: Canvas frame: CanvasTopic takes a base, the system component a custom one is based on, in a chip after its title.
- 30d4f4f: Canvas frame: Full screen takes a panel beside the page, like a component's settings, and shows a component on dots in a slot people drag to any width.
- 03ed47a: Canvas frame: CanvasTopic takes a path and CanvasGroup draws a part's panel, for a components page as a tree of a component's parts.
- 6040d12: Canvas frame: CanvasConnector draws the board's lines, and CanvasDirection takes a rail to join a component's variants.
- 30d4f4f: Canvas spec: A proposed component's spec page on a canvas: playground, parts, states, anatomy and behavior.

### Patch Changes

- 85e302d: Playground: Code stays valid when typed text has quotes or tags.

## 2.1.0 (2026-12-21)

### Minor Changes

- 70c5755: Comments: Pins take an unread state, dark and flat, for a thread with a comment the viewer hasn't read.

## 2.0.0 (2026-12-21)

### Major Changes

- 211fcc6: Layers, Link chip: Layers drops meta's count for one toggle that collapses or expands every row, given foldable. A link chip's dots sit on its own fill while its name fades out, and go when a click lands elsewhere. The rows in +N's list get the same menu.
- 55c677a: Canvas sidebar, Canvas header: One full-height panel a side, cut into sections, replaces Canvas side panel's stacked cards. The header's name wraps instead of truncating.

### Minor Changes

- 6eea48d: Avatar group, Canvas sidebar: Avatar group shows who's here; the right sidebar takes it in a top row with actions, above review.
- 6bdba0a: Canvas sidebar: The left side takes an account section at its foot, for the AccountBox.
- 304feee: Playground: Every canvas can expand; with no header, its expand button sits on the canvas's top right.
- 55c677a: Link chip: A plus adds a link, and each chip's dots menu edits, copies or removes it.
- 8784d90: Materials: New flat material, today's small without change; small, medium and large add a dark bevel along the bottom edge. The Materials page shows the base materials on one shared radius; pick a radius by the surface, not the material.
- 16568ff: Scroll area, Canvas sidebar, Layers: A scroll area can leave out its scrollbar, and its own Tab stop. The sidebar's alerts and Layers' tree scroll with no scrollbar and faded edges; only the tree also drops the Tab stop, and Layers' label row stays put.
- 00ce9a6: Table of contents, Playground: Table of contents takes appearance="lines", short lines at a wide page's edge that open a named card on hover; PlaygroundHeadings takes a className for its headings.
- d357364: Canvas sidebar: Resizable, from a handle on the edge that faces the board, 280 to 560px, kept per side.

### Patch Changes

- 675c6b4: Canvas sidebar, Link chip: The first section keeps no hairline beside a resize handle, a blocked localStorage starts the width at 320 and still resizes for the visit, and hidden dots let a tap through to the link.
- 57c4961: Dialog: The body no longer cuts off the focus ring of a field at its top.
- 701af83: Canvas frame, Comments, Canvas toolbar, Page list, Layers: Tagged canvas, and listed in a Canvas section of their own.
- 15aceef: App shell, Sidebar, Table, Code block, Alert, Dialog: Use material-flat instead of material-small, so they keep today's look.
- 84038d9: Sidebar: The account box's status is for any MCP client, not only Claude: MCP status, Connect MCP.
- 3050ad2: Sidebar: The account box's avatar is square, to match the box.
- 7c95e6d: Materials: The token list shows each material's dark value with the dark theme's ring.

## 1.3.0 (2026-12-17)

### Minor Changes

- 6f2c0c7: Canvas frame: A component full screen takes any width, dragged by a resize handle on each edge.

## 1.2.0 (2026-12-17)

### Minor Changes

- e422196: Filter: new. A toolbar button that narrows a table of records by one field, one option or several; Tables of records uses it for its filters.
- 269bf6d: Canvas frame: A screen can take a component's own size, for a frame that shows one component on its own.
- 2e95d5e: Select: a cell variant, for a value changed in place in a table cell, like who a row is assigned to; regular text and no frame until it's hovered.
- 0296ca1: Canvas frame: The full-screen pill moves to the other edge with an arrow instead of a drag handle, gliding there.
- 8a14983: Canvas frame: CanvasTopic, a topic's title with its note under it.
- 2e95d5e: Timestamp: new. When something happened, relative for the last week, like 5m ago or Yesterday, then a date, with the exact time on hover.
- 8a14983: Canvas frame: The full-screen pill has a handle to drag it to the top or bottom, CanvasFrameFullScreenDivider between its groups, and Exit with Esc.
- e422196: Table of contents: new. The sections of a long page in a column beside it, marking the one being read; component pages use it.
- e422196: Table: TableCell takes a caption beside its text and a description under it, for two-line rows like a canvas's title, ticket id and description.
- 0b86c1d: Segmented control: Fill, to span its container with segments sharing the width.
- c4da808: Property list: A new component, for a label and its value on each row.
- 8a14983: Canvas frame: CanvasDirection and CanvasDirectionMark, for a topic's directions.
- 269bf6d: Page list: A canvas's pages, one picked, in the side panel.

### Patch Changes

- 3dc3a1f: Sidebar: the nav scrolls in a ScrollArea with fade, so its edges fade out where there's more to scroll.
- 2e95d5e: Table: a cell's caption and description are regular, not medium like the text before them, and the description is tertiary.

## 1.1.0 (2026-12-16)

### Minor Changes

- f5a7ecc: Playground: PlaygroundHeadings puts canvas titles and descriptions in the page, as section headings, and drops the playground's own title.
- 1b3babd: Link chip: new, a link to work in another app, with its logo and name; a row shows +N for the rest.
- 1607ab4: Playground: the code footer is a collapsible Code row, the whole row a button, with the copy button at its end; it starts closed.

### Patch Changes

- 1607ab4: Playground: expanded, long code takes at most half the height and scrolls, so the canvas keeps the rest.

## 1.0.0 (2026-12-15)

### Major Changes

- Internal app: The first stable release.

### Minor Changes

- f595e29: Collapsible: A new component for one section that opens and closes under its trigger, like resolved comments or advanced settings.
- 9a5bc9d: Button, Icon button: Toggles. With pressed or defaultPressed, a button stays on until it's clicked again.
- 6bf5cc7: Sidebar, App shell: Sidebar gets its own page, with the space switcher, nav and account box; App shell is the frame around it and the main panel.
- 6c59a29: Tables of records: A pattern for records people find, sort, pick and act on, page by page.
- 00b57ee: Select: A ghost variant with no frame until it's hovered, an icon or an avatar before each option and the value, and quiet meta text at the end of an option.
- 32b153b: Hover card: A new component, a preview of what a link points to, shown while the pointer rests on it or it has focus.
- 6c59a29: Menu: MenuCheckboxItem turns an item on and off, and the menu stays open, like a table's columns.
- e3dea23: Internal app: The package exports its changelog as `changelog`, built by ds:build from CHANGELOG.md and the pending changesets: each release with its date and bump, and each line with the entries it names.
- 7291279: Progress: New entry. How far a task has got, with a value or while its length isn't known.
- 631bca7: Playground: fullBleed; expanded, the canvas drops its padding, dot grid and code, and its content fills it.
- a56d277: Canvas frame: A new component for one page of a prototype on a canvas's board, with its label, its asleep, selected, awake and loading states, and its caption.
- 95445dd: Button, Icon button: A tone for a button on a surface in a status tone, like an alert. Default and ghost buttons, and ghost and secondary icon buttons, take the tone's color; buttons in an alert's actions get it on their own.
- f595e29: Accordion: A new component for a list of sections that each open to show their content, like a canvas's checks.
- 00b57ee: Form: A new component that checks its fields on submit, shows each error under its field, focuses the first, and takes a server's errors by field name.
- 95445dd: Spinner: A new component for a short or unknown wait. It takes the text color around it, is announced as a status, and comes in sm and md.
- 32b153b: Context menu: A new component, the actions on one thing opened with a right click or a long press. It holds Menu's items.
- c2336eb: Button: An xs size, 24px with a 12px icon, for a chip of buttons beside xs IconButtons, like a frame's label.
- 95445dd: Skeleton: A new component, a placeholder in the shape of content that's on its way, rect or circle, sized with className.
- 00b57ee: Radio group: A new component that picks one of a few options in a form, all in view, under a legend.
- e679769: Canvas toolbar, Playground: The canvas's components all start with Canvas, and the design system's own playground drops it. Toolbar is now CanvasToolbar, with CanvasToolbarTools, CanvasToolbarTool, CanvasToolbarSeparator and canvasToolbarStyles; CanvasPlayground is now Playground, with PlaygroundProps. Their pages moved to canvas-toolbar and playground; the old names stay as aliases, so earlier lines still lead to them.
- c2336eb: Canvas frame: The label takes buttons in a chip of their own at its right end, like a playing prototype's width, dark theme, Restart, Full screen and Stop; the label then spans the frame.
- 1f8f30c: Layers: A new component for what's on a canvas's board, as a tree with one Tab stop: rows that zoom the board, carets that fold topics and flows, step numbers and counts.
- 00b57ee: Slider: A new component that sets a number or a range by dragging, with its label and value above the track.
- 5f3f639: Icon button, Sizes, Breadcrumbs: Icon button gets a muted variant and an extra small size, 24px, a new control size; its icon is 16px at every size. Breadcrumbs' fold and caret are muted extra small icon buttons, 24px squares at both sizes.
- 00b57ee: Field: Fieldset groups fields under a legend. A Field shows the error a Form holds for its name, or its own when a check like required fails, and its hint steps aside.
- 9a5bc9d: Combobox: New entry. Pick from a long list by typing to filter it, one option or several as chips.
- 9a5bc9d: Command menu: New entry. A search over the app's places and actions, opened with ⌘K.
- 95445dd: Toast: A new component on Base UI's toast. ToastProvider renders a stack in the corner of the window; useToast() adds toasts by type, with an action, or from a promise.
- 7291279: Calendar: New entry. A month of days to pick a date or a range from, with the date helpers parseDate and today.
- f595e29: Separator: A new component for a line between groups of content, horizontal or vertical.
- 6c59a29: Table: With several rows to pick, a checkbox column starts the table, and the header's checkbox picks every row.
- fa1e330: App shell: SpaceSwitcher is a ghost Select of spaces now, with a label for its name, like "System".
- 9df845f: Table: A cell takes an icon or avatar before its text, which stays whole while a truncate column cuts the text.
- 1408440: New component: A new guide to adding a component to the system. It covers the principles and terms, where a component's files go, and, topic by topic, examples and guidelines: when to create a component, a variant or a pattern; building on Base UI first, and on React Aria where Base UI has no primitive; parts, slots and props, with `className` and `children` on every part as a last resort for restyling; variants and sizes with `tv()`; states; accessibility; motion; the entry, examples and changeset; and a checklist.
- f595e29: Kbd: A new component for a key or a shortcut, like ⌘K, in a hint, a list of shortcuts or a search field.
- 971d95e: Canvas frame: CanvasFrameFullScreen plays a frame's page over everything, filling the window at its real size, with its buttons and Exit in a small pill at the bottom. The caption's buttons sit in a chip like the label's, for a step's width, dark theme and Reset.
- 581d1cd: Table: Rows with an href open through RouterProvider, now exported, without reloading the page; ⌘ or Ctrl and a click opens a new tab.
- ed415d8: Sidebar: a search field under the header, fixed while the nav scrolls.
- 7291279: Meter: New entry. An amount within a known range, like storage used, with a tone when it needs action.
- 63f1cc3: Textarea, Toolbar, Comments: Textarea is a new component for text over more than one line, framed or bare, growing with its text. Toolbar is a new component, the floating bar of tools at the bottom of a canvas, with icon tools and their shortcuts. Comments is a new pattern: pins on a spot, the thread popup, a comment and a thread's row in a list.
- 48e8b0f: Breadcrumbs, Page header: Breadcrumbs is a new component, a trail back up whose last crumb is the current page, with a caret on a crumb to switch to its siblings and a fold for the middle of a long trail. Page header builds its trail with it and makes the title the last crumb.
- 32b153b: Dialog: An alert dialog, with alert, confirms something that can't be undone. It has no close button, and a click outside doesn't close it.
- 32b153b: Drawer: A new component, a side sheet that slides in from the right over the page, for a canvas's details or a table's filters, in two widths. It swipes away on a touch screen.
- dc88fb6: Canvas side panel: A new component for the cards that float over a canvas's board, in a column docked at either side, with a title row, a count, small buttons, and a scroll for the one that grows.
- 631a9ff: Page header, Typography: The page title is heading 18 medium, the same weight as the breadcrumbs' current crumb.
- 6c59a29: Pagination: Moves through a table's pages, with previous and next, the pages around the current one, and a compact form.
- 95445dd: Alert: A new component, a message in the page about the page or a part of it, neutral or in a status tone, with an icon, title, actions and dismiss. Its buttons take its tone.
- 00b57ee: Checkbox: A new component that turns an option on or off in a form, alone or in a CheckboxGroup under a legend, with a parent checkbox for all of them.
- f595e29: Scroll area: A new component for a box of fixed size whose content scrolls, with thin scrollbars and an optional fade.
- 7291279: Date picker: New entry. A field for a date or a range, typed a part at a time or picked from a calendar.

### Patch Changes

- b1d5cd3: Menu, Tabs: A disabled item or tab is described as it works: the arrow keys still reach it, so screen readers announce it, but it can't be picked.
- 95445dd: Button: Loading shows the Spinner component in place of its own icon; it looks the same.
- a2025f2: App shell, Comments, Page header: Components now, not patterns, with their traits listed. Their code moved to src/components/; imports don't change.
- 98a801c: Page header, Breadcrumbs: the header's title and trail are 14px, the size of the sidebar's space switcher, and its row lines up with the switcher.
- ed6cb5f: Table, Menu: A spec tree, each case linked to the example that shows it, and a Rows that open example for Table.
- e65cbda: Tabs, Select, Switch, Table, Spec tree, Canvas playground, App shell: Keyboard focus shows the focus ring again.
- 9a5bc9d: Select: Points to Combobox for more than fifteen options.

## 0.1.0 (2026-12-15)

### Minor Changes

- Colors: Colors in two layers. A base palette of 12-step OKLCH scales (gray, blue, green, orange, red), each in a light and a dark version, with hex fallbacks. Semantic tokens on top, by area. Backgrounds: 3 surfaces, muted, selected, 3 inverse surfaces, overlay, and a subtle and a solid background per status. Content: 3 levels, disabled, 3 inverse levels, one per status. Borders: 3 levels, inverse, one per status. Dividers: 2 levels. Plus focus and selection. Statuses are info, success, warning and danger.
- Colors: A dark theme that points every semantic color at the same step of the dark palette. Works on a whole page or on one area as an inverse surface.
- Typography: Geist and Geist Mono. Three groups (heading, label, body), each a set of sizes, composed into classes with a weight and, for label and body, mono: `text-label-14`, `text-heading-18-semibold`, `text-mono-label-12-medium`. Tailwind's own sizes, weights, leading and tracking are off.
- Spacing: Tailwind's standard 4px step (0.25rem), with a scale of 13 pixel steps from 0 to 64.
- Sizes: icons, avatars (20, 32, 40) and controls (28, 32, 36), plus sidebar, panel, popover and dialog widths. Rows and headers have no height token; they grow from padding.
- Radii: 3, 4, 8, 12, 16 and full.
- Materials: Materials instead of shadows: a transparent ring (1px, black at 10% or white at 15% in dark) plus soft shadows, as one box-shadow. Base `material-small`, `-medium`, `-large`; floating `material-tooltip`, `-popover`, `-modal`. Each has a dark version. Per element, `material-info`, `-success`, `-warning` or `-danger` recolors the ring and `material-thin` makes it 0.5px.
- Motion, Icons: Foundations: motion and icons, as DTCG tokens with a DSDS entry for each, taken from the Review app screens in Paper.
- Internal app: Components, each with a DSDS entry (traits, anatomy, guidelines for people and for agents): Button, IconButton, Avatar, Badge, Input, Field, Select, Menu, Popover, Dialog, Tooltip, Tabs, SegmentedControl, Table, CodeBlock and EmptyState. Built on Base UI, with React Aria for Table and tailwind-variants for variants.
- App shell, Page header: Patterns: App shell (sidebar, space switcher, nav, account box) and Page header. Spaces can be shown but not picked (`disabled`); nav section labels are medium, as in the drafts; the sidebar nav scrolls without a bar.
- Canvas playground, Switch, Code block: CanvasPlayground: one component on a dot-grid canvas, a properties panel built from `control.enum`, `control.boolean` and `control.text`, and the JSX for the current values with defaults left out. Switch, for on and off properties. CodeBlock can drop its own frame (`frame={false}`). Only the canvas is required: a header shows with a `title`, properties with `controls`, and a footer with `code` (or `name` on a playground), so plain canvases can show sizes, traits and API changes on any page, with at most one playground per page. A `description` adds a line under the title in `text-body-13` `text-secondary`, in place of a caption above the canvas; it needs a title. `CanvasPlayground.Item` puts a small caption under each thing on a canvas, usually its prop value (`text-mono-label-12`, tertiary); captions line up along the bottom, and things on a canvas sit 24px apart.
- Code block: CodeBlock highlights with Sugar High (`sugar-high` 2.6.4, only its TypeScript and YAML settings). New `tsx` language, used by the playground's code and the import lines; shell keeps its `$` prompt without highlighting. Code is 14px, like the text around it: `text-mono-label-14` on one line, `text-mono-body-14` for more.
- Button: Button variants renamed: `secondary` is now `default`, `primary` is `cta`, `destructive` is `danger`; `ghost` stays. New `danger-bold`: solid red (`bg-danger-bold`, a step darker than `bg-danger-solid`, the same red in both themes) with white text (`text-on-solid`), 5.3:1. Pressing a button scales it to 97%, except when disabled, loading or with reduced motion.
- Colors, Code block: Code colors: `color.code.keyword` (pink), `.string` and `.component` (green) and `.property` (red), from Geist's code block palette by way of Sugar High's vercel theme, with dark versions. Utilities `text-code-*`, for CodeBlock only: the color foundation now says code is the one place hue marks something other than a state. Names, punctuation and JSX text stay `text-primary`; comments `text-secondary`; in YAML, keys take the property color and values the string color.
- Internal app: `tv()` and `cn()` merge classes with the system's own text styles, sizes and materials, from a generated `merge.generated.json`.
- Spec tree: SpecTree, from the spec tree on the Table and Button pages in Paper: everything a component supports as a tree in `text-mono-body-13`, each level of branches in a column of its own, joined by `border-primary` connectors. Optional lanes, like Example and Check, put a mark on every case: a dot when covered, a ring when missing, a dash when it doesn't apply. The footer counts cases, fully covered ones and each lane. Entry pages show it in place of the traits list, built from the traits and without lanes until entries say what's covered. Same surface as the canvas playground (`rounded-md`, `material-small`).
- Spec tree, Button: Spec tree sections: an entry can carry its tree as a `slash.spec-tree` section, a custom DSDS section kind, as the PRD has it. A case links to the example that shows it (`example`, an id on the page) and the test that checks it (`check`, a file), or is `none: true`; a missing link is a gap. Its page then shows Example and Check lanes, and an Example dot jumps to its canvas (CanvasPlayground takes an `id`). ds:check checks the section's shape, that the tree has Keyboard and Errors branches, that test files exist, and that every trait shows up as cases. Button has one: 18 cases, 13 with an example, none with a test yet.
- Table: Table covers reference tables as well as records. `frame` puts it on the canvas playground's surface (its header stops sticking, and the frame is the last line); `columnDividers` adds lines between columns; `verticalAlign="baseline"` lines cells up on their first line, for rows that wrap. `TableHeader` can be `muted` (`bg-secondary`, medium names) or `visuallyHidden`. `TableRow` can be `muted` (`bg-secondary`, `text-secondary`) and `dashed`, which dashes the divider above it in `border-secondary`. Rows without selection or row actions stay static: no hover, and their text can be copied. Entry pages now show guidelines and anatomy as framed tables. People's rules show by level, must first, then must-not, should, should-not and may, and agent rules always come below them, muted, with dashed dividers, even when they refine one; Table's guidelines make that a must. Anatomy has no column dividers; they're for values compared across columns, like a token in each theme.
- Table, Canvas playground: Table has a playground: header style, frame, column dividers, vertical alignment, rows that are static, selectable or open, sorting, a muted or dashed last row, and empty. A playground can now take `code` as a function of its values, for a component made of parts. Its table is six canvases in six columns (canvas, a summary that wraps, stays on one line or truncates, a status badge, an owner with an avatar, flags and when it changed), sortable by name, flags and date, and its code lists every column with its options.
- Canvas playground: Something wider than a canvas starts at the canvas's edge and scrolls, instead of spilling off both sides where its start can't be reached; narrower things still sit in the middle.
- Canvas playground: A playground with properties can expand from a header button, for big components like a table: it covers the content pane it scrolls in, in place (`fixed`, under popups so selects and tooltips still open above it), so values and the component's own state carry over, while the sidebar and the page header stay. The page under it holds its place and goes inert. Esc or the button collapses it, an open select first.
- Canvas playground: A playground's 512px limit is on its content row, the canvas and properties, not the whole playground. The header and footer add to it, so long code is never cut off.
- Canvas playground: A `resizable` canvas puts what's on it in a stage with a grip on its right edge, to narrow it and see how a component wraps and truncates: drag, or arrow keys; a double-click, End or Enter fills it again. Table's playground and examples have it, and so do Spec tree's examples, since both fill their width; Button's and Badge's don't need it.
- Table: A framed Table wider than its space scrolls sideways inside its frame, like a spec tree, instead of cutting off its last columns. Column names and end-aligned cells, numbers and dates, stay on one line, so "1h ago" or "Last active" never breaks before the table scrolls.
- Table: `TableColumn` takes `nowrap`, to keep a column's cells on one line, like ids, emails or token names; end-aligned columns have it on. And `truncate`, to cut a column's text to one line with an ellipsis, the whole text in a tooltip on hover when it's cut; the column keeps its full width when there's room and gives way when there isn't. Cells now follow their column's `align`, `nowrap` and `truncate`, so none is set on every cell, though a cell can still set its own. New Truncate example on the Table page.
- Table, Segmented control: A static Table, with no selection, row actions or sorting, is now a plain table rather than a React Aria grid, and looks the same. Arrow keys don't move between its cells, so controls in it keep their own tab stops; its row headers are `th scope="row"`, and `styles.css` has every `th` inherit its weight and alignment until a text style sets them; screen readers hear a table. Tables that pick, open or sort stay grids. Guidelines and anatomies are static, and the Segmented control's examples are now a framed static table: each case beside its live examples.
- Internal app, Canvas playground: Every component and pattern page shows its examples on canvases, as Button's do: one per variant, size or trait, each with a title, a line on when to use it, captions, its code and an `example-` anchor for its spec tree, and a playground where there's something to try (all but App shell, Canvas playground and Spec tree). Segmented control's examples moved off their table onto canvases too, and the old row layout is gone. Components that fill their width, like inputs, tabs, code blocks and page headers, are on resizable canvases; an overlay's canvas shows its trigger, and its playground sets the side, the alignment and the optional parts. A `CanvasPlayground.Item` with a width, like `w-60 max-w-full`, now lets what's in it fill that width, so inputs, selects and fields fill their item and narrow with a resizable canvas. The canvas is now `relative`, so something absolute in a component on it, like a label for screen readers, stays inside it instead of stretching the page.
- Internal app, Radii: Foundation pages: Tokens first, then Examples on canvases, then Guidelines. Radii first: canvases for the scale, the radii in use from a segment to an avatar, and nesting, where an inner corner is the outer radius less the padding; its tokens are a framed table with a sample, the utility, the value and what each is for.
- Table: A static Table written out by a server component now follows its columns too. Each `TableColumn` gives the table its `align`, `nowrap`, `truncate` and `isRowHeader` as it renders, instead of the table looking for its columns among its children, which it couldn't recognize when they came from the server. Guidelines and anatomies on entry pages now have `th scope="row"` row headers, and the foundations' token table is a server component again, its values right-aligned. `TableHeader` comes before `TableBody`, as in HTML. Grids work as before.
- Spacing, Sizes, Motion: Spacing, Sizes and Motion follow Radii: a token table with a sample of each, then canvases. Spacing shows its scale as squares, gaps from chips to sections, and padding from a popover to a dialog. Sizes shows the three control heights side by side, icons and avatars, and the four layout widths at full size. Motion shows fast hover and press against a base menu, and the small moves of a switch and a tab's underline.
- Materials, Icons: Materials and Icons too. Materials' token table gives each material's widest shadow and the radius it pairs with, then the two ring widths; canvases show the base and floating materials, status rings with a card inside keeping its own ring, and the thin ring. Icons have no tokens of their own (their sizes are on Sizes), so the page is canvases and guidelines: the common icons by import name, sizes, color from the text beside them, and fill only for a selected state.
- Typography, Colors: Typography and Colors finish the foundations. Typography's tokens are tables of families and weights, then heading, label and body styles, each with an "Aa" in the style and its size and line height; its canvases show how a class is built, the three groups, weights, mono and the defaults on a small card. Colors is almost all tokens, so it has no Tokens part: each group is a section of the page, the base palette first as a grid of step numbers and swatches, then a table per semantic group, with each token's palette step in the current theme, then contrast as two framed tables, ratios under the minimum in red; its canvases show a small screen in the semantic colors built from the system's components, states, a dark area next to single inverse elements, and code colors. Every foundation page now reads Tokens, Examples, Guidelines.
- Internal app: Token tables have one Token column, the sample and then the utility, like a color tile and `bg-primary`, instead of a name and a separate utility. The spacing unit shows its variable, `--spacing`. Values start-align like the text they are, `gray.12` or `16 / 24`, on one line.
- Table: Table takes `bare`: no frame, no header fill, and no padding at the table's left and right edges, so it lines up with the text around it; rows keep their padding and dividers, columns their gap, and the last row has no line under it. For a short reference list under its own heading, like tokens; it takes the frame's place. And `highlightRows`: a static table's rows take a secondary fill on hover, as a guide for the eye across a long row, while nothing opens and the table stays static. The Colors page's token tables have it. New Bare example and playground switch on the Table page, a guideline for people and one for agents, and the foundations' token tables are bare now.
- Avatar, Colors: Avatar takes `variant` and `tone`. The default stays as it was, a muted fill, quiet for product UI. `outlined` adds a material, `bg-primary` with `material-small`, for emphasis, like the icon in an alert or a feature announcement. `tone` is neutral or a status (info, success, warning, danger): the status background and content color, and, outlined, the status ring too. Tones only mark a state, never a person or a space, so the color foundation now says avatars stay gray unless a tone marks a state; inverse stays gray. The Avatar page has canvases for variants, tones, outlined tones, a photo (a mock gradient in the app's `public/mock`) and emphasis, and its playground sets the variant, the tone and a photo.
- Badge: Badge takes `variant` and `tone`, like Avatar. A badge's status moved from `variant` to `tone` (neutral, info, success, warning, danger), and `variant` is now `default` or `outlined`, the same names as Avatar's, so the default is the one to use. Default is a fill with no edge: neutral badges are now `bg-muted` instead of white with a border, and status badges look as before. Outlined adds a border, `border-tertiary` on `bg-primary` for neutral (the old neutral look) and the status border in a tone; every badge keeps a 1px border, transparent by default, so both are 22px. Every screen and example now uses `tone`. The Badge page has canvases for variants, tones and outlined tones, and its playground sets both.
- Canvas playground: The canvas in CanvasPlayground is lighter: `bg-primary` instead of `bg-secondary`, and its 16px dot grid is a step subtler, `divider-secondary` instead of `border-tertiary`, so it reads as a canvas without looking gray.
- Dialog: Dialog puts its actions in the card, from "Dialog · actions in the card" on the Components page in Paper. The header, body and actions sit on a white card (`bg-primary`, `rounded-lg`, `material-small`) inside the popup; `DialogActions` replaces `DialogFooter` and goes under the body, or under the header when there's no body. New `DialogTray`: one message under the card, tucked 12px behind its bottom corners, with a 16px icon, an optional title and the text, or a row of your own, like a status line with a link, key hints or step progress. Its `tone` is neutral (`bg-tertiary`) or a status, like Badge's. With nothing to say there's no tray, and the dialog is just the card. The popup is as tall as the window at most, and the body scrolls while the actions and the tray stay in view. The Dialog page has canvases for a task with a status tray, a form with no tray, a delete with a danger tray, tray tones, and rows of your own, and its playground sets actions, the tray's tone and its title.
