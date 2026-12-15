// A system's own icons: SVGs in systems/<system>/icons/, for what Phosphor doesn't have, like
// Slash's navigation, entity and logo icons. Each file is one icon, drawn in one color on a square
// grid (16px, like Slash's). name.svg is its regular weight and name.fill.svg, if there is one, its
// fill weight. pnpm ds:build cleans each to its shapes, in currentColor, and writes two files:
//   src/icons.generated.json  every icon's viewBox and markup, by name, for the app to show
//   src/icons.generated.ts    a component per icon, on src/lib/icon.tsx, that takes Phosphor's props

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SHAPES = new Set(["g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon"]);
// Dropped with what's inside: titles, and the clip paths and masks an export wraps a frame in.
const SKIP = new Set(["title", "desc", "defs", "clipPath", "mask", "metadata"]);
const ATTRS = new Set([
  "d", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "x1", "y1", "x2", "y2", "points", "transform",
  "fill", "fill-rule", "clip-rule", "fill-opacity", "opacity",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-opacity",
]);
// React's names for the same attributes: an export from a component library writes these.
const fromCamel = (n) => n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const pascal = (kebab) => kebab.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
const escapeAttr = (v) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** One SVG file, as its viewBox and its shapes' markup in currentColor. Throws on what it can't use. */
export function cleanSvg(source, file) {
  const fail = (msg) => {
    throw new Error(`${file}: ${msg}`);
  };
  const text = source.replace(/<!--[\s\S]*?-->/g, "").replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "");
  const tags = [...text.matchAll(/<(\/?)([A-Za-z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g)];
  if (!tags.length || tags[0][2] !== "svg") fail("isn't an SVG");
  const attrsOf = (raw) => Object.fromEntries([...raw.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1], m[2] ?? m[3]]));

  const root = attrsOf(tags[0][3]);
  const viewBox = root.viewBox ?? (root.width && root.height ? `0 0 ${parseFloat(root.width)} ${parseFloat(root.height)}` : null);
  if (!viewBox) fail("has no viewBox");
  const [, , w, h] = viewBox.trim().split(/[\s,]+/).map(Number);
  if (!(w > 0) || w !== h) fail(`draw it on a square grid, like 0 0 16 16; its viewBox is ${viewBox}`);
  // The styles thicken Phosphor's line by its 256 grid, so an icon drawn on that grid would get it too.
  if (w === 256) fail("draw it on a 16px grid at Slash's 1.2px line; a 256 grid is Phosphor's");

  // Attributes, kept if they draw, with every color made currentColor.
  const clean = (attrs) => {
    const kept = [];
    for (const [key, value] of Object.entries(attrs)) {
      const attr = ATTRS.has(key) ? key : fromCamel(key);
      if (!ATTRS.has(attr)) continue;
      if (attr === "fill" || attr === "stroke") kept.push(`${attr}="${value === "none" ? "none" : "currentColor"}"`);
      else kept.push(`${attr}="${escapeAttr(value)}"`);
    }
    return kept;
  };

  let out = "";
  let skipping = 0;
  for (const [, close, name, raw, selfClosing] of tags.slice(1)) {
    if (name === "svg") {
      if (close) break;
      fail("has an svg inside it");
    }
    if (SKIP.has(name)) {
      if (!selfClosing) skipping += close ? -1 : 1;
      continue;
    }
    if (skipping) continue;
    if (!SHAPES.has(name)) fail(`has a <${name}>; an icon is shapes only (${[...SHAPES].join(", ")})`);
    if (close) {
      out += `</${name}>`;
      continue;
    }
    const attrs = clean(attrsOf(raw));
    out += `<${name}${attrs.length ? " " + attrs.join(" ") : ""}${selfClosing ? "/>" : ">"}`;
  }
  if (!out) fail("draws nothing");
  // The svg's own fill and stroke go on a group around the shapes. With no fill, an SVG fills
  // black, so that group fills in currentColor.
  const outer = clean(Object.fromEntries(Object.entries(root).filter(([k]) => k !== "width" && k !== "height" && k !== "x" && k !== "y")));
  if (!("fill" in root)) outer.unshift('fill="currentColor"');
  return { viewBox: `0 0 ${w} ${h}`, markup: `<g ${outer.join(" ")}>${out}</g>` };
}

/** Every icon in a system's icons/ folder, by name. Throws with the file on a bad one. */
export function loadIcons(systemDir) {
  const dir = join(systemDir, "icons");
  if (!existsSync(dir)) return null;
  const icons = {};
  const files = readdirSync(dir).filter((f) => f.endsWith(".svg")).sort();
  for (const file of files) {
    const m = file.match(/^([a-z0-9]+(?:-[a-z0-9]+)*)(\.fill)?\.svg$/);
    if (!m) throw new Error(`icons/${file}: name it in lowercase words with dashes, like refer-to-earn.svg, or refer-to-earn.fill.svg for its fill weight`);
    const name = pascal(m[1]);
    const weight = m[2] ? "fill" : "regular";
    const { viewBox, markup } = cleanSvg(readFileSync(join(dir, file), "utf8"), `icons/${file}`);
    icons[name] ??= { name, viewBox, weights: {}, files: [] };
    if (icons[name].viewBox !== viewBox) throw new Error(`icons/${file}: its viewBox is ${viewBox}, its other weight's ${icons[name].viewBox}`);
    icons[name].weights[weight] = markup;
    icons[name].files.push(`icons/${file}`);
  }
  for (const icon of Object.values(icons)) {
    if (!icon.weights.regular) throw new Error(`${icon.files[0]}: a fill weight needs its regular one, ${icon.files[0].replace(".fill.svg", ".svg")}`);
  }
  return icons;
}

/** The two generated files, from loadIcons. */
export function iconOutputs(icons) {
  const names = Object.keys(icons);
  const json = JSON.stringify(Object.fromEntries(names.map((n) => [n, { viewBox: icons[n].viewBox, weights: icons[n].weights, files: icons[n].files }])), null, 2) + "\n";
  const ts = [
    "// Generated by pnpm ds:build from icons/*.svg; don't edit. Add or change an SVG there, then rebuild.",
    "// Each icon takes Phosphor's props, so it goes wherever a Phosphor icon does.",
    "",
    ...(names.length
      ? [
          'import { createIcon } from "./lib/icon";',
          'import icons from "./icons.generated.json";',
          "",
          ...names.map((n) => `export const ${n} = createIcon("${n}", icons.${n});`),
        ]
      : ["export {};"]),
    "",
  ].join("\n");
  return { json, ts };
}
