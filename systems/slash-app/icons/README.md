# Slash app's own icons

Icons Phosphor doesn't have, like Slash's navigation, entity and logo icons. Use a Phosphor icon whenever there is one.

- One SVG per icon, drawn in one color on a 16px square grid at Slash's 1.2px line.
- Name it in lowercase words with dashes: `refer-to-earn.svg` becomes `ReferToEarn`. Don't reuse a Phosphor icon's name.
- For a selected or active state, add its fill weight as `refer-to-earn.fill.svg`.
- Then run `pnpm ds:build`. It cleans each SVG down to its shapes in `currentColor` and writes `src/icons.generated.json` and `src/icons.generated.ts`. Shapes only: no text, images or styles.
- Add a changeset: `pnpm changeset --minor @slash-universe/slash-app -m "Icons: ReferToEarn, for …"`.

Screens import them from the system, next to Phosphor's:

```tsx
import { MagnifyingGlass } from "@phosphor-icons/react";
import { ReferToEarn } from "@slash-universe/slash-app";
```

They take Phosphor's props (`size`, `weight`, `mirrored`, `alt`), so they work anywhere a Phosphor icon does, like `<Button icon={ReferToEarn}>`. They're in the [Icons](../manifest/foundations/icons.dsds.yaml) entry and on its page.
