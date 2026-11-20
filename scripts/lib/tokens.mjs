// Reads a system's DTCG token files, resolves references, and maps each token
// to the Tailwind CSS 4 theme variable and utility it becomes.
// Used by scripts/build-system.mjs (writes theme.css) and scripts/ds-check.mjs.
//
// manifest/tokens/
// ├─ palette.tokens.json      base palette: plain CSS variables, never utilities
// ├─ *.tokens.json            everything else: theme variables and utilities
// └─ themes/<name>.tokens.json  overrides, emitted under [data-theme="<name>"]

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const PALETTE_FILE = "palette.tokens.json";

/** Load every *.tokens.json in a system's manifest/tokens folder (not themes/). */
export function loadTokens(systemDir) {
  const dir = join(systemDir, "manifest", "tokens");
  const files = readdirSync(dir).filter((f) => f.endsWith(".tokens.json")).sort();
  const tokens = new Map();
  for (const file of files) readInto(tokens, systemDir, join(dir, file), { palette: file === PALETTE_FILE });
  for (const token of tokens.values()) finish(token, tokens);
  return tokens;
}

/** Theme names, from manifest/tokens/themes/<name>.tokens.json. */
export function themeNames(systemDir) {
  const dir = join(systemDir, "manifest", "tokens", "themes");
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".tokens.json")).map((f) => f.replace(".tokens.json", "")).sort() : [];
}

/** A theme's overrides, resolved against the base tokens. Throws on a token the base doesn't have. */
export function loadTheme(systemDir, name, tokens) {
  const file = join(systemDir, "manifest", "tokens", "themes", `${name}.tokens.json`);
  const theme = new Map();
  readInto(theme, systemDir, file, { palette: false });
  for (const token of theme.values()) {
    const base = tokens.get(token.id);
    if (!base) throw new Error(`Theme ${name} overrides ${token.id}, which isn't a base token`);
    token.type ??= base.type;
    if (token.type !== base.type) throw new Error(`Theme ${name}: ${token.id} is ${token.type}, base is ${base.type}`);
    finish(token, tokens);
  }
  return theme;
}

function readInto(map, systemDir, file, { palette }) {
  const json = JSON.parse(readFileSync(file, "utf8"));
  walk(json, [], undefined, (path, node, type) => {
    const id = path.join(".");
    if (map.has(id)) throw new Error(`Token ${id} is defined twice (again in ${relative(systemDir, file)})`);
    map.set(id, {
      id,
      path,
      type,
      raw: node.$value,
      description: node.$description ?? null,
      palette,
      file: relative(systemDir, file),
      pointer: "#/" + path.map(escapePointer).join("/"),
    });
  });
}

function finish(token, tokens) {
  if (!token.type) throw new Error(`Token ${token.id} has no $type`);
  token.value = resolve(token.raw, tokens, [token.id]);
  token.aliasOf = isRef(token.raw) ? token.raw.slice(1, -1) : null;
}

function walk(node, path, inheritedType, visit) {
  const type = node.$type ?? inheritedType;
  if ("$value" in node) return visit(path, node, type);
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || typeof child !== "object" || child === null) continue;
    walk(child, [...path, key], type, visit);
  }
}

const escapePointer = (s) => s.replace(/~/g, "~0").replace(/\//g, "~1");
const isRef = (v) => typeof v === "string" && /^\{[^{}]+\}$/.test(v);

function resolve(value, tokens, chain) {
  if (isRef(value)) {
    const target = value.slice(1, -1);
    if (chain.includes(target)) throw new Error(`Circular reference: ${[...chain, target].join(" -> ")}`);
    const token = tokens.get(target);
    if (!token) throw new Error(`${chain[0]} points at ${value}, which doesn't exist`);
    return resolve(token.raw, tokens, [...chain, target]);
  }
  if (Array.isArray(value)) return value.map((v) => resolve(v, tokens, chain));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, tokens, chain)]));
  return value;
}

// ---- Color --------------------------------------------------------------

const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** OKLCH -> linear sRGB, unclamped. */
export function oklchToLinearSrgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** The sRGB hex an OKLCH color should fall back to, and whether it fits in sRGB. */
export function oklchHex([L, C, H]) {
  const rgb = oklchToLinearSrgb(L, C, H);
  const inGamut = rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
  const hex = "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, toGamma(v))) * 255).toString(16).padStart(2, "0")).join("");
  return { hex, inGamut };
}

const alphaHex = (a) => (a === undefined || a === 1 ? "" : Math.round(a * 255).toString(16).padStart(2, "0"));

/** The hex fallback for any color value. */
export function colorHex(c) {
  const hex = c.hex ?? (c.colorSpace === "oklch" ? oklchHex(c.components).hex : srgbHex(c.components));
  return (hex + alphaHex(c.alpha)).toLowerCase();
}
const srgbHex = (comps) => "#" + comps.map((n) => Math.round(n * 255).toString(16).padStart(2, "0")).join("");

/** The modern CSS form: oklch() for OKLCH colors, else the hex. */
export function colorModern(c) {
  if (c.colorSpace !== "oklch") return colorHex(c);
  const [L, C, H] = c.components;
  const alpha = c.alpha === undefined || c.alpha === 1 ? "" : ` / ${c.alpha}`;
  return `oklch(${L} ${C} ${H}${alpha})`;
}

// ---- CSS values -----------------------------------------------------------

const dim = (d) => `${d.value}${d.unit}`;

function cssShadow(s) {
  const layers = Array.isArray(s) ? s : [s];
  return layers
    .map((l) => [l.inset ? "inset" : "", dim(l.offsetX), dim(l.offsetY), dim(l.blur), dim(l.spread), colorHex(l.color)].filter(Boolean).join(" "))
    .join(", ");
}

const cssFontFamily = (f) => (Array.isArray(f) ? f : [f]).map((n) => (/^[a-z-]+$/.test(n) ? n : `"${n}"`)).join(", ");

/** A token's value as plain CSS (colors as hex). */
export function cssValue(token) {
  const v = token.value;
  switch (token.type) {
    case "color": return colorHex(v);
    case "dimension": return dim(v);
    case "duration": return dim(v);
    case "fontFamily": return cssFontFamily(v);
    case "fontWeight": return String(v);
    case "number": return String(v);
    case "cubicBezier": return `cubic-bezier(${v.join(", ")})`;
    case "shadow": return cssShadow(v);
    case "typography": {
      const lh = Math.round(v.fontSize.value * v.lineHeight);
      return `${dim(v.fontSize)} / ${lh}px ${v.fontWeight} ${cssFontFamily(v.fontFamily)}`;
    }
    default: throw new Error(`No CSS for token type ${token.type} (${token.id})`);
  }
}

export const paletteVar = (id) => `--palette-${id.replace(/\./g, "-")}`;

// ---- Tailwind mapping -----------------------------------------------------
// Each rule maps a token path to the theme variable(s) it writes and the
// utility people and Claude use. Palette tokens become plain variables only.

const sizeUtility = (group) => (["icon", "avatar", "tile"].includes(group) ? "size" : ["sidebar", "panel", "popover", "dialog"].includes(group) ? "w" : "h");

export function tailwindFor(token) {
  if (token.palette) return { vars: [], utility: null };
  const [a, b, ...rest] = token.path;
  const name = (parts) => parts.join("-");

  if (a === "color") {
    if (b === "bg") return { vars: [[`--background-color-${name(rest)}`]], utility: `bg-${name(rest)}` };
    if (b === "content") return { vars: [[`--text-color-${name(rest)}`]], utility: `text-${name(rest)}` };
    if (b === "border") return { vars: [[`--border-color-${name(rest)}`]], utility: `border-${name(rest)}` };
    if (b === "divider") return { vars: [[`--border-color-divider-${name(rest)}`]], utility: `border-divider-${name(rest)}` };
    if (b === "status") {
      const [status, role] = rest;
      if (role === "content") return { vars: [[`--text-color-${status}`]], utility: `text-${status}` };
      if (role === "bg") return { vars: [[`--background-color-${status}`]], utility: `bg-${status}` };
      if (role === "border") return { vars: [[`--border-color-${status}`]], utility: `border-${status}` };
      if (role === "solid") return { vars: [[`--background-color-${status}-solid`]], utility: `bg-${status}-solid` };
    }
    if (b === "focus") return { vars: [["--color-focus"]], utility: "outline-focus" };
    if (b === "selection") return { vars: [["--color-selection"]], utility: "::selection (automatic)" };
  }
  if (a === "font" && b === "family") return { vars: [[`--font-${name(rest)}`]], utility: `font-${name(rest)}` };
  if (a === "font" && b === "weight") return { vars: [[`--font-weight-${name(rest)}`]], utility: `font-${name(rest)}` };
  if (a === "type") {
    const t = name([b, ...rest]);
    const v = token.value;
    return {
      vars: [
        [`--text-${t}`, dim(v.fontSize)],
        [`--text-${t}--line-height`, `${Math.round(v.fontSize.value * v.lineHeight)}px`],
        [`--text-${t}--font-weight`, String(v.fontWeight)],
        ...(v.letterSpacing && v.letterSpacing.value !== 0 ? [[`--text-${t}--letter-spacing`, dim(v.letterSpacing)]] : []),
      ],
      utility: `text-${t}${v.fontFamily[0].includes("Mono") ? " font-mono" : ""}`,
    };
  }
  if (a === "space" && b === "unit") return { vars: [["--spacing"]], utility: "p-12 = 12px" };
  if (a === "space" && b === "scale") return { vars: [], utility: `p-${rest[0]} · gap-${rest[0]}` };
  if (a === "size") {
    const n = name([b, ...rest]);
    return { vars: [[`--spacing-${n}`]], utility: `${sizeUtility(b)}-${n}` };
  }
  if (a === "radius") return { vars: [[`--radius-${name([b, ...rest])}`]], utility: `rounded-${name([b, ...rest])}` };
  if (a === "shadow") return { vars: [[`--shadow-${name([b, ...rest])}`]], utility: `shadow-${name([b, ...rest])}` };
  if (a === "motion" && b === "duration") {
    const n = name(rest);
    return { vars: [[`--duration-${n}`], ...(n === "fast" ? [["--default-transition-duration"]] : [])], utility: n === "fast" ? "transition (default)" : `duration-(--duration-${n})` };
  }
  if (a === "motion" && b === "easing") {
    const n = name(rest);
    return { vars: [[`--ease-${n}`], ...(n === "standard" ? [["--default-transition-timing-function"]] : [])], utility: `ease-${n}` };
  }
  return { vars: [], utility: null };
}

/**
 * A theme variable's value. Colors that point at the palette become var(),
 * so a theme only has to swap which palette step they point at. Other OKLCH
 * colors get their hex here and their oklch() in the @supports block.
 */
function themeValue(token, tokens) {
  if (token.type === "color" && token.aliasOf && tokens.get(token.aliasOf)?.palette) return `var(${paletteVar(token.aliasOf)})`;
  return cssValue(token);
}
const needsModern = (token, tokens) =>
  token.type === "color" && !(token.aliasOf && tokens.get(token.aliasOf)?.palette) && token.value.colorSpace === "oklch";

/** The flat, resolved list the app reads to show tokens. */
export function flatten(tokens, themes = {}) {
  return [...tokens.values()].map((t) => {
    const tw = tailwindFor(t);
    const out = {
      id: t.id,
      type: t.type,
      description: t.description,
      aliasOf: t.aliasOf,
      css: cssValue(t),
      oklch: t.type === "color" && t.value.colorSpace === "oklch" ? colorModern(t.value) : null,
      value: t.value,
      cssVar: t.palette ? paletteVar(t.id) : (tw.vars[0]?.[0] ?? null),
      utility: tw.utility,
      palette: t.palette,
      source: `${t.file}${t.pointer}`,
      themes: {},
    };
    for (const [name, theme] of Object.entries(themes)) {
      const o = theme.get(t.id);
      if (o) out.themes[name] = { aliasOf: o.aliasOf, css: cssValue(o), oklch: o.value.colorSpace === "oklch" ? colorModern(o.value) : null };
    }
    return out;
  });
}

/** The generated stylesheet: palette variables, the Tailwind @theme, OKLCH upgrades and themes. */
export function themeCss(tokens, systemName, themes = {}) {
  const palette = [...tokens.values()].filter((t) => t.palette);
  const themed = [...tokens.values()].filter((t) => !t.palette);

  const themeLines = themed.flatMap((t) => tailwindFor(t).vars.map(([cssVar, value]) => `  ${cssVar}: ${value ?? themeValue(t, tokens)};`));
  const modernRoot = [
    ...palette.map((t) => `    ${paletteVar(t.id)}: ${colorModern(t.value)};`),
    ...themed.filter((t) => needsModern(t, tokens)).flatMap((t) => tailwindFor(t).vars.map(([v]) => `    ${v}: ${colorModern(t.value)};`)),
  ];

  const themeBlocks = Object.entries(themes).map(([name, theme]) => {
    const lines = [...theme.values()].flatMap((o) => tailwindFor(tokens.get(o.id)).vars.map(([v]) => `  ${v}: ${themeValue(o, tokens)};`));
    const modern = [...theme.values()].filter((o) => needsModern(o, tokens)).flatMap((o) => tailwindFor(tokens.get(o.id)).vars.map(([v]) => `    ${v}: ${colorModern(o.value)};`));
    const scheme = name === "dark" || name === "light" ? `  color-scheme: ${name};\n` : "";
    return `/* ${name} theme, from manifest/tokens/themes/${name}.tokens.json. Works on any subtree too, for an inverse surface. */
[data-theme="${name}"] {
${scheme}${lines.join("\n")}
}
${modern.length ? `@supports (color: oklch(0 0 0)) {\n  [data-theme="${name}"] {\n${modern.join("\n")}\n  }\n}\n` : ""}`;
  });

  return `/* ${systemName} theme. Generated from manifest/tokens by scripts/build-system.mjs. Do not edit by hand: change the DTCG files and run pnpm ds:build. */

/* Base palette, hex first. Never used directly: semantic tokens point at it. */
:root {
${palette.map((t) => `  ${paletteVar(t.id)}: ${cssValue(t)};`).join("\n")}
}

@theme static {
  /* Start from nothing: only this system's tokens exist as utilities. */
  --color-*: initial;
  --font-*: initial;
  --text-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  --inset-shadow-*: initial;
  --drop-shadow-*: initial;
  --ease-*: initial;

${themeLines.join("\n")}
}

/* OKLCH wherever the browser supports it. */
@supports (color: oklch(0 0 0)) {
  :root {
${modernRoot.join("\n")}
  }
}

${themeBlocks.join("\n")}`;
}
