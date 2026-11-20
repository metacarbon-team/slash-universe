---
name: internal-app
description: Build Slash Universe's own screens with the Internal app design system. Use when adding or changing any page, layout or component in apps/universe, or any token or entry in systems/internal-app.
---

# Building with the Internal app system

The system lives in `systems/internal-app`. Its entries are in `manifest/` (DSDS 0.23.1) and its tokens in `manifest/tokens/` (DTCG). Read the entry for anything you use; its `for: agent` guidelines are written for you.

## Tokens become utilities

Only this system's tokens exist as Tailwind utilities. Tailwind's default palette, type scale, radii and shadows are switched off.

```
color        bg-canvas  bg-surface  bg-subtle  bg-muted  bg-selected  bg-emphasis  bg-inverse  bg-overlay
             text-primary  text-secondary  text-tertiary  text-inverse
             border-default  border-subtle  border-divider  border-strong
             bg-warning  bg-warning-surface  text-warning-ink  text-warning-icon  bg-success  text-danger
type         text-display  text-heading  text-title  text-lead  text-body  text-label  text-small  text-micro
             text-initials  text-code font-mono  text-code-block font-mono
weight       font-normal  font-medium  font-semibold
space        1 unit = 1px: p-12 is 12px, gap-6 is 6px, w-248 is 248px
size         size-icon-sm  size-icon-md  size-avatar-sm  size-avatar-lg  size-tile
             h-control-sm  h-control-md  h-control-lg  h-row-md  h-row-lg  h-table-head  h-header
             w-sidebar  w-panel  w-popover  w-dialog
radius       rounded-xs  rounded-sm  rounded-md  rounded-full
shadow       shadow-raised  shadow-popover  shadow-dialog
motion       transition (120ms, standard easing)  duration-(--duration-base)
```

## Rules

- Never write a hex value or a palette name. If no token fits, ask before adding one.
- Spacing steps: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64.
- Color means state only: warning, success, danger.
- Icons come from `@phosphor-icons/react` (`/dist/ssr` in server components), regular weight, `size-icon-md` or `size-icon-sm`.
- Sentence case everywhere.

## Changing the system

1. Edit the DTCG file or the DSDS entry.
2. `pnpm ds:build` to regenerate `src/theme.css` and the generated JSON.
3. `pnpm ds:check` must pass.
4. Add a line to `CHANGELOG.md`.
