---
name: slash-app
description: Build prototypes on App design canvases with the Slash app design system, Slash's product look. Use when writing or changing a prototype screen, or any token or entry in systems/slash-app.
---

# Building with the Slash app system

The system lives in `systems/slash-app`. Its entries are in `manifest/` (DSDS 0.23.1) and its tokens in `manifest/tokens/` (DTCG). Read the entry for anything you use; its `for: agent` guidelines are written for you, and its origin note says how it differs from Slash's own code.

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
text         text-{family}-{emphasis}-{state}      text-neutral-normal-default (body)  -prominent- (titles)
             -subtle- (meta, placeholders)  bold+ text is for a bold fill   text-link-{default|hover|visited}
border       border-{family}-{emphasis}-{state}    border-neutral-normal-default (inputs, tables, rules)
             divide-* takes the same names; widths are border and border-2
icon         fill-icon-{family}-{emphasis}-{state} on the svg itself, only when it shouldn't follow the text
focus        outline-focus   focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus
type         typography-{group}-{variant}, family and weight included
             h1 h2 h3 (medium semibold)  title body caption tiny (regular medium semibold bold)
             uppercase-{medium|small}  button-{large|medium|small}  link-default
             number-{medium|small|extra-small}  counter-default   (IBM Plex Mono)
             default app text: typography-body-regular; labels typography-caption-regular
space        Tailwind's 4px step inside components: px-2 gap-1 h-8
             named, for layout: p-general-{none 4xs 3xs 2xs xs sm md lg xl 2xl 3xl 4xl 5xl 6xl 7xl max}
             gap-list-item-{tightest tight default loose loosest}  px-panel (12)  px-page (24)  p-content-normal
size         size-icons-{xxs xs sm md m lg xl 2xl 3xl}   w-sidebar-width  w-sidebar-collapsed-width
             controls h-6 (sm) h-8 (md) h-10 (lg)
radius       rounded-2xs 2  xs 4  sm 6  md 8  lg 10  xl 12  2xl 16  3xl 24  full   (Slash's rounded-border-radius-*)
shadow       shadow-sm md lg xl 2xl  shadow-inner-sm  shadow-cta-{neutral|destructive}-{default|pressed|active}
motion       transition-colors duration-100 ease-out hover:transition-none; panels duration-200 ease-in-out
```

## Components and patterns

Import from the runtime. Each has an entry in `manifest/components/` or `manifest/patterns/`; read its `for: agent` guidelines before using it. Icons are Phosphor components, passed by component: `icon={Check}`.

```
action      Button (solid-cta · solid-neutral · solid-filter · solid-accent · solid-destructive ·
            solid-destructive-subtle · ghost-neutral · ghost-accent · ghost-destructive · link-neutral ·
            link-accent · link-destructive; sm md lg xl; <Button.Icon icon={Check} />; isSelected for a
            filter that's on; loading, or return a promise from onClick)
            IconButton (any Button variant, ghost-neutral by default; sm md lg squares; label required,
            shows as a tooltip; tooltip={false} to drop it)
display     Tag (type filled · outlined · counter; color neutral accent info success warning danger muted
            counter; size xs small md counter; radius; leftSlot rightSlot removable)
            Table.Root / Header / HeaderCell / Body / Row / Cell / Empty (rowHeight default 56 · compact 40;
            Row onClick + selected; Cell align="end" numeric for amounts)
form        Input.Root / Label / Field / Left / Right / Caption / ErrorMessage / SuccessMessage
            (Root holds validationState default · error · success and size regular 40 · sm 32 · xs 24)
            Select.Root (items, value) / Trigger / Value / Icon / Content / Item / Group / GroupLabel /
            Separator; put it in an Input.Root for its label
            Checkbox.Root (disabled) / Control (checked or defaultChecked, onCheckedChange, indeterminate) /
            Label / Description; a Control alone needs an aria-label, like a table row's
navigation  Tabs.Root (size md · sm · content; tone; value) / List / Tab / Panel; counts as counter Tags
overlay     Panel.Root (placement right · left · center; open) / Trigger / Container / XClose / Content /
            Header / Title / Description / Body / Footer / Close
patterns    SidebarShell.Root (collapsed) / Sidebar / Header / Section (divider none · compact · labeled,
            label) / Item (icon, href or render, active, count) / Footer / Main
            PageHeader.Root (bordered) / Title (icon) / Actions / Toolbar (right)
helpers     cn() and tv() for a prototype's own pieces
```

A list with a detail panel and an approve action, in parts:

```tsx
<SidebarShell.Root>
  <SidebarShell.Sidebar>…<SidebarShell.Item icon={Lightning} href="#" active count={3}>Action center</SidebarShell.Item>…</SidebarShell.Sidebar>
  <SidebarShell.Main>
    <PageHeader.Root bordered={false}><PageHeader.Title icon={Lightning}>Action center</PageHeader.Title></PageHeader.Root>
    <Tabs.Root value={tab} onValueChange={setTab} className="px-page border-b border-neutral-normal-default">…</Tabs.Root>
    <Table.Root aria-label="Requests">…<Table.Row onClick={() => setOpenId(r.id)} selected={r.id === openId}>…</Table.Row>…</Table.Root>
    <Panel.Root open={Boolean(openId)} onOpenChange={(o) => !o && setOpenId(null)}>
      <Panel.Container><Panel.XClose /><Panel.Content>
        <Panel.Header><Panel.Title>{request.title}</Panel.Title></Panel.Header>
        <Panel.Body>…</Panel.Body>
        <Panel.Footer>
          <Panel.Close><Button variant="solid-destructive-subtle">Reject</Button></Panel.Close>
          <Button variant="solid-cta" onClick={approve}><Button.Icon icon={Check} />Approve</Button>
        </Panel.Footer>
      </Panel.Content></Panel.Container>
    </Panel.Root>
  </SidebarShell.Main>
</SidebarShell.Root>
```

## Rules

- Never set a font size, line height, tracking, weight or family on its own: `text-sm`, `font-medium` and `leading-*` don't exist. Pick a `typography-*` style.
- Never write a hex, an oklch() value, a palette variable (`--palette-*`) or Slash's raw palette classes (`bg-light-product-gold-100`). Use a semantic token; if none fits, ask before adding one.
- A family means something: neutral for most UI, accent (gold) for the brand and what's picked, info, success, warning and danger for states.
- Pass variants as props. `className` is for layout (`ml-auto`, `w-60`, `px-page`), never colors, heights or text styles on a component.
- For a dark page or area, put `data-theme="dark"` on it; the same classes flip. `dark:` follows it, not the OS.
- Use the 4px step inside components and the named spacing between things.
- Icons: Phosphor, regular weight (fill for a current or selected state), `size-icons-md` beside body text.
- Sentence case everywhere.

## Changing the system

Adding something new? Pick the guide for what it is, and follow it step by step:

- A component, with behavior of its own, like Checkbox or Menu: New component, `manifest/patterns/new-component.dsds.yaml` (Patterns › New component in the design system space). It covers reading Slash's v2 code in slash-metacarbon, mapping its classes, compound parts with `tv()` and `cn()`, the entry with its spec tree and origin note, the runtime export, examples, the changeset and the checks.
- A pattern, a layout made of components, like Page header or Sidebar shell: New pattern, `manifest/patterns/new-pattern.dsds.yaml`. It covers when a pattern gets code, its parts, its entry with `uses` and a source ref, examples and the changeset.

For any change:

1. Edit the DTCG file or the DSDS entry. A component's spec tree is a `slash.spec-tree` section: branches are `label` + `items`, cases may link an `example` and a `check`, or be `none: true`. End with Keyboard and Errors; every trait value shows up as a case. Keep each entry's origin note current: what it came from in Slash's code, and how it differs.
2. Write a new component with `tv()` and `cn()` from `src/lib/tv.ts`, as compound parts (`Thing.Root`, `Thing.Part`) with context where parts share variants, like Slash's v2 components. Export it from `src/runtime.ts`.
3. Add a changeset: `pnpm changeset --minor @slash-universe/slash-app -m "Tag: A dot slot for status."` One line, starting with the entries it changes by name, or `Slash app: …` for the system. Never edit `CHANGELOG.md` or a version by hand.
4. `pnpm ds:build`, then `pnpm ds:check` must pass. `pnpm ds:publish` builds the version folder prototypes load, in `.published/systems/slash-app/<version>/`.
