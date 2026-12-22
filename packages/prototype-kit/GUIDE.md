# Building a prototype on a canvas

A canvas's draft is a small tree of files. You write them over MCP; each is converted the moment you write it, and the canvas plays them in a sandboxed frame on the Slash app system. Conversion errors come back in the tool result. Errors from the frame (a screen that throws, an import that doesn't resolve) show in `canvases_get` as `render_errors`: check it after you write, and fix them.

```
screens/action-center/List.tsx     one screen per file: a default export and its route   (screens_write)
blocks/RequestRow.tsx              a custom component, shown on a components page         (screens_write)
flows/approve-request.ts           a flow: steps, each a route at a scenario               (screens_write)
mocks/requests.ts                  seed data, scenarios and request handlers               (mocks_set)
```

Write a new file whole. To change one that's already in the draft, use `screens_edit` for any of these folders: a list of `old_text` and `new_text` pairs, each `old_text` exactly as it is in the file and there once. It's converted and checked like a write, and nothing is saved unless every edit applies. Send a whole file again only when most of it changes. `screens_read` gives a file's current text and hash; pass the hash as `base_hash` so an edit fails if the file changed since.

Then `pages_set`, `topics_set` and `sections_set` lay the canvas out: pages, a row per topic on each, each with a Prototype section and a Flow section per flow, a frame per step. On a components page each topic is a spec page instead, and `specs_set` writes the rest of it.

## Build only with components

Everything a screen shows is one of two things:

- **A system component, as it is.** Its props and variants set how it looks; `className` places it (margins, gaps, width, grid). Read it with `ds_get_entry` first.
- **A custom component of the prototype's own.** One component a file in `blocks/`, with a topic on the canvas's components page that names it as `block`. Build it there first, its playground and states, then import that same file in the screens. A change to it then shows on every screen, and the canvas shows how much is new.

When a custom component restyles or rebuilds a system one, like a Button with other colors or a Card put together from its parts differently, name that one as its `base`. Reviewers see what it's based on, and can choose to add a prop or variant to the original instead.

So a screen doesn't define components of its own, doesn't give a system component look classes (`bg-`, `border`, `rounded-`, `shadow-`, `text-` colors and sizes, `typography-`, padding) or a `style`, and doesn't draw surfaces on plain elements (a `div` with a border, rounded corners or a shadow is a component built by hand). Page headings with `typography-*` and plain layout elements are fine.

There's one copy of each component, and the screens use it: every block is imported by a screen, directly or through another block, and no component is defined in two files. A block nothing imports is a leftover or a second copy; remove it.

`canvases_get` lists what breaks this as `components.problems`, and so does the result of every write; `versions_publish` refuses the draft until they're fixed.

## Imports

Only these resolve; anything else is refused when you write the file.

```
react                          hooks and the rest (react/jsx-runtime is automatic)
@slash-universe/slash-app      the system's components and its own icons; read them, and its patterns, with ds_get_entry
@slash-universe/prototype-kit  flow, step, scenario, seed, http, HttpResponse, useQuery, api, Link…
@phosphor-icons/react          icons by name: import { Check, X } from "@phosphor-icons/react"
./ and ../                     the draft's own files, without or with their extension
```

No network, cookies, storage or `window.location`: the frame has none. Use the mock API for data and `Link` or `navigate` to move between screens. A link to a page no screen covers, like a sidebar item outside the work, keeps the person where they are and says the prototype doesn't cover it, so link the rest of the app freely.

## Screens

```tsx
// screens/action-center/List.tsx
import { Table, Badge } from "@slash-universe/slash-app";
import { Link, useQuery } from "@slash-universe/prototype-kit";

export const route = "/action-center"; // or routes = ["/action-center", "/action-center/:id"]

type Request = { id: string; title: string; amount: number; status: "pending" | "approved" };

export default function List() {
  const { data: requests = [] } = useQuery<Request[]>("/api/requests");
  return (
    <main className="flex flex-col gap-4 px-6 py-4">
      <h1 className="typography-h3-semibold text-neutral-prominent-default">Action center</h1>
      {/* …Table.Root with a row per request, <Link to={`/action-center/${r.id}`}> or navigate() */}
    </main>
  );
}
```

- The default export is the screen; it gets `params` (from `:id`) as a prop, or call `useParams()`.
- Shared layout, like the app's sidebar, is the system's App shell in each screen, or a custom component on the components page that each screen wraps itself in.
- The frame is a 1440 by 900 window by default; reviewers can switch it to 1280 or 1920 wide. Fill it: the app's shell, not a centered card.
- Follow the Slash app system's rules (ds_get_entry with id slash-app): only its tokens, `typography-*` for text, variants as props, `className` for layout.
- The frame loads images only from `data:` and `blob:` URLs. For a photo or a logo, use an Avatar's initials or an Entity icon, or a small inline SVG as a `data:image/svg+xml,…` URL; never a person's real photo.

## Mocks

```ts
// mocks/requests.ts
import { seed, scenario, http, HttpResponse } from "@slash-universe/prototype-kit";

export const base = seed({
  requests: [
    { id: "r1", title: "DoorDash team lunch", amount: 18420, status: "pending" },
    { id: "r2", title: "AWS invoice", amount: 412000, status: "pending" },
  ],
});

// Each scenario builds on the last, so the states of a flow stay consistent.
export const pending = scenario("requests.pending", base, () => {});
export const approved = pending.then((db) => {
  db.requests.update("r1", { status: "approved" });
});

export const handlers = [
  http.get("/api/requests", ({ db }) => HttpResponse.json(db.requests.list())),
  http.get("/api/requests/:id", ({ db, params }) => HttpResponse.json(db.requests.get(params.id))),
  http.post("/api/requests/:id/approve", ({ db, params }) => HttpResponse.json(db.requests.update(params.id, { status: "approved" }))),
];
```

- `db.<table>` is any table: `list(where?)`, `get(id)`, `find(where)`, `count()`, `insert(row)`, `update(id, patch)`, `upsert(row)`, `remove(id)`. Rows are frozen; change them with `update`.
- Handlers answer the screens' `fetch` calls, MSW-style: `({ request, params, db, viewAs, url })`. Return `HttpResponse.json(…)`, `HttpResponse.problem(422, "Why")`, or a plain value. `await delay(400)` shows a loading state.
- In screens, `useQuery(url)` GETs and refetches after every change; `await api.post(url, body)` changes things and throws an `ApiError` on a failure.
- `useDb()` reads the database directly, for quick reads that wouldn't be an API call.
- A list that can pass 50 rows, like transactions, goes in a virtualized Table: `<Table.Root virtualized>` in a parent with a fixed height, a width on every `Table.HeaderCell`, and rows from `<Table.Body items={rows}>`. Seed a few hundred rows to show it. Divide transactions by day with `<Table.GroupRow id={day}>Dec 18th, 2026</Table.GroupRow>` before each day's rows. Or group them, like by status, with `<Table.GroupHeader id="pending" count={6}>Pending</Table.GroupHeader>` before each group's rows: it folds its group, and the table leaves a folded group's rows out. Dividers or groups in one table, never both.
- The clock is fixed: `now()`, `today()` and `TODAY` are the same on every replay, and so are `id("txn")`, `Math.random()` and `crypto.randomUUID()`. Write dates in seed data relative to `TODAY`.

## Flows

```ts
// flows/approve-request.ts
import { flow, step } from "@slash-universe/prototype-kit";
import { pending, approved } from "../mocks/requests";

export default flow("Approve a request", [
  step("List", { route: "/action-center", scenario: pending, viewAs: "admin" }),
  step("Detail", { route: "/action-center/r1", scenario: pending }),
  step("Approved", { route: "/action-center", scenario: approved, reachedWhen: (db) => db.requests.get("r1")?.status === "approved" }),
]);
```

- Each step is a frame on the canvas, rendered at its route and scenario. A step without a scenario or `viewAs` takes the step before it's.
- The Prototype plays the flow from its first step. Its ▶ follows real clicks: a step is reached when its `reachedWhen` matches after a change, or, for the next step without one, when the person gets to its route.
- A step's `key` (its title in lowercase with dashes, unless you set `key`) names its frame. Keep keys the same across versions, so comments find their frame again.

## Laying out the canvas

A canvas has pages, and reviewers see one at a time. There are two kinds:

- **Screens**: full pages of the app. Each frame is a browser window, 1440 wide unless a reviewer changes it. Name the page for where it runs, like Web, Mobile web or Email.
- **Components**: proposed components, one topic each, shown as a spec page: a playground with settings, its parts, its states, its anatomy and its behavior. The pages are laid out as a tree, from the whole component on the left to its parts on the right. The Prototype section is the playground, and each Flow section is a group of states, shown one at a time. Each frame is the size its section sets, with the component centered in it. A component that is a whole page, like an app shell, sets `fill: true` on its frames, so it fills the window edge to edge.

```
pages_set     [{ key: "web", title: "Web", kind: "screens" },
               { key: "components", title: "Components", kind: "components" }]
topics_set    page "web": [{ key: "approvals", title: "Approvals" }]
sections_set  topic "approvals":
              [{ key: "prototype", kind: "prototype", title: "Prototype", flow: "flows/approve-request.ts" },
               { key: "approve", kind: "flow", title: "Approve a request", flow: "flows/approve-request.ts" }]
```

A Flow section gets a frame per step of its flow. Keys are stable: never rename one that people may have commented on. Topic keys are unique across the canvas. Name a topic in another page's `topics_set` to move it there, with its sections and comments. A canvas with no pages reads as one screens page, keyed `screens`.

Give each whole component its own components page, titled by its name, like Chat experience or AI chat shell. Its parts, like the chat's composer, stay in its tree on that page, not on pages of their own. To change pages, call `pages_set` again with the whole list:

- **Rename** a page's key: give the new key with `from` set to the old one. It keeps its topics.
- **Split** a page: add the new pages, then move topics onto them with `topics_set`.
- **Remove** a page: move or remove its topics first, then leave it out.

### Directions

When you try more than one way of solving the same thing, like the chat panel on the right or on the left, make them directions of one topic, not separate flows. Each direction is a row of its own, lettered A, B, C in order, with its own Prototype and flows, so reviewers compare them side by side. Separate flows in one row are different journeys through one design, like approving and rejecting a request.

```
sections_set  topic "chat-shell":
              directions: [{ key: "right", title: "Bottom right", note: "Strip and panel in the page's bottom right. Docking puts the panel on the right." },
                           { key: "left", title: "Bottom left", note: "The same strip, just right of the sidebar. Docking puts the panel on the left." }]
              sections:   [{ key: "prototype-right", kind: "prototype", title: "Prototype", flow: "flows/chat-right.ts", direction: "right" },
                           { key: "states-right", kind: "flow", title: "Chat shell", flow: "flows/chat-right.ts", direction: "right" },
                           { key: "prototype-left", kind: "prototype", title: "Prototype", flow: "flows/chat-left.ts", direction: "left" },
                           { key: "states-left", kind: "flow", title: "Chat shell", flow: "flows/chat-left.ts", direction: "left" }]
```

- Give each direction a note that says what's different about it in a sentence or two, not what the topic is.
- Every section names its direction, and each direction has one Prototype. Section keys are unique across the topic, so suffix them by direction.
- Keep the same step keys in each direction's flow where the moment is the same, like `closed` and `docked`, so the rows line up in reviewers' heads.
- Directions work on a components page too: the spec page shows a playground and states for each, like a card or an inline row.
- Once one is picked, drop the others with `sections_set`, leaving out `directions`.

## Proposing a component

When the work needs a component the system doesn't have, like a new composer, put it on a components page before the screens use it. Don't show its states as full pages. Build it the way you build a page: a working prototype first, then its states.

1. Write the component as a block, like `blocks/twin/Composer.tsx`, one component a file. The screens import this file; never a copy of it.
2. Write a screen per state, each rendering only the component at its real width, like `screens/composer/Empty.tsx` at `/composer/empty`. Put no app shell, page or background around it, like `bg-surface-neutral` on a full-size `main`: the frame centers it on the spec page's dots, which show through.
3. Write a screen for the playground, like `/composer`. It renders the component working, with the settings people pick: `<Composer {...useControls<ComposerProps>()} />`. Typing, menus and sending run against the mock API. The component fills its slot; see The slot below.
4. Write a flow for the playground (`flows/composer-playground.ts`, one step at `/composer`) and a flow for the states (`flows/composer-states.ts`, a step per state, each with a `note`).
5. Lay it out on the components page, then write its spec with `specs_set` (see Writing a component's spec below):

```
topics_set    page "components": [{ key: "composer", title: "Composer", note: "Rings in place of borders; notches for reply and menus.", block: "blocks/twin/Composer.tsx" }]
sections_set  topic "composer":
              [{ key: "playground", kind: "prototype", title: "Playground", flow: "flows/composer-playground.ts", frame: { width: 480, height: 280 } },
               { key: "states", kind: "flow", title: "States", flow: "flows/composer-states.ts", frame: { width: 480, height: 200 } }]
```

- Size each frame to the component's real width, plus about 40px on each side, and high enough for its tallest state, open menus included. A 400px composer fits 480 by 280.
- **The slot.** A playground's component sits in a slot, and full screen has handles that drag the slot to any width. You don't build that. The component has to fill the slot: `w-full` on it and on anything around it, never a width in px, in the block or the playground's screen. A `fixed inset-0` screen fills the slot too, and `h-full` in it is the slot's height. A small component, like an avatar or a button, keeps its own size.
- The slot starts at the frame's width less 40px on each side. To offer widths in the settings, add a control named `width` with px values: `{ prop: "width", label: "Width", type: "enum", options: ["320", "400", "560"], default: "400" }`. It sets the slot, so the screen never reads it. When something changes at a width, like a label folding to its icon, measure the component, not the window.
- Check it full screen before you finish: drag the slot to 320 and to 960. The component follows both edges, and nothing is cut off.
- Show every state. The page lists them one under another, each as tall as its section's frame, with the title and note in a narrow column beside it. Keep a note to a line or two, and don't make the frame taller than the section's tallest state needs: put states with open menus in a section of their own. Group them when there are more than about eight, like Typing, Replying and Errors, each a Flow section with its own title.
- Frames up to 680 wide show at their real size in the playground, and up to 780 in the states; a wider one is scaled down.
- Each state is one frame. Title it by the state, like Focus, Mention open or Disabled, not by the step that got there.
- For a few ways of building the component, make them directions of its topic (see Directions above), each with its own playground and states.
- One based on a system component names it: `{ key: "send", title: "Send button", block: "blocks/twin/SendButton.tsx", base: "Button" }`.

### Writing a component's spec

`specs_set` writes what a component's page says besides its playground and states. Every component has all four parts; `versions_publish` refuses the draft without them.

```
specs_set  topic "composer":
  controls: [{ prop: "tone", label: "Tone", type: "enum", options: ["white", "gray"], group: "Look" },
             { prop: "showAttach", label: "Attach button", type: "boolean", default: true, group: "Parts" },
             { prop: "attachLabel", label: "Attach label", type: "text", default: "Attach", group: "Parts", under: "showAttach" }]
  parts:    [{ name: "Field", note: "Grows with the text, up to eight lines." },
             { name: "Send button", note: "Off until there's something to send.", component: "Icon button" }]
  anatomy:  { items: [{ name: "Field", part: "field", measures: "40 high, padding 12", token: "p-3" },
                      { name: "Send button", part: "send-button", measures: "28 by 28, radius 8", token: "rounded-md" }] }
  behavior: [{ keys: ["Enter"], does: "Sends the message." },
             { when: "Paste an image", does: "Adds it above the field." }]
```

- **Controls** are the block's own props, so the block takes a prop for each. Cover its structure, not only its looks: which optional parts it has, how many, and its words. `useControls()` gives the playground's screen the values; a change arrives in place, so typed text stays.
- **Everything people can choose is a control.** The playground's screen draws the component and nothing else: no tabs, switches or buttons of its own to change what shows, like a You and Support toggle over a message. Make that a control, like From.
- **A component made of parts lets people build it.** Give each part that can come and go a switch, and the part's own states under it: Decision card on, then its State. A chat's playground can add a chain of thought, a decision, a checkpoint, a reply and files, in any mix. Changing only its look isn't enough.
- **Hide what doesn't apply.** A setting that only matters for one choice goes under it: `{ prop: "avatar", under: "from", is: ["Twin"], … }`. Every setting on screen should change something.
- **Never switch between variants in a playground.** Raised and muted are variants A and B, each with its own tree, so A's playground only ever shows raised.
- **Parts** are what it renders, top to bottom. Name the system component a part is with `component`, and the page links to it; the block has to use that component. Leave it out for a new part, and it shows as New. Give `topic` when the part has its own page.
- **Anatomy** measures the running component. Mark each part in the block with `data-part`, like `data-part="send-button"`, and give the item the same `part`: its number points there. Write what the code uses, not a guess. An item without `part`, like a gap, is listed only. When its parts are never all there at once, name a few `states`, as `<section>/<step>`.
- **Behavior** is what people do and what happens then: keys, pointer, focus, overflow and errors. One line each.
- **A state's note** goes on its step: `step("Disabled", { route: "/composer/disabled", note: "While Twin is answering." })`.

### Structuring a component

A component made of parts is a tree: a topic for the whole, then a topic for each part with `parent` naming the whole, each with its own block and spec page. The tree is the code, not an outline of it:

- **Show real parts only.** A part is a topic when it's a component its parent renders, like the chat's Message or Composer. Don't add topics for groupings that aren't components, like Conversation or Answers: if there's no component to import, there's no topic.
- **Put a part under what renders it.** A chain of thought and a decision card that the chat renders between messages are parts of the chat, not of Message, even when they read like part of an answer.
- **Use the system's component before making one.** When the system has the part, like Avatar, Button or Badge, use it as it is: it isn't a block and gets no topic. Make a block only for what the system lacks, or for something of the work's own that has to change on its own, like Twin's avatar, and name the system component it stands in for as `base`.
- **Match what it's based on.** A block based on a system component keeps that component's sizes, radii and tokens, and changes only what it's for. Twin's avatar takes the Avatar's sizes and corners, so the two line up side by side.
- **Name parts by what they are, in the words other systems use.** Check Geist, Primer, shadcn and ai-elements first: Checkpoint, not Join line. Name the role, not this one use of it, so the part can be reused.
- **Order the tree as it reads.** The whole first, then its parts in the order they appear in it, top to bottom.

When the whole component comes in looks or layouts you're choosing between, like a raised and a muted chat, make each a variant: a root topic with `variant` and its own complete tree, lettered A, B like the directions on a screens page. Repeat the parts the variants share in each tree, so each stands alone. Never list them as states called Tones: a variant can be built from different parts, and a state can't show that. Each tree shows only its own look: where a part changes with the variant, like a card whose tiles follow the composer, give that part flows that render it in this variant's look, and never one list that shows both. A variant whose tree plays only the first variant's flows shows nothing of its own, and is a problem.
