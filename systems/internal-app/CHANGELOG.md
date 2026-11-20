# internal-app changelog

One version line for the whole system. Tags look like `internal-app@0.1.0`.

## 0.1.0 (unreleased)

- Colors in two layers. A base palette of 12-step OKLCH scales (gray, blue, green, orange, red), each in a light and a dark version, with hex fallbacks. Semantic tokens on top, by area. Backgrounds: 3 surfaces, muted, selected, 3 inverse surfaces, overlay, and a subtle and a solid background per status. Content: 3 levels, disabled, 3 inverse levels, one per status. Borders: 3 levels, inverse, one per status. Dividers: 2 levels. Plus focus and selection. Statuses are info, success, warning and danger.
- A dark theme that points every semantic color at the same step of the dark palette. Works on a whole page or on one area as an inverse surface.
- Typography: Geist and Geist Mono. Three groups (heading, label, body), each a set of sizes, composed into classes with a weight and, for label and body, mono: `text-label-14`, `text-heading-18-semibold`, `text-mono-label-12-medium`. Tailwind's own sizes, weights, leading and tracking are off.
- Spacing: Tailwind's standard 4px step (0.25rem), with a scale of 13 pixel steps from 0 to 64.
- Sizes: icons, avatars (20, 32, 40) and controls (28, 32, 36), plus sidebar, panel, popover and dialog widths. Rows and headers have no height token; they grow from padding.
- Radii: 3, 4, 8, 12, 16 and full.
- Materials instead of shadows: a transparent ring (1px, black at 10% or white at 15% in dark) plus soft shadows, as one box-shadow. Base `material-small`, `-medium`, `-large`; floating `material-tooltip`, `-popover`, `-modal`. Each has a dark version. Per element, `material-info`, `-success`, `-warning` or `-danger` recolors the ring and `material-thin` makes it 0.5px.
- Foundations: motion and icons, as DTCG tokens with a DSDS entry for each, taken from the Review app screens in Paper.
- Components, each with a DSDS entry (traits, anatomy, guidelines for people and for agents): Button, IconButton, Avatar, Badge, Input, Field, Select, Menu, Popover, Dialog, Tooltip, Tabs, SegmentedControl, Table, CodeBlock and EmptyState. Built on Base UI, with React Aria for Table and tailwind-variants for variants.
- Patterns: App shell (sidebar, space switcher, nav, account box) and Page header. Spaces can be shown but not picked (`disabled`); nav section labels are medium, as in the drafts; the sidebar nav scrolls without a bar.
- CanvasPlayground: one component on a dot-grid canvas, a properties panel built from `control.enum`, `control.boolean` and `control.text`, and the JSX for the current values with defaults left out. Switch, for on and off properties. CodeBlock can drop its own frame (`frame={false}`). Only the canvas is required: a header shows with a `title`, properties with `controls`, and a footer with `code` (or `name` on a playground), so plain canvases can show sizes, traits and API changes on any page, with at most one playground per page.
- CodeBlock highlights with Sugar High (`sugar-high` 2.6.4, only its TypeScript and YAML settings). New `tsx` language, used by the playground's code and the import lines; shell keeps its `$` prompt without highlighting.
- Button variants renamed: `secondary` is now `default`, `primary` is `cta`, `destructive` is `danger`; `ghost` stays. New `danger-bold`: solid red (`bg-danger-bold`, a step darker than `bg-danger-solid`, the same red in both themes) with white text (`text-on-solid`), 5.3:1. Pressing a button scales it to 97%, except when disabled, loading or with reduced motion.
- Code colors: `color.code.keyword` (pink), `.string` and `.component` (green) and `.property` (red), from Geist's code block palette by way of Sugar High's vercel theme, with dark versions. Utilities `text-code-*`, for CodeBlock only: the color foundation now says code is the one place hue marks something other than a state. Names, punctuation and JSX text stay `text-primary`; comments `text-secondary`; in YAML, keys take the property color and values the string color.
- `tv()` and `cn()` merge classes with the system's own text styles, sizes and materials, from a generated `merge.generated.json`.
