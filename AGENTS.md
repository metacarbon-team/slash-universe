# Slash Universe

A read-only review app. Designers build running prototypes with Claude over MCP; the team reviews each piece of work on its own canvas. The PRD is the source of truth for what to build.

## Repo

```
slash-universe/
├─ apps/
│  └─ universe/              Next.js 16 app (Vercel Root Directory)
├─ systems/
│  └─ internal-app/          the system the app's own screens use
│     ├─ manifest/           DSDS entries (*.dsds.yaml) + DTCG tokens (tokens/*.tokens.json)
│     ├─ src/                React components, styles.css, generated files
│     └─ CHANGELOG.md        one version line, tags like internal-app@0.1.0
│  └─ slash-app/             Slash's product look, what prototypes on App design canvases use
├─ packages/
│  └─ prototype-kit/         what prototypes run on: flows, scenarios, mock API, router;
│                            GUIDE.md is how Claude builds one (served over MCP)
├─ .changeset/               pending changes to the systems, one file each
├─ schemas/                  DSDS 0.23.1 schema
├─ scripts/                  ds:build, ds:check, ds:version, ds:tag and ds:publish
└─ .agents/skills/           skills for building with each system
```

pnpm workspaces. Run everything from the root: `pnpm dev`, `pnpm build`, `pnpm ds:build`, `pnpm ds:check`, `pnpm changeset`.

## Design systems

- Each system is its own package with one version line. Entries follow DSDS 0.23.1; tokens follow DTCG 2025.10.
- Change tokens in `manifest/tokens/*.tokens.json`, then run `pnpm ds:build`. Never edit `src/theme.css` or `src/*.generated.json` by hand.
- Every component a screen uses must exist as a DSDS entry in its system. `pnpm ds:check` must pass before a commit.
- Props have one source, the component's TypeScript: `pnpm ds:publish` reads them, and Claude gets them from `ds_get_entry`. An entry's enum traits say what each value is for. `pnpm ds:check` compares a trait's values with the prop of the same name, when that prop takes a fixed list of values, and fails when they differ; it doesn't check other traits. If they differ on purpose, say so in the entry's `$extensions`, under `slash.props`.
- The app's own screens use the Internal app system only. Don't mix systems in one screen, and never copy code from the old prototyping repo.
- Internal app spacing uses Tailwind's standard 4px step; colors, type, radii and shadows are the system's own. See `.agents/skills/internal-app`.

### Versions

- Every change to a system adds a changeset, in the same commit: `pnpm changeset --minor @slash-universe/internal-app -m "Table: Rows take a fill on hover."` One line, starting with the entries it changes by name (`Spacing, Sizes: …` for several), or the system's name for no single entry (`Internal app: …`). `pnpm ds:check` fails on a name that isn't an entry. Then `pnpm ds:build`: the changelog page reads pending changesets from `src/changelog.generated.json`.
- Pick the bump by what the change does. Patch: a fix that changes no API or rule. Minor: a new entry, variant or should rule. Major: a removed or renamed API, or a new must rule.
- Never edit `CHANGELOG.md`, a package version or the system entry's `metadata.version` by hand. To release, run `pnpm ds:version` in the pull request that releases: it versions the changesets, dates each release in `CHANGELOG.md` and syncs the versions. After it merges, run `pnpm ds:tag` on main and push the tags.
- A released version is frozen as a folder: `runtime.js` (`src/runtime.ts` and its dependencies, with React left to the page's import map), `styles.css` with its `fonts/`, `manifest.json` and `CHANGELOG.md`. `pnpm ds:publish` builds it, and the app's build runs it first. The Vercel production build uploads it to private Blob at `systems/<system>/<version>/`, once, never overwritten. The prototype kit (`kits/prototype/`), React (`vendor/react/`) and Phosphor's icons (`vendor/phosphor/`) publish the same way, the vendored ones at their npm version.
- Preview builds publish every system, the kit, React and the icons as content-hashed dev versions, like `0.1.0-dev.3f9c2a1b`, released or not, to the preview Blob store; the same content keeps its version, so it uploads once. Anywhere else they go to `.published/` in the repo, as the same dev versions, to look at. `ds:publish` then writes `apps/universe/lib/prototypes/runtimes.generated.json`, what the app's frames load.
- Drafts' files go to private Blob on Vercel. Off Vercel they go to `.published/canvases/`, so a local run builds and plays prototypes too. Each side has only its own files: a draft written locally won't play on a deployment, and the other way round.
- A preview's database is a copy of production's, so it holds canvases made on production, whose files are in production's store. Production's store is connected to Preview under the `PRODUCTION_BLOB` prefix, and previews sign links from it for files their own store doesn't have. They only ever read from it.

## Pull requests

- The ci workflow runs `pnpm ds:check`, `pnpm check:auth`, `pnpm lint` and `pnpm typecheck` on every pull request.
- cubic reviews every pull request. The Claude session that opened a pull request fixes or answers cubic's comments and resolves the threads.
- Merging stays manual: ask before merging.

## Security

- Secrets live only in Vercel environment variables, as the Secret type. `NEXT_PUBLIC_` goes only on the Clerk publishable key.
- Development keys are the one exception: Config variables in Vercel's Development environment, because a Secret can't be read back to a local run. They're `pk_test_`/`sk_test_` Clerk keys and a Neon branch for local work, never a Preview or Production key.
- No `.env` files in the repo. Don't read `.env*` files or run commands that print keys (like `vercel env pull` or `vercel env run`); project settings deny them.
- Local runs use development keys only. `pnpm dev:keys` runs the app with them: `vercel env run` hands them to `scripts/with-dev-keys.mjs` without writing a file, and the script checks they're development keys and drops Vercel's own variables, so the app runs as a local run. `pnpm db:migrate:keys` migrates the local branch. Both need the Vercel CLI, logged in; they name the project by its IDs, so no folder is linked. Don't run `vercel link`: it writes a `.env.local` with a live OIDC token. Plain `pnpm dev` runs without keys.
- Check the role on the server inside every route and server action, not only in middleware.
- Mock data only; never real customer data.

## Writing

Plain words, sentence case, no uppercase or title-case labels. Grayscale UI.
