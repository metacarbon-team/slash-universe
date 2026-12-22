---
name: internal-app
description: Build Slash Universe's own screens with the Internal app design system. Use when adding or changing any page, layout or component in apps/universe, or any token or entry in systems/internal-app.
---

# Building with the Internal app system

The system lives in `systems/internal-app`. Its entries are in `manifest/` (DSDS 0.23.1) and its tokens in `manifest/tokens/` (DTCG). Read the entry for anything you use; its `for: agent` guidelines are written for you.

## Tokens become utilities

Only this system's tokens exist as Tailwind utilities. Tailwind's default palette, type scale, radii and shadows are switched off.

```
background   bg-primary  bg-secondary  bg-tertiary  bg-muted  bg-selected  bg-overlay
             bg-inverse-primary  bg-inverse-secondary  bg-inverse-tertiary
             bg-info  bg-success  bg-warning  bg-danger                    (status badges, banners)
             bg-info-solid  bg-success-solid  bg-warning-solid  bg-danger-solid  (dots, marks)
             bg-danger-bold  bg-danger-bold-hover                            (the danger-bold button)
content      text-primary  text-secondary  text-tertiary  text-disabled          (text and icons)
             text-inverse-primary  text-inverse-secondary  text-inverse-tertiary
             text-info  text-success  text-warning  text-danger
             text-on-solid                                     (on a bold fill; white in both themes)
border       border-primary  border-secondary  border-tertiary  border-inverse
             border-info  border-success  border-warning  border-danger
divider      border-divider-primary  border-divider-secondary  (or divide-divider-*)
focus        outline-focus
code         text-code-keyword  text-code-string  text-code-component  text-code-property
             syntax colors (Geist's code palette); only CodeBlock uses them, never a screen
type         text-{heading|label|body}-{size}[-medium|-semibold]     Geist, normal weight by default
             text-mono-{label|body}-{size}[-medium|-semibold]       Geist Mono
             heading 16 18 20 24 28 32 · label 10 11 12 13 14 16 18 20 · body 12 13 14 16 18 20
             label for one line of UI, body for text that wraps, heading for titles
             e.g. text-label-14 (app default), text-label-12-medium, text-heading-18-medium (page title), text-mono-label-12
space        Tailwind's standard 4px step: p-4 is 16px, gap-1.5 is 6px
size         size-icon-sm  size-icon-md  size-avatar-sm  size-avatar-md  size-avatar-lg
             h-control-xs  h-control-sm  h-control-md  h-control-lg     (24 28 32 36; xs for an icon button in text)
             w-sidebar  w-panel  w-popover  w-dialog
             rows and headers have no height token: size them with py-* and a text style
radius       rounded-xs 3  rounded-sm 4 (default)  rounded-md 8  rounded-lg 12  rounded-xl 16  rounded-full
material     material-flat  material-small  material-medium  material-large  (base: surfaces on the page)
             flat for panels, tables and content; small, medium, large add a dark bottom bevel (raised)
             material-tooltip  material-popover  material-modal       (floating: above the page)
             a ring plus shadows; pair with a bg and a radius, never with a border
             recolor the ring: material-info  material-success  material-warning  material-danger
             e.g. bg-info rounded-md material-flat material-info  (that element only, not children)
             ring is 1px; material-thin makes it 0.5px (same rule, combines with a status ring)
motion       transition (120ms, standard easing)  duration-(--duration-base)
```

## Components and patterns

Import every component from `@slash-universe/internal-app`. Each has an entry in `manifest/components/`; read its `for: agent` guidelines before using it. Patterns, in `manifest/patterns/`, are guidance with no code: how to handle a recurring situation with these components.

```
action       Button (default · cta · ghost · danger · danger-bold; xs sm md lg, xs only in a chip of
             buttons like a frame's label; icon, iconEnd, loading;
             scales to 97% when pressed; pressed and onPressedChange, or defaultPressed, make default
             or ghost a toggle that stays on, its label unchanged)
             IconButton (ghost · muted · secondary · primary; square, xs 24 · sm · md · lg, the icon 16px
             at every size; label required, shows as a tooltip; render it as a MenuTrigger to open a menu;
             pressed or defaultPressed for a toggle, like showing a pane)
             buttonStyles() for a link that looks like a button
display      Avatar (round person or square tile; default · outlined; tone neutral or a status, only for
             a state; sm md lg; name, src, icon, inverse)
             Badge (default · outlined, a border; tone neutral or a status, only for a state; dot for a
             status dot on neutral; icon; sm md)
             LinkChip (href, label; logo and app name from the URL, opens in a new tab) and LinkChips
             (links { url, label? }[], max 3, the rest behind +N in a popover; onAdd for a plus, menu(link, i) for a chip's dots menu)
             Table + TableHeader, TableColumn, TableBody, TableRow, TableCell (React Aria; records sit
             on the panel; a reference table like guidelines takes frame, columnDividers,
             verticalAlign="baseline", TableHeader muted or visuallyHidden, TableRow muted and dashed;
             align, nowrap and truncate go on TableColumn, and its cells follow; TableCell icon or
             avatar={{ name, src }} leads its text and stays whole when it's cut; rows that open take
             href, inside the app's RouterProvider; without selection,
             row actions or sorting it's a plain table, so controls in cells keep their tab stops;
             selectionMode="multiple" adds a checkbox column by itself, with selectedKeys and
             onSelectionChange, "all" from the header's checkbox)
             Accordion + AccordionItem (value, title, meta, icon; children open under the row; one open at
             a time unless multiple; defaultValue={["…"]} to start some open; lines between items)
             Collapsible + CollapsibleTrigger (meta), CollapsiblePanel (one section that opens under its
             trigger, like resolved comments or advanced settings; defaultOpen, or open and onOpenChange)
             Separator (horizontal · vertical; secondary between groups · primary between sections; spaced
             by the layout's gap, not margins)
             ScrollArea (a box that scrolls; give it a height through className; vertical · horizontal ·
             both; fade for the edges; scrollbar={false} for none, in quiet panels, always with fade; focusable={false}
             when the content keeps its own focus, like a tree; contentClassName lays
             out the content)
             Kbd (a key or a shortcut; meta, shift, alt, ctrl as props, shown in the Mac's order; sm md;
             a menu's or a tooltip's shortcut stays plain text)
             Meter (an amount out of a limit, like storage; label, or aria-label; value, max; meta for the
             amount in its units, "7.2 of 10 GB"; tone warning when nearly full, danger when full)
             CodeBlock (tsx · yaml · shell · text, highlighted by Sugar High in the code colors; title; copy; frame)
             EmptyState (icon, title, description, actions)
             CanvasFrame + CanvasFrameLabel, CanvasFrameScreen, CanvasFrameCaption, CanvasFrameFullScreen
             (one page of a prototype on a canvas's board; CanvasFrame sets the width; CanvasFrameLabel
             icon, title, meta, also alone above a flow, actions in a chip of their own on the right, xs
             Buttons and IconButtons, and the label spans the frame; CanvasFrameScreen 8 by 5, awake or
             selected for the blue ring, loading, the page in children, pins in overlay;
             CanvasFrameCaption index from 1, current, live with meta, actions in the same chip for a
             step's width, theme and Reset; CanvasFrameFullScreen open, onOpenChange, title
             for screen readers, sm IconButtons in a pill at the bottom, the page in children filling
             the window unscaled, panel for a component's settings on the right; a component stands on
             dots in a slot it fills, with a CanvasFrameResizeHandle on each side; the main way to
             play: Play as the cta, Play on canvas under it)
             CanvasSpec (a proposed component's spec page on a canvas's components page: 1080px wide, as
             tall as its content; CanvasSpecHeader title, path, description, base for a changed system
             component; variants are stacked trees, each with a CanvasDirection; then a CanvasSpecSection each for Playground, Parts, States, Anatomy and
             Behavior, empty when it isn't written yet; draw the component in a CanvasSpecStage, with
             CanvasSpecPlayground (under nests a control, is for some of an enum's values;
             CanvasSpecSettings is its settings alone, for full screen), CanvasSpecParts + CanvasSpecPart, CanvasSpecStateList + CanvasSpecStateItem for every state,
             CanvasSpecStates only to switch an anatomy between states, CanvasSpecCallouts +
             CanvasSpecMeasures, CanvasSpecBehavior; CanvasSpecConnector for the tree's lines)
             CanvasSidebar (one full-height panel a side over a relative board, cut into sections; left:
             header, alerts, pages, layers; right: review, comments; loading for skeletons; resizable,
             280 to 560px from the edge facing the board, kept per side;
             CanvasSidebarTitle for a section's quiet title row with meta and actions)
             CanvasHeader + CanvasHeaderBack (the left sidebar's header: back and version on one row,
             the title wraps and never truncates, description clamped at 3 lines, links, notice, meta)
             Playground (for the design system's pages, not a canvas's board: components, live, on a
             dot-grid canvas; title adds a header, description
             a line under the title (no caption above the canvas), code a footer; as many plain canvases
             per page as needed, one per trait; at most one with controls
             (control.enum / control.boolean / control.text) and name, the page's playground,
             which has reset and expand in its header; resizable for components that fill
             their space, like a table, to test wrapping and truncation)
             SpecTree (everything a component supports, as a tree of { label, children }; each leaf is
             a case; lanes like Example and Check with coverage per leaf, a string links the mark;
             none: true for a case that doesn't apply; no lanes until coverage is known)
form         Field (label, description, error, invalid, name) around one Input, Select or Textarea;
             Fieldset (legend, description, disabled) around a few Fields, in a long form
             Input (sm md lg; icon, end)
             Select (items, each { value, label, icon or avatar, meta }, avatar as Avatar's props, 20px;
             placeholder; default · ghost, no frame until hovered, for a switcher or a toolbar; sm md lg;
             icon for a fixed one, like a funnel)
             Combobox (a Select you type in to filter, for more than about fifteen options; Select's items;
             placeholder says what to search for; empty for no matches; multiple for chips, value an array;
             required in a Form; sm md lg; icon)
             Switch (on or off, takes effect at once; label)
             Checkbox (on or off, saved with the form; label, description, or aria-label alone; indeterminate;
             alone takes name, required, error) and CheckboxGroup (label is the legend, name, value as an
             array, description, error; allValues and <Checkbox parent /> for an "All" checkbox)
             RadioGroup + Radio (one of two to five, all in view; label is the legend, name, value,
             required, description, error; each Radio a value and a label)
             Slider (label, or aria-label; value shown at the end; min, max, step, format; two numbers
             for a range, with thumbLabels)
             DatePicker (React Aria; typed a part at a time, or picked from a calendar; its own label,
             description, error, so no Field; range for { start, end }; min, max, isDateUnavailable;
             sm md lg; a Form doesn't check it, so check it on submit and set invalid)
             Calendar (React Aria; a month that stays on screen; aria-label; range, months={2}; min, max,
             isDateUnavailable). Dates are parseDate("2026-12-18") or today(getLocalTimeZone()), both
             exported; toString() gives the ISO string
             Form (validationMode; errors={{ name: "…" }} from a server; onFormSubmit gets the values by
             name; checks on submit and focuses the first error; each field shows its own)
navigation   AppShell (the frame every screen sits in: sidebar={<Sidebar>}, then the page; put it in
             the space's layout.tsx)
             Sidebar + SpaceSwitcher, NavSection, NavItem, AccountBox (a space's own panel: the switcher
             in header, the account box in footer, NavSections as children; NavItem
             render={<Link href />} with active from the route; SpaceSwitcher is a ghost Select of
             spaces, label="System" to switch systems)
             PageHeader (title, count, breadcrumbs as Breadcrumbs above the page, meta, actions;
             the title becomes the last crumb; children are the toolbar)
             Breadcrumbs + Breadcrumb (a trail back up, top first; the last crumb is the current page;
             href, or render={<Link href="…" />}; no link for a level with no page; all medium weight,
             md label-14, or lg label-16 beside a title; switcher={{ label, items, value, onValueChange }} adds a
             caret for a crumb's siblings; past maxItems, 4, the middle folds into a menu)
             Tabs + TabList, Tab, TabPanel (views with their own panels)
             SegmentedControl (one of two to five values; iconOnly)
             CommandMenu + CommandMenuTrigger (one per page, opened with ⌘K; groups of { label, items },
             each item { value, label, icon, meta, keywords, onSelect }; the menu closes, then onSelect runs)
             Pagination (page from 1, pageCount, onPageChange; under a table of records; first, last and
             the pages around the current one, seven slots; compact for "3 of 12"; md sm; label when a
             page has two)
             Layers + Layer (a canvas board as a tree, one Tab stop; nest Layer rows, id
             unique in the tree,
             onAction zooms, icon or index from 1, count; open rows in expandedKeys, all to start; foldable = every
             row that holds rows, for the collapse and expand all toggle)
overlay      Menu + MenuTrigger, MenuPopup, MenuItem, MenuRadioGroup, MenuRadioItem, MenuCheckboxItem
             (on and off, checked and onCheckedChange, stays open, like a table's columns), MenuGroupLabel,
             MenuSeparator
             ContextMenu + ContextMenuTrigger (the area, styled by you), ContextMenuPopup holding Menu's items
             (a right click or a long press on one thing; the same items behind a More button too)
             Popover + PopoverTrigger, PopoverPopup (content, not actions)
             HoverCard + HoverCardTrigger (a link, href), HoverCardPopup (a preview of where a link goes, on
             hover or focus; only what that page shows too, no buttons or links)
             Dialog + DialogTrigger, DialogPopup, DialogBody, DialogActions, DialogTray, DialogClose
             (header, body and actions on a white card; an optional tray under it holds one message,
             neutral or a status tone; <Dialog alert> to confirm what can't be undone: no close button,
             a click outside doesn't close it)
             Drawer + DrawerTrigger, DrawerPopup (title, description; md 320 · lg 520), DrawerBody, DrawerActions,
             DrawerClose (a side sheet from the right for details, filters or a longer form)
             Tooltip (wrap one focusable element); TooltipProvider once around the app
             Comments: CommentPin (default · open · resolved), CommentPopup (title, actions, footer),
             Comment (lead, meta), CommentRow (selected); threads pinned to a spot, like a frame
feedback     Alert (neutral · info · success · warning · danger; icon, title, actions, onDismiss; a message
             in the page that stays until its cause changes; role="alert" or "status" when it follows an action)
             ToastProvider once around the app, then useToast(): add({ type, title, description, actionProps }),
             promise(p, { loading, success, error }) (a short message after an action; closes by itself)
             Spinner (sm md; label, or aria-hidden beside text; takes the text color; in a button, Button's loading)
             Progress (a task that finishes, like an upload; label, or aria-label; value, max; meta, "2 of 5";
             value={null} while its length isn't known; swap in the result when it's done)
             Skeleton (rect · circle; sized with className, my-1 h-3 for a 20px line; aria-busy on the region)
```

- A list of records people find, sort, pick and act on, like canvases: follow Tables of records, `manifest/patterns/tables-of-records.dsds.yaml`. Search, filters and a column menu above a Table with checkboxes, the picked rows' count and actions in the toolbar's place, the rows showing and Pagination under it.
- Triggers take the control through `render`: `<MenuTrigger render={<Button iconEnd={<CaretDown />}>Sort</Button>} />`.
- Pass variants as props, and fill slots (`icon`, `title`, `actions`, `meta`) through theirs. `className` is for layout (`ml-auto`, `w-60`). Restyling through `className` or `children`, like a color, a height or a text style, is the last resort, for a one-off no variant, slot or prop does yet.
- Writing a new component in the system: follow the New component guide, `manifest/patterns/new-component.dsds.yaml` (Patterns › New component in the design system space). It says when something is a component or a pattern, Base UI first and React Aria where Base UI has no primitive, flat compound parts (`DialogPopup`, not `Dialog.Popup`) with a slot or a prop for the common case and `render` on triggers, `className` and `children` on every part, variants with `tv()` and `cn()` from `src/lib/tv.ts`, states, accessibility, motion, what its entry and examples hold, and the checklist: `pnpm ds:build`, `pnpm ds:check`, `pnpm typecheck`, `pnpm lint`.

## Rules

- Never set font size, line height, tracking or weight on their own: `font-medium`, `leading-*`, `tracking-*` and `text-sm` don't exist here. Pick a text style.
- Never write a hex value, an oklch() value or a palette variable (`--palette-*`). If no semantic token fits, ask before adding one.
- For a whole dark or inverse area, put `data-theme="dark"` on it and keep the same utilities; they flip. Use `*-inverse-*` only for a single inverse element, like a primary button.
- The `dark:` variant follows `data-theme="dark"` on an ancestor, not the OS setting. You rarely need it: semantic utilities already flip.
- Spacing steps: 0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 12, 16 (0 to 64px). Fixed sizes of controls, rows and panels use the named size utilities.
- Hue means state only: info (blue), success (green), warning (orange), danger (red).
- Icons come from `@phosphor-icons/react` (`/dist/ssr` in server components), regular weight, `size-icon-md` or `size-icon-sm`.
- Sentence case everywhere.

## Changing the system

1. Edit the DTCG file or the DSDS entry. A component's spec tree is a `slash.spec-tree` section in its entry: branches are `label` + `items`, cases link an `example` (the id of a canvas on its page, `id="example-<id>"`) and a `check` (a test file), or are `none: true`. End with Keyboard and Errors; every trait must show up as cases.
2. Add a changeset: `pnpm changeset --patch @slash-universe/internal-app -m "Table: Rows keep their height when a cell wraps."` One line, starting with the entries it changes by their DSDS `name`, comma-separated for several (`Spacing, Sizes: …`), or `Internal app: …` for no single entry. Patch for a fix that changes no API or rule, minor for a new entry, variant or should rule, major for a removed or renamed API or a new must rule. Never edit `CHANGELOG.md` or a version by hand; `pnpm ds:version` writes them when the system releases. The changelog page and each entry's Changelog part show it under Unreleased.
3. `pnpm ds:build` to regenerate `src/theme.css` and the generated JSON, the changelog's included.
4. `pnpm ds:check` must pass. It also checks every changeset names real entries.
