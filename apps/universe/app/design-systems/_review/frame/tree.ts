// What a frame renders: a system's components as plain data, so it can cross into a sandboxed
// frame by postMessage, and turn into the JSX the canvas's code footer shows.
//
//   h("Button", { variant: "solid-cta" }, h("Button.Icon", { icon: icon("Check") }), "Approve")
//
// A name is a runtime export ("Button", "Panel.Header"), a Phosphor icon ("Icon.Check"), or an
// HTML element ("div"). Props are data; an icon passed as a component is icon("Check"), an element
// passed as a prop is another h(), and a handler is wait(ms) (returns a promise that settles after
// ms, like a save) or noop().

export type Tree = string | number | null | undefined | false | TreeElement | Tree[];
export type TreeElement = { c: string; p?: Record<string, PropValue>; k?: Tree[] };
export type PropValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | TreeElement
  | { $icon: string }
  | { $wait: number }
  | { $noop: true }
  | PropValue[]
  | { [key: string]: PropValue };

export const h = (c: string, p?: Record<string, PropValue> | null, ...k: Tree[]): TreeElement => ({ c, ...(p ? { p } : {}), ...(k.length ? { k } : {}) });
export const icon = (name: string) => ({ $icon: name });
export const wait = (ms: number) => ({ $wait: ms });
export const noop = () => ({ $noop: true as const });

/** One thing on a canvas, with its caption, like the variant it shows. */
export type FrameItem = { caption?: string; tree: Tree; /** A fixed width in px, for things that fill their space, like an input. */ width?: number };

// ---- JSX, for the code footer ----------------------------------------------------------------

const isElement = (v: unknown): v is TreeElement => typeof v === "object" && v !== null && !Array.isArray(v) && typeof (v as TreeElement).c === "string";
const displayName = (c: string) => (c.startsWith("Icon.") ? c.slice(5) : c);

function propJsx(name: string, v: PropValue): string | null {
  if (v === undefined || v === null) return null;
  if (v === true) return name;
  // A frame loads images only from data: URLs (its policy), so mock photos come as one; the code reads as a variable.
  if (typeof v === "string" && v.startsWith("data:")) return `${name}={photoUrl}`;
  if (typeof v === "string") return /["\n]/.test(v) ? `${name}={${JSON.stringify(v)}}` : `${name}="${v}"`;
  if (typeof v === "number" || v === false) return `${name}={${v}}`;
  if (isElement(v)) return `${name}={${toJsx(v)}}`;
  if (Array.isArray(v)) return v.some((x) => isElement(x)) ? `${name}={[…]}` : `${name}={${objectJsx(v)}}`;
  if ("$icon" in v) return `${name}={${v.$icon}}`;
  if ("$wait" in v) return `${name}={() => save()}`;
  if ("$noop" in v) return `${name}={() => open(row)}`;
  return `${name}={${objectJsx(v)}}`;
}

// An object prop, like a badge, as a JS literal: icons by name, strings quoted.
function objectJsx(v: PropValue): string {
  if (v === null || v === undefined) return String(v);
  if (typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(objectJsx).join(", ")}]`;
  if (isElement(v)) return toJsx(v);
  if ("$icon" in v) return String(v.$icon);
  const entries = Object.entries(v).filter(([, x]) => x !== undefined);
  return `{ ${entries.map(([k, x]) => `${k}: ${objectJsx(x as PropValue)}`).join(", ")} }`;
}

/** A tree as JSX, indented two spaces a level; short single children stay on one line. */
export function toJsx(tree: Tree, indent = ""): string {
  if (tree === null || tree === undefined || tree === false) return "";
  if (typeof tree === "string" || typeof tree === "number") return String(tree);
  if (Array.isArray(tree)) return tree.map((t) => toJsx(t, indent)).filter(Boolean).join(`\n${indent}`);
  const name = displayName(tree.c);
  const props = Object.entries(tree.p ?? {})
    .filter(([k]) => k !== "key")
    .map(([k, v]) => propJsx(k, v))
    .filter(Boolean)
    .join(" ");
  const open = props ? `<${name} ${props}` : `<${name}`;
  const kids = (tree.k ?? []).filter((k) => k !== null && k !== undefined && k !== false);
  if (!kids.length) return `${open} />`;
  if (kids.length === 1 && (typeof kids[0] === "string" || typeof kids[0] === "number") && String(kids[0]).length <= 40) return `${open}>${kids[0]}</${name}>`;
  const inner = indent + "  ";
  return `${open}>\n${kids.map((k) => inner + toJsx(k, inner)).join("\n")}\n${indent}</${name}>`;
}

/** Every item on a canvas as JSX, one after another. */
export const itemsJsx = (items: FrameItem[]) => items.map((i) => toJsx(i.tree)).join("\n");
