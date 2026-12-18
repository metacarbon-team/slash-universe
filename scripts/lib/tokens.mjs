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

/** A theme's overrides, resolved against the base tokens and the theme's own. Throws on a token the base doesn't have. */
export function loadTheme(systemDir, name, tokens) {
  const file = join(systemDir, "manifest", "tokens", "themes", `${name}.tokens.json`);
  const theme = new Map();
  readInto(theme, systemDir, file, { palette: false });
  // References resolve to the theme's own value where it overrides one, like a dark ring.
  const scope = new Map([...tokens, ...theme]);
  for (const token of theme.values()) {
    const base = tokens.get(token.id);
    if (!base) throw new Error(`Theme ${name} overrides ${token.id}, which isn't a base token`);
    token.type ??= base.type;
    if (token.type !== base.type) throw new Error(`Theme ${name}: ${token.id} is ${token.type}, base is ${base.type}`);
    finish(token, scope);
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
      extensions: node.$extensions ?? null,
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

// Icons and avatars are square (size-*), layout widths are w-*, controls are heights (h-*).
const sizeUtility = (group) => (["icon", "icons", "avatar"].includes(group) ? "size" : ["sidebar", "panel", "popover", "dialog"].includes(group) ? "w" : "h");

export function tailwindFor(token) {
  if (token.palette) return { vars: [], utility: null };
  const [a, b, ...rest] = token.path;
  const name = (parts) => parts.join("-");

  if (a === "color") {
    if (b === "bg") return { vars: [[`--background-color-${name(rest)}`]], utility: `bg-${name(rest)}` };
    if (b === "content") return { vars: [[`--text-color-${name(rest)}`]], utility: `text-${name(rest)}` };
    if (b === "border") return { vars: [[`--border-color-${name(rest)}`]], utility: `border-${name(rest)}` };
    if (b === "divider") return { vars: [[`--border-color-divider-${name(rest)}`]], utility: `border-divider-${name(rest)}` };
    // Material rings: the default feeds every material; the others become material-<status> (see themeCss).
    if (b === "ring" && rest[0] === "default") return { vars: [["--material-ring-default"]], utility: "material-* (automatic)" };
    if (b === "ring") return { vars: [[`--material-ring-${name(rest)}`]], utility: `material-${name(rest)}` };
    if (b === "focus") return { vars: [["--color-focus"]], utility: "outline-focus" };
    if (b === "selection") return { vars: [["--color-selection"]], utility: "::selection (automatic)" };
    // Syntax colors: text utilities like text-code-keyword, for code blocks only.
    if (b === "code") return { vars: [[`--text-color-code-${name(rest)}`]], utility: `text-code-${name(rest)}` };
    // Icon colors as fills, for systems whose icons are fills: fill-icon-neutral-subtle-default.
    if (b === "icon") return { vars: [[`--fill-icon-${name(rest)}`]], utility: `fill-icon-${name(rest)}` };
    // Chart colors: plain colors, so a series can be a fill, a stroke, a dot or a label: fill-datavis-03.
    if (b === "datavis" || b === "chart") {
      const n = name([b, ...rest]);
      // stroke-, bg- and text- work too; fill- is the one a chart uses.
      return { vars: [[`--color-${n}`]], utility: `fill-${n}` };
    }
  }
  if (a === "font" && b === "family") return { vars: [[`--font-${name(rest)}`]], utility: `font-${name(rest)}` };
  // Weights are composed into text styles (text-label-14-medium), not utilities of their own.
  if (a === "font" && b === "weight") return { vars: [], utility: null };
  // Text styles: written by typeStyles(), listed here so they need a DSDS entry.
  if (a === "type") return { vars: [[`--text-${name([b, ...rest])}`, null]], utility: `text-${name([b, ...rest])}` };
  // Whole text styles, one class each, family and weight included: typography-body-medium.
  // Written by typographyCss(), like the type styles above.
  if (a === "typography") return { vars: [[`--text-${name([b, ...rest])}`, null]], utility: `typography-${name([b, ...rest])}` };
  if (a === "space" && b === "unit") return { vars: [["--spacing"]], utility: "p-4 = 16px" };
  // The scale is named by pixels; the utility number is pixels / 4.
  if (a === "space" && b === "scale") return { vars: [], utility: `p-${Number(rest[0]) / 4} · gap-${Number(rest[0]) / 4}` };
  // Named spacing, beside the 4px step: space.general.md becomes p-general-md, space.panel px-panel.
  if (a === "space") {
    const n = name([b, ...rest]);
    return { vars: [[`--spacing-${n}`]], utility: `p-${n} · gap-${n}` };
  }
  // Plain shadows, for systems without materials: shadow.md becomes shadow-md.
  if (a === "shadow") return { vars: [[`--shadow-${name([b, ...rest])}`]], utility: `shadow-${name([b, ...rest])}` };
  if (a === "size") {
    const n = name([b, ...rest]);
    return { vars: [[`--spacing-${n}`]], utility: `${sizeUtility(b)}-${n}` };
  }
  if (a === "radius") return { vars: [[`--radius-${name([b, ...rest])}`]], utility: `rounded-${name([b, ...rest])}` };
  // Materials are a CSS variable plus a material-* utility (see materialUtilities), not Tailwind shadows.
  // Layers listed before the ring, like a bevel, get their own variable, drawn over the ring.
  if (a === "material") {
    const n = name([b, ...rest]);
    return { vars: [[`--material-${n}`], ...(ringIndex(token) > 0 ? [[`--material-${n}-top`]] : [])], utility: `material-${n}` };
  }
  // Ring widths: the default feeds every material; the others become material-<name>, like material-thin.
  if (a === "ring" && b === "width" && rest[0] === "default") return { vars: [["--material-ring-width-default"]], utility: "material-* (automatic)" };
  if (a === "ring" && b === "width") return { vars: [[`--material-ring-width-${name(rest)}`]], utility: `material-${name(rest)}` };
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

// ---- Text styles --------------------------------------------------------------
// Each type.<group>.<size> token is one style at normal weight. Utilities compose
// it with the weights, and with the mono family for label and body:
//   text-label-14  text-label-14-medium  text-label-14-semibold
//   text-mono-label-14  text-mono-label-14-medium  text-mono-label-14-semibold

export const MONO_GROUPS = ["label", "body"];
const WEIGHTS = ["normal", "medium", "semibold"];

/** Every utility a type token becomes, with what it sets. */
export function typeStyles(token, tokens) {
  const [, group, size] = token.path;
  const v = token.value;
  const base = {
    fontSize: dim(v.fontSize),
    lineHeight: `${Math.round(v.fontSize.value * v.lineHeight)}px`,
    letterSpacing: v.letterSpacing && v.letterSpacing.value !== 0 ? dim(v.letterSpacing) : null,
  };
  const families = MONO_GROUPS.includes(group) ? ["sans", "mono"] : ["sans"];
  return families.flatMap((family) =>
    WEIGHTS.map((weight) => ({
      className: `text-${family === "mono" ? "mono-" : ""}${group}-${size}${weight === "normal" ? "" : `-${weight}`}`,
      family,
      weight,
      fontWeight: String(tokens.get(`font.weight.${weight}`)?.value ?? { normal: 400, medium: 500, semibold: 600 }[weight]),
      ...base,
      // Mono has no tracking: it would break the grid.
      ...(family === "mono" ? { letterSpacing: null } : {}),
    })),
  );
}

/** Sans styles become Tailwind --text-* theme variables; mono ones need @utility to set the family. */
function typeCss(tokens) {
  const theme = [];
  const utilities = [];
  for (const token of tokens.values()) {
    if (token.path[0] !== "type") continue;
    for (const s of typeStyles(token, tokens)) {
      const n = s.className.slice("text-".length);
      if (s.family === "sans") {
        theme.push(`  --text-${n}: ${s.fontSize};`, `  --text-${n}--line-height: ${s.lineHeight};`, `  --text-${n}--font-weight: ${s.fontWeight};`);
        if (s.letterSpacing) theme.push(`  --text-${n}--letter-spacing: ${s.letterSpacing};`);
      } else {
        utilities.push(
          `@utility ${s.className} {\n  font-family: var(--font-mono);\n  font-size: ${s.fontSize};\n  line-height: ${s.lineHeight};\n  font-weight: ${s.fontWeight};\n}`,
        );
      }
    }
  }
  return { theme, utilities };
}

// ---- Whole text styles --------------------------------------------------------------
// Each typography.<group>.<variant> token is one complete style: family, size, line height,
// tracking and weight, and a text transform from $extensions["slash-universe.css"]. It becomes
// Tailwind --text-* variables and one class that sets all of them, the family included:
//   typography-body-medium  typography-number-small (mono)  typography-uppercase-small

/** What a typography token sets, and the class and variables it becomes. */
export function typographyStyle(token, tokens) {
  const v = token.value;
  const n = token.path.slice(1).join("-");
  const family = isRef(token.raw.fontFamily) ? varOf(tokens.get(token.raw.fontFamily.slice(1, -1))) : null;
  return {
    className: `typography-${n}`,
    textVar: `--text-${n}`,
    fontFamily: family ? `var(${family})` : cssFontFamily(v.fontFamily),
    fontSize: dim(v.fontSize),
    lineHeight: `${Math.round(v.fontSize.value * v.lineHeight)}px`,
    // Always set, so a style never inherits the tracking of the one around it.
    letterSpacing: v.letterSpacing ? dim(v.letterSpacing) : "0px",
    fontWeight: String(v.fontWeight),
    textTransform: token.extensions?.["slash-universe.css"]?.textTransform ?? null,
  };
}

function typographyCss(tokens) {
  const theme = [];
  const utilities = [];
  for (const token of tokens.values()) {
    if (token.path[0] !== "typography") continue;
    const s = typographyStyle(token, tokens);
    theme.push(
      `  ${s.textVar}: ${s.fontSize};`,
      `  ${s.textVar}--line-height: ${s.lineHeight};`,
      `  ${s.textVar}--letter-spacing: ${s.letterSpacing};`,
      `  ${s.textVar}--font-weight: ${s.fontWeight};`,
    );
    utilities.push(
      `@utility ${s.className} {\n  font-family: ${s.fontFamily};\n  font-size: var(${s.textVar});\n  line-height: var(${s.textVar}--line-height);\n  letter-spacing: var(${s.textVar}--letter-spacing);\n  font-weight: var(${s.textVar}--font-weight);\n${s.textTransform ? `  text-transform: ${s.textTransform};\n` : ""}}`,
    );
  }
  return { theme, utilities };
}

/**
 * A theme variable's value. Colors that point at the palette become var(),
 * so a theme only has to swap which palette step they point at. Other OKLCH
 * colors get their hex here and their oklch() in the @supports block.
 */
function themeValue(token, tokens, cssVar) {
  if (token.type === "color" && token.aliasOf && tokens.get(token.aliasOf)?.palette) return `var(${paletteVar(token.aliasOf)})`;
  if (token.type === "shadow" && !isRef(token.raw)) return shadowThemeValue(token, tokens, token.path[0] === "material" && cssVar === `--material-${token.path.slice(1).join("-")}-top`);
  return cssValue(token);
}

// ---- Materials ------------------------------------------------------------------
// A material's ring layer (the one pointing at the default ring color) can't live
// in a theme variable: a var() inside a custom property is resolved where that
// property is defined (:root), so a per-element --material-ring would never reach
// it. So the material-* utility writes the ring itself, and the theme variable
// (--material-small) holds only the shadow layers under it, which themes swap.
// Layers listed before the ring in the token, like a bevel, go in --material-small-top,
// which the utility draws over the ring, so a dark bevel can darken a light ring.

const RING_VAR = "--material-ring-default";
/** Where a material's ring layer sits in its token: 0 unless layers are drawn over it. */
function ringIndex(token) {
  const raw = Array.isArray(token.raw) ? token.raw : [token.raw];
  return Math.max(0, raw.findIndex((l) => l?.color === "{color.ring.default}"));
}
const RING_WIDTH_VAR = "--material-ring-width-default";
const varOf = (token) => (token && !token.palette ? tailwindFor(token).vars[0]?.[0] ?? null : null);
const refVar = (value, tokens) => (isRef(value) ? varOf(tokens.get(value.slice(1, -1))) : null);

function shadowLayers(token, tokens) {
  const raw = Array.isArray(token.raw) ? token.raw : [token.raw];
  const resolved = Array.isArray(token.value) ? token.value : [token.value];
  return raw.map((layer, i) => {
    const v = resolved[i];
    const ref = refVar(layer.color, tokens);
    // A spread pointing at the default ring width reads --material-ring-width first (material-thin sets it).
    const spread = refVar(layer.spread, tokens) === RING_WIDTH_VAR ? `var(--material-ring-width, var(${RING_WIDTH_VAR}))` : dim(v.spread);
    const geometry = [v.inset ? "inset" : "", dim(v.offsetX), dim(v.offsetY), dim(v.blur), spread].filter(Boolean).join(" ");
    return { ring: ref === RING_VAR, geometry, color: ref && ref !== RING_VAR ? `var(${ref})` : colorHex(v.color) };
  });
}

/** The theme variable: the layers under the ring, or with top, the layers over it. */
function shadowThemeValue(token, tokens, top = false) {
  const all = shadowLayers(token, tokens);
  const at = Math.max(0, all.findIndex((l) => l.ring));
  const layers = (top ? all.slice(0, at) : all.slice(at)).filter((l) => !l.ring);
  return layers.length ? layers.map((l) => `${l.geometry} ${l.color}`).join(", ") : "0 0 #0000";
}

/** The material-* utility: the ring, resolved on the element, then the theme variable. */
function materialUtility(token, tokens) {
  const n = token.path.slice(1).join("-");
  const rings = shadowLayers(token, tokens)
    .filter((l) => l.ring)
    .map((l) => `${l.geometry} var(--material-ring, var(${RING_VAR}))`);
  const top = ringIndex(token) > 0 ? [`var(--material-${n}-top)`] : [];
  return `@utility material-${n} {\n  box-shadow: ${[...top, ...rings, `var(--material-${n})`].join(", ")};\n}`;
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
      ...(t.path[0] === "type" ? { variants: typeStyles(t, tokens).map((s) => s.className) } : {}),
    };
    for (const [name, theme] of Object.entries(themes)) {
      const o = theme.get(t.id);
      if (o) out.themes[name] = { aliasOf: o.aliasOf, css: cssValue(o), oklch: o.value.colorSpace === "oklch" ? colorModern(o.value) : null };
    }
    return out;
  });
}

/**
 * What tailwind-variants needs to merge this system's classes right. Its merge
 * logic follows tailwind-merge, which would read text-label-14 as a text color
 * (and drop it next to text-primary) and wouldn't know h-control-md or
 * material-popover at all. The components' tv() and cn() extend the merge
 * config with these lists.
 */
export function mergeConfig(tokens) {
  const all = [...tokens.values()].filter((t) => !t.palette);
  const tail = (t) => t.path.slice(1).join("-");
  const namedSpace = (t) => t.path[0] === "space" && !["unit", "scale"].includes(t.path[1]);
  return {
    textStyles: [
      ...all.filter((t) => t.path[0] === "type").flatMap((t) => typeStyles(t, tokens).map((s) => s.className)),
      ...all.filter((t) => t.path[0] === "typography").map((t) => typographyStyle(t, tokens).className),
    ],
    sizes: all.filter((t) => t.path[0] === "size" || namedSpace(t)).map(tail),
    materials: all.filter((t) => t.path[0] === "material").map((t) => `material-${tail(t)}`),
    rings: all.filter((t) => t.path[0] === "color" && t.path[1] === "ring" && t.path[2] !== "default").map((t) => `material-${t.path.slice(2).join("-")}`),
    ringWidths: all.filter((t) => t.path[0] === "ring" && t.path[1] === "width" && t.path[2] !== "default").map((t) => `material-${t.path.slice(2).join("-")}`),
    easings: all.filter((t) => t.path[0] === "motion" && t.path[1] === "easing").map((t) => t.path.slice(2).join("-")),
  };
}

/** The generated stylesheet: palette variables, the Tailwind @theme, OKLCH upgrades and themes. */
export function themeCss(tokens, systemName, themes = {}) {
  const palette = [...tokens.values()].filter((t) => t.palette);
  const themed = [...tokens.values()].filter((t) => !t.palette);

  const type = typeCss(tokens);
  const typography = typographyCss(tokens);
  const themeLines = [
    ...themed.filter((t) => t.path[0] !== "type" && t.path[0] !== "typography").flatMap((t) => tailwindFor(t).vars.map(([cssVar, value]) => `  ${cssVar}: ${value ?? themeValue(t, tokens, cssVar)};`)),
    ...type.theme,
    ...typography.theme,
  ];
  const typographyBlock = typography.utilities.length
    ? `\n\n/* Whole text styles: family, size, line height, tracking and weight in one class. */\n${typography.utilities.join("\n\n")}`
    : "";
  const modernRoot = [
    ...palette.map((t) => `    ${paletteVar(t.id)}: ${colorModern(t.value)};`),
    ...themed.filter((t) => needsModern(t, tokens)).flatMap((t) => tailwindFor(t).vars.map(([v]) => `    ${v}: ${colorModern(t.value)};`)),
  ];

  const themeBlocks = Object.entries(themes).map(([name, theme]) => {
    const lines = [...theme.values()].flatMap((o) => tailwindFor(tokens.get(o.id)).vars.map(([v]) => `  ${v}: ${themeValue(o, tokens, v)};`));
    const modern = [...theme.values()].filter((o) => needsModern(o, tokens)).flatMap((o) => tailwindFor(tokens.get(o.id)).vars.map(([v]) => `    ${v}: ${colorModern(o.value)};`));
    const scheme =
      (name === "dark" || name === "light" ? `  color-scheme: ${name};\n` : "") +
      // So text inside a themed subtree picks up the theme without its own class.
      (themed.some((t) => tailwindFor(t).vars.some(([v]) => v === "--text-color-primary")) ? "  color: var(--text-color-primary);\n" : "");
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
  --font-weight-*: initial;
  --text-*: initial;
  --leading-*: initial;
  --tracking-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  --inset-shadow-*: initial;
  --drop-shadow-*: initial;
  --ease-*: initial;

${themeLines.join("\n")}
}

/* Mono text styles: they set the family too, so they can't be plain --text-* variables. */
${type.utilities.join("\n\n")}${typographyBlock}

/* Materials: a transparent ring plus shadows, as one box-shadow. Themes swap the variable. */
${themed
  .filter((t) => t.path[0] === "material")
  .map((t) => materialUtility(t, tokens))
  .join("\n\n")}

/* Ring color for one element only: it doesn't inherit, so an alert's ring never leaks onto what's inside it. */
@property --material-ring {
  syntax: "*";
  inherits: false;
}

/* Status rings: put one next to a material, like material-small material-info. */
${themed
  .filter((t) => t.path[0] === "color" && t.path[1] === "ring" && t.path[2] !== "default")
  .map((t) => `@utility material-${t.path.slice(2).join("-")} {\n  --material-ring: var(--material-ring-${t.path.slice(2).join("-")});\n}`)
  .join("\n\n")}

/* Ring width for one element only, like the ring color. */
@property --material-ring-width {
  syntax: "*";
  inherits: false;
}

/* Ring widths: put one next to a material, like material-small material-thin. */
${themed
  .filter((t) => t.path[0] === "ring" && t.path[1] === "width" && t.path[2] !== "default")
  .map((t) => `@utility material-${t.path.slice(2).join("-")} {\n  --material-ring-width: var(--material-ring-width-${t.path.slice(2).join("-")});\n}`)
  .join("\n\n")}

/* OKLCH wherever the browser supports it. */
@supports (color: oklch(0 0 0)) {
  :root {
${modernRoot.join("\n")}
  }
}

${themeBlocks.join("\n")}`;
}
