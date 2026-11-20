// Reads a system's DTCG token files, resolves references, and maps each token
// to the Tailwind CSS 4 theme variable and utility it becomes.
// Used by scripts/build-system.mjs (writes theme.css) and scripts/ds-check.mjs.

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

/** Load every *.tokens.json in a system's manifest/tokens folder. */
export function loadTokens(systemDir) {
  const dir = join(systemDir, "manifest", "tokens");
  const files = readdirSync(dir).filter((f) => f.endsWith(".tokens.json")).sort();
  const tokens = new Map(); // path -> token
  for (const file of files) {
    const json = JSON.parse(readFileSync(join(dir, file), "utf8"));
    walk(json, [], undefined, (path, node, inheritedType) => {
      const id = path.join(".");
      if (tokens.has(id)) throw new Error(`Token ${id} is defined twice (second time in ${file})`);
      tokens.set(id, {
        id,
        path,
        type: node.$type ?? inheritedType,
        raw: node.$value,
        description: node.$description ?? null,
        file: relative(systemDir, join(dir, file)),
        pointer: "#/" + path.map(escapePointer).join("/"),
      });
    });
  }
  for (const token of tokens.values()) {
    if (!token.type) throw new Error(`Token ${token.id} has no $type`);
    token.value = resolve(token.raw, tokens, [token.id]);
    token.aliasOf = isRef(token.raw) ? token.raw.slice(1, -1) : null;
  }
  return tokens;
}

function walk(node, path, inheritedType, visit) {
  const type = node.$type ?? inheritedType;
  if ("$value" in node) {
    visit(path, node, type);
    return;
  }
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
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, tokens, chain)]));
  }
  return value;
}

// ---- CSS values -----------------------------------------------------------

const dim = (d) => `${d.value}${d.unit}`;

export function cssColor(c) {
  const hex = c.hex ?? "#" + c.components.map((n) => Math.round(n * 255).toString(16).padStart(2, "0")).join("");
  if (c.alpha === undefined || c.alpha === 1) return hex.toLowerCase();
  const a = Math.round(c.alpha * 255).toString(16).padStart(2, "0");
  return (hex + a).toLowerCase();
}

function cssShadow(s) {
  const layers = Array.isArray(s) ? s : [s];
  return layers
    .map((l) => [l.inset ? "inset" : "", dim(l.offsetX), dim(l.offsetY), dim(l.blur), dim(l.spread), cssColor(l.color)].filter(Boolean).join(" "))
    .join(", ");
}

const cssFontFamily = (f) =>
  (Array.isArray(f) ? f : [f]).map((n) => (/^[a-z-]+$/.test(n) ? n : `"${n}"`)).join(", ");

export function cssValue(token) {
  const v = token.value;
  switch (token.type) {
    case "color": return cssColor(v);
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

// ---- Tailwind mapping -----------------------------------------------------
// Each rule maps a token path to the theme variable(s) it writes and the
// utility people and Claude use. Tokens no rule matches stay out of the theme
// (the palettes, which components never use directly).

const sizeUtility = (rest) => {
  const group = rest[0];
  if (["icon", "avatar", "tile"].includes(group)) return "size";
  if (["sidebar", "panel", "popover", "dialog"].includes(group)) return "w";
  return "h";
};

export function tailwindFor(token) {
  const p = token.path;
  const [a, b, ...rest] = p;
  const name = (parts) => parts.join("-");

  if (a === "color" && b === "bg") return { vars: [[`--background-color-${name(rest)}`]], utility: `bg-${name(rest)}` };
  if (a === "color" && b === "text") return { vars: [[`--text-color-${name(rest)}`]], utility: `text-${name(rest)}` };
  if (a === "color" && b === "border") return { vars: [[`--border-color-${name(rest)}`]], utility: `border-${name(rest)}` };
  if (a === "color" && b === "status") {
    const [status, variant] = rest;
    const n = variant === "solid" ? status : `${status}-${variant}`;
    const prefix = variant === "ink" || variant === "icon" || status === "danger" ? "text" : "bg";
    return { vars: [[`--color-${n}`]], utility: `${prefix}-${n}` };
  }
  if (a === "color" && b === "focus") return { vars: [["--color-focus"]], utility: "outline-focus" };
  if (a === "color" && b === "selection") return { vars: [["--color-selection"]], utility: "::selection (automatic)" };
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
    return { vars: [[`--spacing-${n}`]], utility: `${sizeUtility([b, ...rest])}-${n}` };
  }
  if (a === "radius") return { vars: [[`--radius-${name([b, ...rest])}`]], utility: `rounded-${name([b, ...rest])}` };
  if (a === "shadow") return { vars: [[`--shadow-${name([b, ...rest])}`]], utility: `shadow-${name([b, ...rest])}` };
  if (a === "motion" && b === "duration") {
    const n = name(rest);
    return {
      vars: [[`--duration-${n}`], ...(n === "fast" ? [["--default-transition-duration"]] : [])],
      utility: n === "fast" ? "transition (default)" : `duration-(--duration-${n})`,
    };
  }
  if (a === "motion" && b === "easing") {
    const n = name(rest);
    return {
      vars: [[`--ease-${n}`], ...(n === "standard" ? [["--default-transition-timing-function"]] : [])],
      utility: `ease-${n}`,
    };
  }
  return { vars: [], utility: null };
}

/** The flat, resolved list the app reads to show tokens. */
export function flatten(tokens) {
  return [...tokens.values()].map((t) => {
    const tw = tailwindFor(t);
    return {
      id: t.id,
      type: t.type,
      description: t.description,
      aliasOf: t.aliasOf,
      css: cssValue(t),
      value: t.value,
      cssVar: tw.vars[0]?.[0] ?? null,
      utility: tw.utility,
      source: `${t.file}${t.pointer}`,
    };
  });
}

/** The Tailwind @theme block. */
export function themeCss(tokens, systemName) {
  const lines = [];
  for (const t of tokens.values()) {
    const tw = tailwindFor(t);
    for (const [cssVar, value] of tw.vars) lines.push(`  ${cssVar}: ${value ?? cssValue(t)};`);
  }
  return `/* ${systemName} theme. Generated from manifest/tokens by scripts/build-system.mjs. Do not edit by hand: change the DTCG files and run pnpm ds:build. */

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

${lines.join("\n")}
}
`;
}
