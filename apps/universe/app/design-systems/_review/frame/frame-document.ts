// The script inside a system's frame. It runs in the document components/frames/frame-document.ts
// builds (systemDocument): a sandboxed frame with no origin of its own, whose import map holds
// signed links to one published version, React, and the Phosphor icons the page's trees name. It
// renders what the page sends it (a tree per item, see tree.ts) and reports its height, so the
// canvas fits it. The page talks to it only by postMessage.

/** The renderer, as the frame's inline module. */
export function systemRenderer() {
  return `
import { createElement, Fragment } from "react";
import { createRoot } from "react-dom/client";
import * as system from "system";

// Icons by name, each loaded once, from its own module in the import map.
const icons = {};
const loading = new Map();
const loadIcon = (name) => {
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) return Promise.resolve();
  if (!loading.has(name)) {
    loading.set(
      name,
      import("@phosphor-icons/react/icons/" + name)
        .then((m) => { icons[name] = m[name] || m[name + "Icon"]; })
        .catch(() => {}),
    );
  }
  return loading.get(name);
};
/** Every icon a tree names: Icon.X elements and icon("X") props. */
function iconNames(v, out) {
  if (Array.isArray(v)) v.forEach((x) => iconNames(x, out));
  else if (v && typeof v === "object") {
    if (typeof v.$icon === "string") out.add(v.$icon);
    if (typeof v.c === "string" && v.c.startsWith("Icon.")) out.add(v.c.slice(5));
    Object.values(v).forEach((x) => iconNames(x, out));
  }
  return out;
}

const lookup = (name) =>
  name.startsWith("Icon.") ? icons[name.slice(5)] : name.split(".").reduce((o, k) => (o == null ? o : o[k]), system);
const noIcon = () => null;
const isElement = (v) => v && typeof v === "object" && !Array.isArray(v) && typeof v.c === "string";

function prop(v) {
  if (Array.isArray(v)) return v.map(prop);
  if (v && typeof v === "object") {
    // An icon that didn't load draws nothing, rather than handing a component an undefined type.
    if (typeof v.$icon === "string") return icons[v.$icon] || noIcon;
    if (typeof v.$wait === "number") return () => new Promise((done) => setTimeout(done, v.$wait));
    if (v.$noop) return () => {};
    if (isElement(v)) return el(v);
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, prop(x)]));
  }
  return v;
}

function el(node, key) {
  if (node == null || node === false || node === true) return null;
  if (typeof node !== "object") return node;
  if (Array.isArray(node)) return node.map((n, i) => el(n, i));
  const type = /^[a-z]/.test(node.c) ? node.c : lookup(node.c);
  if (!type) return createElement("span", { key, style: { color: "#c53030", font: "12px ui-monospace" } }, "No " + node.c + " in this version");
  const props = { key };
  for (const [k, v] of Object.entries(node.p || {})) props[k] = prop(v);
  return createElement(type, props, ...(node.k || []).map((n, i) => el(n, i)));
}

const rootEl = document.getElementById("root");
const root = createRoot(rootEl);

// The last render wins: a playground sends one per change, and icons load in between.
let latest = 0;
async function render(message) {
  const run = ++latest;
  await Promise.all([...iconNames(message.items, new Set())].map(loadIcon));
  if (run === latest) draw(message);
}

function draw({ items, layout, theme }) {
  if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  rootEl.className = layout === "fill" ? "fill" : "row";
  root.render(
    items.map((item, i) =>
      layout === "fill"
        ? createElement(Fragment, { key: i }, el(item.tree))
        : createElement(
            "figure",
            { key: i, "data-width": item.width ? "" : undefined, style: item.width ? { width: item.width + "px" } : undefined },
            createElement("div", { className: "thing" }, el(item.tree)),
            item.caption ? createElement("figcaption", null, item.caption) : null,
          ),
    ),
  );
}

addEventListener("message", (event) => {
  if (event.source !== parent || !event.data) return;
  if (event.data.type === "render") render(event.data);
  // While the frame covers the window, what's drawn stays where it was on the page.
  if (event.data.type === "place") {
    const at = event.data.at;
    rootEl.style.position = at ? "absolute" : "";
    rootEl.style.top = at ? at.top + "px" : "";
    rootEl.style.left = at ? at.left + "px" : "";
    rootEl.style.width = at ? at.width + "px" : "";
    rootEl.style.boxSizing = at ? "border-box" : "";
  }
});

const report = () => parent.postMessage({ source: "system", type: "size", height: Math.ceil(rootEl.getBoundingClientRect().height) }, "*");
new ResizeObserver(report).observe(rootEl);
// A modal's blanket (data-overlay, from a dialog or a drawer) is up, or toasts are showing: the page
// lets the frame cover the window until they're gone, so they open over the whole page, as in an app,
// not just the canvas. Toasts have no blanket, so the page under them can't be clicked while they
// show: a click outside them hides them and gives the page back.
let overlay = false;
let toastCount = 0;
const toastViewport = () => document.querySelector("[data-slot=toast-viewport]");
const toastsShowing = () => {
  const viewport = toastViewport();
  return Boolean(viewport && viewport.childElementCount > 0 && !document.body.hasAttribute("data-toasts-hidden"));
};
const sync = () => {
  const count = toastViewport()?.childElementCount ?? 0;
  // A new toast shows the toasts again after a click outside hid them.
  if (count > toastCount) document.body.removeAttribute("data-toasts-hidden");
  if (count === 0) document.body.removeAttribute("data-toasts-hidden");
  toastCount = count;
  const open = Boolean(document.querySelector("[data-overlay]")) || toastsShowing();
  if (open !== overlay) parent.postMessage({ source: "system", type: "overlay", open: (overlay = open) }, "*");
};
new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-toasts-hidden"] });
// Toasts only, no modal: a press outside them and outside what's drawn hides them.
addEventListener(
  "pointerdown",
  (event) => {
    if (!toastsShowing() || document.querySelector("[data-overlay]")) return;
    const target = event.target;
    if (target instanceof Element && (target.closest("[data-slot=toast-viewport]") || target.closest("figure > .thing > *, #root.fill > *"))) return;
    document.body.setAttribute("data-toasts-hidden", "");
  },
  true,
);
parent.postMessage({ source: "system", type: "ready" }, "*");
`;
}

/** The frame's own layout: things in a row, 24px apart, wrapping, in the middle, captions along the bottom. 8px around
 * the row leaves room for what sticks out of a thing, like an avatar's top badge with its halo. */
export const SYSTEM_FRAME_CSS = `
  html, body { margin: 0; background: transparent !important; }
  body[data-toasts-hidden] [data-slot=toast-viewport] { visibility: hidden; }
  body { overflow: hidden; }
  #root.row { display: flex; flex-wrap: wrap; align-items: stretch; justify-content: center; gap: 24px; padding: 8px; }
  #root.fill { display: block; padding: 0; }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; max-width: 100%; }
  figure > .thing { display: flex; flex: 1; align-items: center; justify-content: center; align-self: stretch; }
  figure > .thing > * { max-width: 100%; }
  figure[data-width] > .thing { align-items: flex-start; }
  figure[data-width] > .thing > * { width: 100%; }
  figcaption { font: 12px/16px ui-monospace, SFMono-Regular, Menlo, monospace; color: #737373; }
  [data-theme="dark"] figcaption { color: #8c8c8c; }
`;

/** Every icon name a list of trees uses, so the frame's import map can list them. */
export function treeIcons(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((x) => treeIcons(x, out));
  else if (value && typeof value === "object") {
    const v = value as { $icon?: unknown; c?: unknown };
    if (typeof v.$icon === "string") out.add(v.$icon);
    if (typeof v.c === "string" && v.c.startsWith("Icon.")) out.add(v.c.slice(5));
    Object.values(value).forEach((x) => treeIcons(x, out));
  }
  return out;
}
