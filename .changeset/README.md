# Changesets

Pending changes to the design systems in `systems/`, one file per change, written by [Changesets](https://changesets.dev). The app (`@slash-universe/universe`) has no version and is ignored.

Add one with every change to a system, in the same commit:

```sh
pnpm changeset --minor @slash-universe/internal-app -m "Table: Rows take a fill on hover."
```

The line starts with the entries it changes, by their DSDS `name`: `Table: …`, `Spacing, Sizes: …` for several, or the system's own name, `Internal app: …`, for no single entry. `pnpm ds:check` fails on a name that isn't an entry. The design system space files each line under the entries it names.

- Patch: a fix that changes no API or rule.
- Minor: a new entry, variant or should rule.
- Major: a removed or renamed API, or a new must rule.

To release, run `pnpm ds:version` in the pull request that releases. It runs `changeset version`, dates each new release in the system's `CHANGELOG.md`, like `## 0.2.0 (2026-11-24)`, and syncs the system entry's `metadata.version`. After it merges, the production deploy freezes the release into private Blob (`pnpm ds:publish`), and you run `pnpm ds:tag` on main, which tags `internal-app@0.2.0`, and push the tags.
