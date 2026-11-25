# slash-app changelog

One version line for the whole system. Tags look like `slash-app@0.1.0`. Each change adds a changeset, and `pnpm ds:version` writes them here as a release with its date. Every line starts with the entries it changes.

## 0.1.0 (unreleased)

### Minor Changes

- Colors: Slash's colors from its design system v2, as data. A base palette of six warm OKLCH hues (neutral, gold, red, blue, orange, green), steps 100 to 1200 with neutral from 000, in a light and a dark version, plus the alpha steps the semantic colors use. Semantic colors keep Slash's names, area + family + emphasis + state: `bg-neutral-subtle-default`, `text-accent-normal-hover`, `fill-icon-danger-normal-default`, with the surfaces, transparent hover washes, overlays, the blanket and the two solid button fills. A dark theme with Slash's own dark values. Focus has its own token, `outline-focus`, in Slash's gold.
- Borders: Border colors on the same ladder, `border-neutral-normal-default`, that dividers share with `divide-`. Widths are Tailwind's `border` and `border-2`.
- Typography: Inter (variable, for Slash's 450 and 525 weights) and IBM Plex Mono. Slash's text styles, one class each with family, size, line height, tracking and weight: h1 to h3, title, body, caption, tiny, uppercase, button, link, number and counter, like `typography-body-regular` and `typography-number-small`.
- Spacing, Sizes: Tailwind's 4px step, as Slash's components use it, and Slash's named spacing: `p-general-md`, `gap-list-item-default`, `p-content-normal`, `px-panel` and `px-page`. Icon sizes `size-icons-xxs` to `size-icons-3xl`, and the sidebar's `w-sidebar-width` and `w-sidebar-collapsed-width`.
- Slash app: `@slash-universe/slash-app/data` exports the tokens, entries and changelog without the runtime, and `@slash-universe/slash-app/fonts.css` the fonts alone, so the design system space can show the system as data, never with its styles.
- Radii, Shadows, Motion: Slash's radii from `rounded-2xs` (2px) to `rounded-3xl` (24px) and `rounded-full`; its drop shadows `shadow-sm` to `shadow-2xl`, `shadow-inner-sm` and the bevels of its solid buttons; 100ms and 200ms with ease-out and ease-in-out.
