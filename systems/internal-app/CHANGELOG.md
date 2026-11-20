# internal-app changelog

One version line for the whole system. Tags look like `internal-app@0.1.0`.

## 0.1.0 (unreleased)

- Colors in two layers. A base palette of 12-step OKLCH scales (gray, blue, green, orange, red), each in a light and a dark version, with hex fallbacks. Semantic tokens on top: 3 surfaces, muted, selected, 3 inverse surfaces, overlay; 3 content levels, disabled, 3 inverse content levels; 3 borders and an inverse border; 2 dividers; content, background, border and solid for info, success, warning and danger; focus; selection.
- A dark theme that points every semantic color at the same step of the dark palette. Works on a whole page or on one area as an inverse surface.
- Foundations: typography, space, size, radius, shadow, motion and icons, as DTCG tokens with a DSDS entry for each, taken from the Review app screens in Paper.
