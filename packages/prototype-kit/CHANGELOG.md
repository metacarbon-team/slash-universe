# prototype-kit changelog

One version line for the kit. Each canvas version pins the kit version it was published on, like its system's. Each change adds a changeset, and `pnpm ds:version` writes them here as a release with its date.

## 0.1.0 (unreleased)

### Minor Changes

- Prototype kit: flows of steps, each on a route at a scenario; scenarios that build on each other from a seed; a mock database of tables; MSW-style request handlers that answer `fetch` inside the page; an in-memory router with links; a fixed clock and seeded ids, so every replay renders the same.
