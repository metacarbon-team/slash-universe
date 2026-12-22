// The documents inside sandboxed frames, as srcdoc. A frame runs code the app didn't write: a
// prototype's, or a system's examples. So it gets no origin of its own (sandbox without
// allow-same-origin: no cookies, no storage, no reach into the app), and a content security policy
// that lets it load exactly the signed links it was given and nothing else: no fetch, no forms, no
// other scripts. Inline scripts run only with this document's nonce.
//
// Everything it learns goes to the page by postMessage, as { source: "prototype", type, … }.

/** What a server action gives a frame: signed links, by what they are. */
export type FrameLinks = {
  imports: Record<string, string>;
  stylesheet: string;
  fontFaces: string;
  fonts: string[];
};

/** Off Vercel, links are paths on the app; a frame with no origin needs them absolute. */
function absolute(link: string) {
  return typeof window === "undefined" ? link : new URL(link, window.location.origin).href;
}

/** A link as a policy source: its origin and path, without the signature. */
function source(link: string) {
  if (link.startsWith("/")) return link.split("?")[0];
  const url = new URL(link);
  return `${url.origin}${url.pathname}`;
}

function absoluteLinks(links: FrameLinks): FrameLinks {
  return {
    imports: Object.fromEntries(Object.entries(links.imports).map(([k, v]) => [k, absolute(v)])),
    stylesheet: absolute(links.stylesheet),
    fontFaces: links.fontFaces.replace(/url\("([^"]+)"\)/g, (_m, url: string) => `url(${JSON.stringify(absolute(url))})`),
    fonts: links.fonts.map(absolute),
  };
}

function policy(links: FrameLinks, nonce: string) {
  const scripts = [...new Set(Object.values(links.imports).map(source))];
  return [
    "default-src 'none'",
    `script-src 'nonce-${nonce}' ${scripts.join(" ")}`,
    `style-src 'unsafe-inline' ${source(links.stylesheet)}`,
    `font-src ${[...new Set(links.fonts.map(source))].join(" ") || "'none'"}`,
    "img-src data: blob:",
    "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
    "media-src 'none'",
    "object-src 'none'",
    "manifest-src 'none'",
  ].join("; ");
}

/** Text safe inside an inline <script>. */
const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/** The first script: config for the kit, and reports of anything that fails, from the very start. */
function reporter(config: unknown) {
  return `window.__PROTOTYPE__ = ${scriptJson(config)};
(function () {
  var sent = 0;
  function report(phase, message) {
    if (++sent > 25) return;
    parent.postMessage({ source: "prototype", type: "error", phase: phase, file: null, message: String(message).slice(0, 600) }, "*");
  }
  addEventListener("error", function (event) {
    var target = event.target;
    if (target && target !== window && target.tagName) {
      var link = (target.src || target.href || "").split("?")[0];
      report("load", "Couldn't load " + (link || "a " + target.tagName.toLowerCase()));
      return;
    }
    var error = event.error;
    report("runtime", error && error.message ? error.message : event.message);
  }, true);
  addEventListener("unhandledrejection", function (event) {
    var reason = event.reason;
    report("runtime", reason && reason.message ? reason.message : reason);
  });
})();`;
}

function head(links: FrameLinks, nonce: string, css: string, config: unknown) {
  return `<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy(links, nonce))}">
<script nonce="${nonce}">${reporter(config)}</script>
<script type="importmap" nonce="${nonce}">${scriptJson({ imports: links.imports })}</script>
<link rel="stylesheet" href="${escapeAttribute(links.stylesheet)}">
<style>${links.fontFaces}</style>
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`;
}

export type ControlValues = Record<string, string | boolean>;

/** What the kit starts with: its own BootConfig (packages/prototype-kit/src/boot.tsx). */
export type BootConfig = {
  files: string[];
  mode: "prototype" | "step";
  flow?: string;
  step?: string;
  controls?: ControlValues;
  measure?: { parts: string[]; all: boolean };
};

export type FrameTheme = "light" | "dark";

/**
 * The page's theme: data-theme on <html>, which the systems' tokens follow. It starts as built and
 * changes when the page says { source: "universe", type: "theme", theme }, so the prototype keeps
 * its place. Only the parent page is heard.
 */
function themeScript(theme: FrameTheme) {
  return `(function () {
  var root = document.documentElement;
  function set(theme) { root.setAttribute("data-theme", theme); root.style.colorScheme = theme; }
  set(${scriptJson(theme)});
  addEventListener("message", function (event) {
    var m = event.data;
    if (event.source !== parent || !m || m.source !== "universe" || m.type !== "theme") return;
    if (m.theme === "light" || m.theme === "dark") set(m.theme);
  });
})();`;
}

/**
 * Escape in the page, when nothing in it took it: no menu, dialog or list open and not prevented. It
 * goes to the page that holds the frame, which presses it there too, so full screen leaves.
 */
const ESCAPE = `(function () {
  var open = false;
  addEventListener("keydown", function (event) {
    if (event.key === "Escape") open = !!document.querySelector('[data-open], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [aria-expanded="true"]');
  }, true);
  addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || event.defaultPrevented || open) return;
    parent.postMessage({ source: "prototype", type: "escape" }, "*");
  });
})();`;

/**
 * One component on its own, on a components page: the screen's component sits in the middle of the
 * window, with room around it, as on a stage. Auto margins, not centering, so a component taller
 * than the window scrolls from its top instead of being cut off there.
 */
const STAGE = "#root { display: flex; padding: 32px; box-sizing: border-box; } #root > * { margin: auto; max-width: 100%; }";

/**
 * A playground's slot, in place of the stage: a box in the middle of the window, as wide as --slot,
 * that the component fills. The page sets the width, so every component can be seen at any width
 * and none wires that up itself. The transform makes the slot what `fixed` is measured from, so a
 * screen that is `fixed inset-0` fills the slot, not the window; it isn't clipped there, so menus
 * and shadows go past it. A lone button or link keeps its own width.
 *
 * A dialog or drawer opens in a portal, outside #root. Its backdrop there has data-overlay, so that
 * portal is the slot's box too, and what's in it fills the slot. Menus and popovers have none, and
 * place themselves by what opened them.
 */
const SLOT = [
  "body { display: flow-root; }",
  "#root { display: grid; align-content: safe center; box-sizing: border-box; width: var(--slot); min-height: calc(100% - var(--slot-top) - var(--slot-bottom)); margin: var(--slot-top) auto var(--slot-bottom); transform: translateX(0); }",
  "#root > * { width: 100%; margin-block: auto; justify-self: center; }",
  "#root > :is(button, a, span, svg, img) { width: auto; }",
  "#root > .fixed.inset-0 { margin: 0; overflow: visible !important; }",
  "body > :has(> [data-overlay]) { position: fixed; z-index: 50; top: var(--slot-top); bottom: var(--slot-bottom); left: calc(50% - var(--slot) / 2); width: var(--slot); transform: translateX(0); }",
].join(" ");

/** A slot's width, and the room kept clear over and under it, in px. */
export type FrameSlotBox = { width: number; top: number; bottom: number };

/** The slot's box: set at the start, then by { source: "universe", type: "slot", box } from the page. */
function slotScript(box: FrameSlotBox) {
  return `(function () {
  var root = document.documentElement;
  function put(name, px) { if (typeof px === "number" && isFinite(px)) root.style.setProperty(name, px + "px"); }
  function set(box) { put("--slot", box.width); put("--slot-top", box.top); put("--slot-bottom", box.bottom); }
  set(${scriptJson(box)});
  addEventListener("message", function (event) {
    var m = event.data;
    if (event.source !== parent || !m || m.source !== "universe" || m.type !== "slot" || !m.box) return;
    set(m.box);
  });
})();`;
}

/** On a spec page the dots behind the component are the page's own, so the frame has no ground. */
const CLEAR = "html, body { background: transparent !important; }";

/** A prototype's frame: the kit boots the draft's files. With `stage`, it shows one component, centered, or in a slot that it fills; with `clear`, on whatever is behind the frame. */
export function prototypeDocument(raw: FrameLinks & { css: string; files: string[] }, start: Omit<BootConfig, "files">, nonce: string, theme: FrameTheme = "light", stage: boolean | { slot: FrameSlotBox } = false, clear = false) {
  const slot = typeof stage === "object" ? stage.slot : null;
  const links = absoluteLinks(raw);
  const boot: BootConfig = { ...start, files: raw.files };
  return `<!doctype html>
<html><head>
${head(links, nonce, raw.css, { seed: 865 })}
<script nonce="${nonce}">${themeScript(theme)}${ESCAPE}${slot === null ? "" : slotScript(slot)}</script>
<style>html, body { margin: 0; height: 100%; } #root { min-height: 100%; }${slot !== null ? ` ${SLOT}` : stage ? ` ${STAGE}` : ""}${clear ? ` ${CLEAR}` : ""}</style>
</head><body><div id="root"></div>
<script type="module" nonce="${nonce}">
import { boot } from "@slash-universe/prototype-kit";
boot(${scriptJson(boot)}).catch(function (error) {
  parent.postMessage({ source: "prototype", type: "error", phase: "load", file: null, message: String(error && error.message || error) }, "*");
});
</script>
</body></html>`;
}

/** The design system space's frame: a system's runtime, and a small renderer for trees of its components. */
export function systemDocument(raw: FrameLinks, renderer: string, css: string, nonce: string) {
  const links = absoluteLinks(raw);
  return `<!doctype html>
<html><head>
${head(links, nonce, css, {})}
</head><body><div id="root" class="row"></div>
<script type="module" nonce="${nonce}">${renderer}</script>
</body></html>`;
}

/** A fresh nonce per document. */
export function newNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/[^A-Za-z0-9]/g, "");
}
