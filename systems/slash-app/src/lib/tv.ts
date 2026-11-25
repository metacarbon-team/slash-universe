// tv() and cn() for this system's components. Both merge classes the way tailwind-merge does,
// extended with the system's own utilities, so that:
//   typography-body-regular + text-neutral-normal-default   keeps both (a text style and a color)
//   typography-body-regular + typography-caption-medium     keeps the last (both are text styles)
//   size-icons-sm + size-icons-md                           keeps the last (both are sizes)
//   px-panel + px-4                                         keeps the last (both are padding)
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
    },
  },
};

const twMerge = createTwMerge(twMergeConfig);

export const tv = createTV({ twMerge });

/** Join and merge class names, with the system's merge rules. */
export const cn = (...classes: ClassValue[]): string => twMerge(cx(...classes) ?? "");

export type { VariantProps } from "tailwind-variants/config";
