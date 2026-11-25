// The document inside a system's frame, as srcdoc. It loads one published version, runtime.js and
// styles.css, the way a prototype will: React comes from the import map, the system's components
// from its runtime, and each Phosphor icon a tree names from its own small module (Phosphor's index
// is 1,500 modules). Then it renders what the page sends it (a tree per item, see tree.ts) and
// reports its height, so the canvas fits it.
//
// The page talks to the frame only by postMessage. For now the frame shares the app's origin (see
// system-frame.tsx); slice 3's prototype frame swaps the links for short-lived Blob ones, drops
// allow-same-origin, and adds a strict CSP.

const REACT = "19.3.1";
const PHOSPHOR = "2.1.10";

/** The frame's whole document, for a version folder at `base` (an absolute URL). */
export function frameDocument(base: string) {
  const imports = {
    react: `https://esm.sh/react@${REACT}`,
    "react/jsx-runtime": `https://esm.sh/react@${REACT}/jsx-runtime`,
    "react-dom": `https://esm.sh/react-dom@${REACT}?external=react`,
    "react-dom/client": `https://esm.sh/react-dom@${REACT}/client?external=react`,
    system: `${base}/runtime.js`,
  };
  const iconBase = `https://esm.sh/@phosphor-icons/react@${PHOSPHOR}/dist/csr/`;
  return `<!doctype html>
<html><head><meta charset="utf-8">
<script type="importmap">${JSON.stringify({ imports })}</script>
<link rel="stylesheet" href="${base}/styles.css">
<style>
  html, body { margin: 0; background: transparent !important; }
  body { overflow: hidden; }
  /* Things on a canvas: in a row, 24px apart, wrapping, in the middle, captions along the bottom. */
  #root.row { display: flex; flex-wrap: wrap; align-items: stretch; justify-content: center; gap: 24px; padding: 4px; }
  #root.fill { display: block; padding: 0; }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; max-width: 100%; }
  figure > .thing { display: flex; flex: 1; align-items: center; justify-content: center; align-self: stretch; }
  figure > .thing > * { max-width: 100%; }
  figure[data-width] > .thing > * { width: 100%; }
  figcaption { font: 12px/16px ui-monospace, SFMono-Regular, Menlo, monospace; color: #737373; }
  [data-theme="dark"] figcaption { color: #8c8c8c; }
</style>
</head><body><div id="root" class="row"></div>
<script type="module" onerror="parent.postMessage({ type: 'error', message: 'load' }, '*')">
import { createElement, Fragment } from "react";
import { createRoot } from "react-dom/client";
import * as system from "system";

// Icons by name, each loaded once, from its own module.
const icons = {};
const loading = new Map();
const loadIcon = (name) => {
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) return Promise.resolve();
  if (!loading.has(name)) {
    loading.set(
      name,
      import(${JSON.stringify(iconBase)} + name + "?external=react,react-dom")
        .then((m) => { icons[name] = m[name] || m[name + "Icon"] || m.default; })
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
const isElement = (v) => v && typeof v === "object" && !Array.isArray(v) && typeof v.c === "string";

function prop(v) {
  if (Array.isArray(v)) return v.map(prop);
  if (v && typeof v === "object") {
    if (typeof v.$icon === "string") return icons[v.$icon];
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
});

const report = () => parent.postMessage({ type: "size", height: Math.ceil(rootEl.getBoundingClientRect().height) }, "*");
new ResizeObserver(report).observe(rootEl);
parent.postMessage({ type: "ready" }, "*");
</script></body></html>`;
}
