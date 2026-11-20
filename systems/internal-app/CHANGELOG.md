# internal-app changelog

One version line for the whole system. Tags look like `internal-app@0.1.0`.

## 0.1.0 (unreleased)

- Colors in two layers. A base palette of 12-step OKLCH scales (gray, blue, green, orange, red), each in a light and a dark version, with hex fallbacks. Semantic tokens on top, by area. Backgrounds: 3 surfaces, muted, selected, 3 inverse surfaces, overlay, and a subtle and a solid background per status. Content: 3 levels, disabled, 3 inverse levels, one per status. Borders: 3 levels, inverse, one per status. Dividers: 2 levels. Plus focus and selection. Statuses are info, success, warning and danger.
- A dark theme that points every semantic color at the same step of the dark palette. Works on a whole page or on one area as an inverse surface.
- Foundations: typography, space, size, radius, shadow, motion and icons, as DTCG tokens with a DSDS entry for each, taken from the Review app screens in Paper.
