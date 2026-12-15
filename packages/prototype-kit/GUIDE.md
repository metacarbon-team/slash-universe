# Building a prototype on a canvas

A canvas's draft is a small tree of files. You write them over MCP; each is converted the moment you write it, and the canvas plays them in a sandboxed frame on the Slash app system. Conversion errors come back in the tool result. Errors from the frame (a screen that throws, an import that doesn't resolve) show in `canvases_get` as `render_errors`: check it after you write, and fix them.

```
screens/action-center/List.tsx     one screen per file: a default export and its route   (screens_write)
blocks/RequestRow.tsx              a one-off piece, only when nothing in the system fits  (screens_write)
flows/approve-request.ts           a flow: steps, each a route at a scenario               (screens_write)
mocks/requests.ts                  seed data, scenarios and request handlers               (mocks_set)
```

Then `topics_set` and `sections_set` lay the canvas out: a row per topic, each with a Prototype section and a Flow section per flow, a frame per step.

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
- Shared layout, like the app's sidebar, goes in a block that each screen wraps itself in.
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

```
topics_set    [{ key: "approvals", title: "Approvals" }]
sections_set  topic "approvals":
              [{ key: "prototype", kind: "prototype", title: "Prototype", flow: "flows/approve-request.ts" },
               { key: "approve", kind: "flow", title: "Approve a request", flow: "flows/approve-request.ts" }]
```

A Flow section gets a frame per step of its flow. Keys are stable: never rename one that people may have commented on.
