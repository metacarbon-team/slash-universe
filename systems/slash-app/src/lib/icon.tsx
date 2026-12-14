// createIcon: one of the system's own icons, from its SVG in icons/, as a component that takes
// Phosphor's props (size, weight, mirrored, alt, color), so it goes wherever a Phosphor icon does,
// like Button's icon prop. pnpm ds:build calls it in src/icons.generated.ts. The SVG is drawn in
// currentColor at Slash's line already, so the styles leave its stroke alone: its viewBox isn't
// Phosphor's 256 grid.

import type { Icon, IconProps, IconWeight } from "@phosphor-icons/react";
import { forwardRef } from "react";

export type IconSource = {
  viewBox: string;
  /** Markup per weight, in currentColor. Regular always; fill for a selected or active state. */
  weights: Partial<Record<IconWeight, string>>;
};

export function createIcon(name: string, source: IconSource): Icon {
  const SystemIcon = forwardRef<SVGSVGElement, IconProps>(function SystemIcon(
    { size = "1em", weight = "regular", mirrored = false, alt, color, children, ...rest },
    ref,
  ) {
    const markup = source.weights[weight] ?? source.weights.regular ?? "";
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox={source.viewBox}
        fill="none"
        color={color}
        transform={mirrored ? "scale(-1, 1)" : undefined}
        {...rest}
      >
        {alt ? <title>{alt}</title> : null}
        {children}
        {/* Markup from the system's own SVGs, cleaned to shapes at build time. */}
        <g dangerouslySetInnerHTML={{ __html: markup }} />
      </svg>
    );
  });
  SystemIcon.displayName = name;
  return SystemIcon;
}
