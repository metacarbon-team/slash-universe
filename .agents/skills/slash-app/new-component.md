# Adding a component to the Slash app system

How to take a v2 component from Slash's code and make it a Slash app entry. Slash app differs from Internal app in four ways: parts are namespaced (`Checkbox.Root`, not `CheckboxRoot`), class names are Slash's own (`bg-neutral-subtle-default`, `typography-body-regular`), every entry says what it came from and how it differs, and every entry has a spec tree. Checkbox is the worked example: `manifest/components/checkbox.dsds.yaml` and `src/components/checkbox.tsx`.

Paths below are from the repo root unless they start with `systems/slash-app/`, where they're from the system's folder.

## 1. Pick the component

Slash's v2 components live in the slash-metacarbon repo, in `src/vendor/web-components/components/atoms` and `molecules`. Pick one that Slash app doesn't have yet. Compare the folder list with `systems/slash-app/src/components/`.

Read from `main`, since the working tree may be on another branch:

```bash
cd ../slash-metacarbon
git ls-tree -r --name-only main src/vendor/web-components/components | sed 's|.*/components/||' | cut -d/ -f1-2 | sort -u
```

A molecule that's mostly layout, like a sidebar or a page header, is a pattern: it goes in `manifest/patterns/` and `src/patterns/` instead. Everything below applies the same way.

## 2. Read Slash's code

Read these four, in order, and write down what you find. Don't copy any of it: AGENTS.md forbids copying code from the old prototyping repo. Use it for structure and API only.

| Read | For |
| --- | --- |
| `src/vendor/web-components/components/<tier>/<name>-v2/*.tsx` | Parts and props, the Base UI primitive underneath, the `slashTv` slots, variants and states |
| `docs/stories/<Name>V2.stories.tsx` (or `<Name>.stories.tsx`) | What Slash shows: the cases worth an example, and real labels |
| `src/vendor/design-system-v2/design-system-docs-v2.md` | What each class means, and which to use when |
| `src/vendor/design-system-v2/tailwind.build.css` | Whether a class Slash uses exists as a token, if you're unsure |

```bash
git show main:src/vendor/web-components/components/atoms/selector-v2/checkbox-v2.tsx
```

Write down:

- **Primitive.** The Base UI part it wraps (`@base-ui-components/react/checkbox` there; `@base-ui/react/checkbox` here, already a dependency). Read its types in `systems/slash-app/node_modules/@base-ui/react/<name>/` for the props and data attributes this version has.
- **Parts.** What Slash renders, and which pieces people would want to place themselves.
- **Variants and states.** Each `slashTv` variant and each `data-*` or `hover:` state.
- **Workarounds.** Props that only exist to patch something, like Checkbox's `groupHover`. These usually turn into a part or a default here, and go in the drift note.

## 3. Map the classes

Slash's class names mostly work unchanged. A few are renamed here. Check each one against the token list in SKILL.md.

| Slash's code | Slash app |
| --- | --- |
| `rounded-border-radius-{xs,sm,md…}` | `rounded-{xs,sm,md…}` |
| `shadow-drop-shadow-{sm,md…}` | `shadow-{sm,md…}` |
| `outline-accent-bold-default` on focus | `focusRing` from `src/lib/styles.ts` (`outline-focus`) |
| `text-xs`, `font-medium`, `leading-*` | a `typography-*` style |
| Raw palette classes (`bg-light-product-gold-100`) | the semantic token for what it means |
| Custom icons (`@slashfi/design-system-v2/icons/custom`) | the nearest Phosphor icon |
| `bg-{family}-{emphasis}-{state}`, `text-…`, `border-…` | unchanged |
| `size-icons-*`, `p-general-*`, `gap-list-item-*` | unchanged |

If a class has no token here, don't write a hex value or a palette variable. Ask before adding a token.

Shared class lists are in `src/lib/styles.ts`: `focusRing`, `floating` (popups), `popupMotion`, `hoverMotion`. Use them so related parts look the same everywhere.

## 4. Write the component

One file: `systems/slash-app/src/components/<name>.tsx`. Start with `"use client";`, then a comment. The comment says what the component is, which Slash component it came from, and gives a short usage example. Copy the header style of `tag.tsx` or `input.tsx`.

**Styles.** Define one `tv()` from `../lib/tv`, with `slots` (one for each part), `variants`, `compoundVariants` and `defaultVariants`. Export it as `<name>Styles`. Add `className` to a slot with `s.slot({ className })`. Join loose classes with `cn()`, never with string concatenation: both merge classes with this system's rules.

**Parts.** Write it as compound parts on one object: `export const Checkbox = { Root, Control, Label, Description }`. Name parts the way Slash's v2 code does where it has them (`Root`, `Trigger`, `Content`, `Item`), and keep Slash's prop names (`isSelected`, `validationState`, `leftSlot`). A component with one element and no parts is a plain function, like `Tag`.

**Context.** When parts share something (a size, a state, an id), `Root` provides it through a context, and parts read it. A prop on a part wins over the context. Input does this, and so do Checkbox, Tabs and Panel.

**Primitive.** Wrap the Base UI part, pass its props through, and style its `data-*` attributes (`data-checked`, `data-disabled`, `data-highlighted`). Don't use `:disabled` on a part that Base UI renders as a `<span>`. Keep Base UI's keyboard handling and focus behavior as they are.

**Props.** Each part takes `className`, `children` and its element's own props. Variants are props. `className` is for layout only.

**Icons.** Use Phosphor icons from `@phosphor-icons/react`, passed or rendered by component. Mark decorative icons `aria-hidden`.

**Accessibility.** Every control needs a name. Either a label part ties to it through ids from the context, or it takes `aria-label`. Wrapping a control in a `<label>` makes clicks work, but it doesn't name a Base UI part that renders a `<span role="checkbox">` (or a switch or a radio): the label only names the part's hidden input. Give the label part an id from `Root` and set `aria-labelledby` on the control, like Checkbox does. Then check the name in the browser's accessibility tree.

Then export it from `systems/slash-app/src/runtime.ts`, in the Components block, in alphabetical order: the object, its styles and its prop types. ds:check fails on a component in `src/` that isn't exported there.

## 5. Write the entry

Create `systems/slash-app/manifest/components/<name>.dsds.yaml`. Copy `tag.dsds.yaml` for a single component or `input.dsds.yaml` for parts. Then add a ref for it in `manifest/slash-app.dsds.yaml`, with the other components:

```yaml
  - href: ./components/<name>.dsds.yaml
    rel: file
    role: component
```

The entry has these parts:

- **`description`.** One or two sentences: what it is, and when to use it.
- **`metadata`.** `status: experimental`, `since:` the next version, `group:` (action, display, form, navigation or overlay), and `tags: [component]`.
- **`metadata.origin`.** Set `method: reconstructed` and `author: generated`. The note says where it came from, then what's different, in one paragraph: "From Slash's CheckboxV2 (web-components/atoms/selector-v2), written fresh. Drift: …". The drift is every change a reader of Slash's code would notice: renamed or dropped props, parts that are new or merged, workarounds that went away, and icons swapped for Phosphor ones. Say what isn't here yet, too.
- **`sourceFiles`** and **`imports`.** Point to the file and to `@slash-universe/slash-app`.
- **`traits`.** One for each variant (`enum`, with a description for every value) and for each option or state (`boolean`, `traitType: variant` or `state`).
- **The `slash.spec-tree` section.** This is the cases a reviewer checks. Branches have a `label` and `items`. Cases have a `label` and can take:
  - `example:` the id of a canvas on the entry's page, without the `example-` prefix
  - `check:` a test file that exists
  - `none: true` for a case that doesn't apply
  - Every enum value appears as a case, named by its id. Every boolean trait appears as a case, named by its name.
  - The last two branches are always **Keyboard** and **Errors**. Write `{ label: None, none: true }` when nothing applies.
- **`definitions` with `context: anatomy`.** One term for each part, in order, with what it looks like in tokens.
- **`guidelines` for `all`.** Write when to use it, as must, should and may rules. Give the key rule an `id`.
- **`guidelines` for `agent`.** Write how to write it in React: the JSX to reach for, which prop sets which variant, and what never to do with `className`. Refine the key rule (`refines: - to: <id>#<rule-id>`).
- **`uses`.** List the main tokens it uses. ds:check fails on a pointer that doesn't land.

Keep the wording plain and in sentence case. Rules start with a verb.

## 6. Add the examples

Every entry gets examples, and most components get a playground too. Both live in `apps/universe/app/design-systems/slash-app/_review/examples.tsx`. They render in a frame that loads the published runtime, so write them as data with `h()` from `../../_review/frame/tree`, not as JSX:

- `h("Checkbox.Root", { defaultChecked: true }, …)`. The name is a runtime export, dotted for parts.
- `icon("Check")` for an icon passed as a prop, and `h("Icon.Check")` for an icon element.
- `wait(ms)` or `noop()` for a handler.

The steps:

1. Add a `const <NAME>: Canvas[]`, one canvas per spec-tree branch that can be shown, like variants, sizes, states or in context. Each canvas `id` is what the spec tree's `example:` links to. Use Slash-like mock content: requests, cards, vendors and amounts. Never use real customer data.
2. Add it to `EXAMPLES`, keyed by the entry's id.
3. For a playground, add `<NAME>_CONTROLS` and a `<Name>Playground` that builds one tree from the controls. Leave a prop out when it's at its default, so the code footer stays short. Then add it to `PLAYGROUNDS`.
4. In `_review/entry-page.tsx`, add the id to `PLAYGROUNDS` (playground and examples) or only to `EXAMPLES`.

## 7. Add it to the skill

In SKILL.md's components list, add a line under the right group: its parts, its main props and their values, and the one thing people get wrong.

## 8. Changeset, build and checks

From the repo root:

```bash
pnpm changeset --minor @slash-universe/slash-app -m "Checkbox: A box to turn something on or off, with a label, a description and a mixed state."
```

```bash
pnpm ds:build
```

```bash
pnpm ds:check && pnpm typecheck && pnpm lint
```

A new entry is a minor change. The line starts with the entry's name. Never edit `CHANGELOG.md` or a version by hand. `ds:build` regenerates `src/*.generated.json`, including the changelog page's pending lines. Commit the generated files with the rest.

## 9. Look at it

Run the app (`pnpm dev:keys`, or plain `pnpm dev` if you don't need sign-in) and open `/design-systems/slash-app/components/<id>`. Check that:

- the playground and every example render, and nothing in the console errors
- every case in the spec tree that links an example points to a canvas on the page
- hover, focus by Tab, and disabled look right, in light and in dark
- the origin note shows under "From Slash's code"

Then commit the component, the entry, the system ref, the runtime export, the examples, the skill line, the changeset and the generated files together.
