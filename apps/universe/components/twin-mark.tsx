// Twin's mark: a square with two tall oval eyes. Twin is Slash's AI financial assistant.
//
// The geometry is the Brand Assets Figma file's "Vector + noize" frame (page Twin): a 2160 square,
// the "Vector" base with sharp corners, and the two eye "Vector"s, each 270.92 × 1117.8. The paths
// below are those vectors, moved to where they sit in the frame. On slash.com/twin the mark is also
// a key on the keyboard (Marketing Website Graphics, page Twin): the same mark at 42.05 × 40, its
// corners rounded 4.1, so a tenth of its height. The key form here keeps the mark square and takes
// that radius.
//
// The full-color mark's gold is a stack of blurred lights and a noise texture over the base, so it's
// a raster: Figma's own export of that frame, in the brand kit's assets.

import { useId, type SVGProps } from "react";

/** The square's side, in the paths' coordinates. */
export const TWIN_SIZE = 2160;

/** The left and right eyes, from the Figma vectors. */
export const TWIN_EYES = [
  "M852.92 1079.9C852.92 1388.572 792.273 1638.8 717.46 1638.8C642.648 1638.8 582 1388.572 582 1079.9C582 771.228 642.648 521 717.46 521C792.273 521 852.92 771.228 852.92 1079.9Z",
  "M1578.9 1079.9C1578.9 1388.572 1518.252 1638.8 1443.44 1638.8C1368.628 1638.8 1307.98 1388.572 1307.98 1079.9C1307.98 771.228 1368.628 521 1443.44 521C1518.252 521 1578.9 771.228 1578.9 1079.9Z",
] as const;

/** The key form's corner radius, as a share of the side: 4.1 on the site's 40-tall key. */
export const TWIN_KEY_RADIUS = 4.102563858032227 / 40;

/** The square, with the eyes cut out of it: the one-color mark. */
const SQUARE = `M0 0H${TWIN_SIZE}V${TWIN_SIZE}H0Z`;
const ONE_COLOR = `${SQUARE}${TWIN_EYES.join("")}`;

function keyRadius(key: boolean) {
  return key ? TWIN_KEY_RADIUS * TWIN_SIZE : 0;
}

/** The one-color mark as a standalone SVG file: the square in `color`, the eyes cut out. */
export function twinSvg(color: string, { key = false }: { key?: boolean } = {}) {
  const r = keyRadius(key);
  const clip = key
    ? `<defs><clipPath id="k"><rect width="${TWIN_SIZE}" height="${TWIN_SIZE}" rx="${r}"/></clipPath></defs><path d="${ONE_COLOR}" fill="${color}" fill-rule="evenodd" clip-path="url(#k)"/>`
    : `<path d="${ONE_COLOR}" fill="${color}" fill-rule="evenodd"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TWIN_SIZE}" height="${TWIN_SIZE}" viewBox="0 0 ${TWIN_SIZE} ${TWIN_SIZE}" fill="none">${clip}</svg>\n`;
}

/** The one-color mark in currentColor, with the eyes cut out so the background shows through. Hidden from
 * screen readers unless it's given a label. */
export function TwinMark({ rounded = false, ...props }: { rounded?: boolean } & SVGProps<SVGSVGElement>) {
  const clip = useId();
  return (
    <svg viewBox={`0 0 ${TWIN_SIZE} ${TWIN_SIZE}`} width="1em" height="1em" fill="currentColor" aria-hidden={props["aria-label"] ? undefined : true} {...props}>
      {rounded ? (
        <clipPath id={clip}>
          <rect width={TWIN_SIZE} height={TWIN_SIZE} rx={keyRadius(true)} />
        </clipPath>
      ) : null}
      <path d={ONE_COLOR} fillRule="evenodd" clipPath={rounded ? `url(#${clip})` : undefined} />
    </svg>
  );
}
