// tv() and cn() for this system's components. Both merge classes the way
// tailwind-merge does, extended with the system's own utilities, so that:
//   text-label-14 + text-primary      keeps both (a text style and a color)
//   text-label-14 + text-label-12     keeps the last (both are text styles)
//   h-control-sm + h-control-md       keeps the last (both are heights)
//   material-small + material-popover keeps the last; material-info and material-thin stay beside either
// The lists come from the tokens, through pnpm ds:build (merge.generated.json).
// A custom merge config only works from the tailwind-variants/config entry.

import { createTV, createTwMerge, cx, type ClassValue } from "tailwind-variants/config";
import merge from "../merge.generated.json";

export const twMergeConfig = {
  extend: {
    theme: {
      spacing: merge.sizes,
      ease: merge.easings,
    },
    classGroups: {
      "font-size": merge.textStyles,
      material: merge.materials,
      "material-ring": merge.rings,
      "material-ring-width": merge.ringWidths,
    },
  },
};

const twMerge = createTwMerge(twMergeConfig);

export const tv = createTV({ twMerge });

/** Join and merge class names, with the system's merge rules. */
export const cn = (...classes: ClassValue[]): string => twMerge(cx(...classes) ?? "");

export type { VariantProps } from "tailwind-variants/config";
