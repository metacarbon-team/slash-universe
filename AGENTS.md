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
├─ schemas/                  DSDS 0.23.1 schema
├─ scripts/                  ds:build and ds:check
└─ .agents/skills/           skills for building with each system
```

pnpm workspaces. Run everything from the root: `pnpm dev`, `pnpm build`, `pnpm ds:build`, `pnpm ds:check`.

## Design systems

- Each system is its own package with one version line. Entries follow DSDS 0.23.1; tokens follow DTCG 2025.10.
- Change tokens in `manifest/tokens/*.tokens.json`, then run `pnpm ds:build`. Never edit `src/theme.css` or `src/*.generated.json` by hand.
- Every component a screen uses must exist as a DSDS entry in its system. `pnpm ds:check` must pass before a commit.
- The app's own screens use the Internal app system only. Don't mix systems in one screen, and never copy code from the old prototyping repo.
- Internal app spacing uses Tailwind's standard 4px step; colors, type, radii and shadows are the system's own. See `.agents/skills/internal-app`.

## Security

- Secrets live only in Vercel environment variables, as the Secret type. `NEXT_PUBLIC_` goes only on the Clerk publishable key.
- No `.env` files in the repo. Don't read `.env*` files or run commands that print keys (like `vercel env pull`); project settings deny them.
- Local runs use development keys only.
- Check the role on the server inside every route and server action, not only in middleware.
- Mock data only; never real customer data.

## Writing

Plain words, sentence case, no uppercase or title-case labels. Grayscale UI.
