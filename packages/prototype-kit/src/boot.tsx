// The Prototype entry. The app generates a call to boot() inside each frame with the draft's file
// list; boot loads every screen, flow and mock, wires them together and renders the first step.
// Everything it learns goes to the page that holds the frame, by postMessage: load and render
// errors, the flows and their steps, where a playing Prototype has got to.
//
// Two modes:
//   prototype   plays the whole flow from a step; the ▶ follows the person's clicks
//   step        one step's screen at its scenario; it can't leave that screen

import { createElement, Fragment, useEffect, useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { isFlow, type Flow, type Step } from "./flow";
import { installFetch, isHandler, type Handler } from "./http";
import { Problem, ScreenBoundary, useRoute } from "./react";
import { isScenario } from "./scenario";
import { session, type ControlValues } from "./session";

export type BootConfig = {
  /** Every draft file, like screens/action-center/List.tsx; blocks load through the screens that use them. */
  files: string[];
  mode: "prototype" | "step";
  /** The flow file and step key to start at (prototype) or to show (step). */
  flow?: string;
  step?: string;
  /** A component's playground settings to start with, by prop: useControls() reads them. */
  controls?: ControlValues;
  /**
   * The parts to measure for a spec's anatomy, by the data-part they're marked with. With `all`,
   * one that isn't on the page is an error; without, the state just doesn't have it.
   */
  measure?: { parts: string[]; all: boolean };
};

/** Where a part is, in the frame's own px. */
type PartBox = { part: string; x: number; y: number; width: number; height: number };

type Message =
  | { type: "ready"; route: string; flow: string | null; step: string | null }
  | { type: "error"; phase: "load" | "render" | "runtime"; file: string | null; message: string }
  | { type: "flows"; flows: { file: string; title: string; steps: { key: string; title: string; route: string; viewAs: string | null; note?: string }[] }[] }
  | { type: "parts"; parts: PartBox[] }
  | { type: "step"; flow: string; step: string }
  | { type: "route"; path: string }
  | { type: "blocked"; to: string }
  | { type: "miss"; method: string; path: string }
  | { type: "zoom"; deltaY: number; deltaMode: number; x: number; y: number }
  | { type: "space"; down: boolean }
  | { type: "pan"; dx: number; dy: number };

let sent = 0;
function report(message: Message) {
  // A runaway screen can throw on every render; the page doesn't need more than this.
  if (message.type === "error" && ++sent > 25) return;
  parent.postMessage({ source: "prototype", ...message }, "*");
}

function errorText(error: unknown) {
  if (error instanceof Error) return error.message || error.name;
  return String(error);
}

type Loaded = { file: string; module: Record<string, unknown> };

async function load(files: string[]) {
  const wanted = files.filter((f) => /^(screens|flows|mocks)\//.test(f));
  const results = await Promise.allSettled(wanted.map((file) => import(/* @vite-ignore */ `@draft/${file}`) as Promise<Record<string, unknown>>));
  const loaded: Loaded[] = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") loaded.push({ file: wanted[i], module: result.value });
    else report({ type: "error", phase: "load", file: wanted[i], message: errorText(result.reason) });
  });
  return loaded;
}

const baseName = (file: string) => file.replace(/^[a-z]+\//, "").replace(/\.(tsx?|jsx?)$/, "");

function collect(loaded: Loaded[]) {
  const handlers: Handler[] = [];
  const screens: { pattern: string; file: string; component: unknown }[] = [];
  const flows: { file: string; flow: Flow }[] = [];

  for (const { file, module } of loaded) {
    // Name the scenarios a file exports by their export, like requests.pending.
    for (const [name, value] of Object.entries(module)) {
      if (isScenario(value) && !value.name) value.name = `${baseName(file)}.${name}`;
    }
    if (file.startsWith("mocks/")) {
      const list = module.handlers;
      if (list !== undefined) {
        if (!Array.isArray(list) || !list.every(isHandler)) report({ type: "error", phase: "load", file, message: "export const handlers must be a list of http.get(…), http.post(…)…" });
        else handlers.push(...list);
      }
    } else if (file.startsWith("flows/")) {
      if (isFlow(module.default)) flows.push({ file, flow: module.default });
      else report({ type: "error", phase: "load", file, message: 'A flows/ file exports its flow as the default: export default flow("…", [step(…), …]).' });
    } else if (file.startsWith("screens/")) {
      const routes = module.routes ?? (module.route === undefined ? undefined : [module.route]);
      const component = module.default;
      if (typeof component !== "function" && !(component && typeof component === "object")) {
        report({ type: "error", phase: "load", file, message: "A screens/ file exports its screen as the default: export default function List() { … }." });
      } else if (!Array.isArray(routes) || !routes.length || !routes.every((r) => typeof r === "string" && r.startsWith("/"))) {
        report({ type: "error", phase: "load", file, message: 'A screens/ file says where it lives: export const route = "/action-center" (or routes = ["/a", "/a/:id"]).' });
      } else {
        for (const pattern of routes as string[]) screens.push({ pattern, file, component });
      }
    }
  }
  // Fixed routes before ones with params, so /requests/new wins over /requests/:id.
  screens.sort((a, b) => Number(a.pattern.includes(":")) - Number(b.pattern.includes(":")) || b.pattern.length - a.pattern.length);
  return { handlers, screens, flows };
}

function App({ onError }: { onError: (error: Error, file: string | null) => void }) {
  const location = useRoute();
  const found = session.route(location.pathname);
  if (!found) {
    return createElement(Problem, {
      title: `No screen has the route ${location.pathname}`,
      detail: `Routes: ${session.routes.map((r) => r.pattern).join(", ") || "none yet"}. A screen says where it lives with export const route = "…".`,
    });
  }
  return createElement(
    Fragment,
    null,
    createElement(ScreenBoundary, { file: found.route.file, onError }, createElement(found.route.component as ComponentType<{ params: Record<string, string> }>, { params: found.params })),
    createElement(Uncovered),
  );
}

/** A short notice, for a few seconds, when a link goes somewhere the prototype has no screen for. */
function Uncovered() {
  useRoute();
  const uncovered = session.uncovered;
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => {
    if (!uncovered) return;
    setShown(uncovered.at);
    const timer = setTimeout(() => setShown(null), 3000);
    return () => clearTimeout(timer);
  }, [uncovered]);
  if (!uncovered || shown !== uncovered.at) return null;
  return createElement(
    "div",
    {
      role: "status",
      "data-theme": "dark",
      className: "bg-surface-neutral text-neutral-prominent-default typography-body-regular shadow-lg rounded-lg",
      style: { position: "fixed", left: "50%", top: 16, transform: "translateX(-50%)", zIndex: 2147483647, padding: "10px 16px", whiteSpace: "nowrap", pointerEvents: "none" },
    },
    `This prototype doesn't cover ${uncovered.path}`,
  );
}

/**
 * Starts a frame: loads the draft, then shows the step it was asked for. The frame itself reports
 * uncaught errors, from before the kit loads on; boot reports what it finds as it loads.
 */
export async function boot(config: BootConfig) {
  // Links and forms stay inside the prototype: a plain <a href="/x"> moves the router, anything
  // else does nothing, and a form never submits anywhere.
  document.addEventListener("click", (event) => {
    const anchor = (event.target as Element | null)?.closest?.("a[href]");
    if (!anchor || event.defaultPrevented) return;
    event.preventDefault();
    const href = anchor.getAttribute("href") ?? "";
    if (href.startsWith("/") || href.startsWith("?")) session.navigate(href);
  });
  document.addEventListener("submit", (event) => event.preventDefault());
  // A pinch, or Ctrl or Cmd with the wheel, zooms the canvas the frame sits on, not the page: the
  // frame keeps its wheel events, so it hands these up. Plain scrolling stays the prototype's.
  addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      report({ type: "zoom", deltaY: event.deltaY, deltaMode: event.deltaMode, x: event.clientX, y: event.clientY });
    },
    { capture: true, passive: false },
  );
  // Space held pans the canvas, as it does outside the frame; a field or a button keeps its Space.
  let spaceDown = false;
  const onSpace = (event: KeyboardEvent) => {
    if (event.code !== "Space") return;
    const down = event.type === "keydown";
    if (down && (event.target as Element | null)?.closest?.("input, textarea, select, button, [contenteditable], [role=button]")) return;
    if (down === spaceDown) return event.preventDefault();
    spaceDown = down;
    event.preventDefault();
    report({ type: "space", down });
  };
  addEventListener("keydown", onSpace, true);
  addEventListener("keyup", onSpace, true);
  addEventListener("blur", () => {
    if (spaceDown) report({ type: "space", down: (spaceDown = false) });
  });
  // A middle-button drag pans the canvas too. The drag starts in the frame and stays its own, so the
  // frame hands up how far it moved, in screen pixels.
  let pan: { id: number; x: number; y: number } | null = null;
  addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 1) return;
      event.preventDefault();
      pan = { id: event.pointerId, x: event.screenX, y: event.screenY };
      document.documentElement.setPointerCapture?.(event.pointerId);
    },
    true,
  );
  addEventListener(
    "pointermove",
    (event) => {
      if (!pan || event.pointerId !== pan.id) return;
      const dx = event.screenX - pan.x;
      const dy = event.screenY - pan.y;
      if (!dx && !dy) return;
      pan = { ...pan, x: event.screenX, y: event.screenY };
      report({ type: "pan", dx, dy });
    },
    true,
  );
  const endPan = (event: PointerEvent) => {
    if (pan && event.pointerId === pan.id) pan = null;
  };
  addEventListener("pointerup", endPan, true);
  addEventListener("pointercancel", endPan, true);
  // No autoscroll, and no middle click opening a link.
  addEventListener("auxclick", (event) => event.button === 1 && event.preventDefault(), true);
  addEventListener("mousedown", (event) => event.button === 1 && event.preventDefault(), true);

  if (config.controls) session.setControls(config.controls);

  const { handlers, screens, flows } = collect(await load(config.files));
  session.setRoutes(screens);
  installFetch({
    handlers,
    db: () => session.db,
    viewAs: () => session.viewAs,
    onMiss: (method, path) => report({ type: "miss", method, path }),
  });

  report({
    type: "flows",
    flows: flows.map(({ file, flow }) => ({ file, title: flow.title, steps: flow.steps.map((s) => ({ key: s.key, title: s.title, route: s.route, viewAs: s.viewAs, ...(s.note ? { note: s.note } : {}) })) })),
  });

  const playing = flows.find((f) => f.file === config.flow) ?? flows[0] ?? null;
  let current = playing ? Math.max(0, playing.flow.steps.findIndex((s) => s.key === config.step)) : -1;

  const start = (step: Step | null) => {
    let db = session.db;
    try {
      if (step) db = step.scenario.build();
    } catch (error) {
      report({ type: "error", phase: "load", file: playing?.file ?? null, message: errorText(error) });
    }
    session.setDb(db);
    session.setViewAs(step?.viewAs ?? null);
    session.guard = null;
    session.navigate(step?.route ?? screens[0]?.pattern.replace(/\/:.*$/, "") ?? "/");
  };

  if (config.mode === "step" && playing && config.step && current < 0) {
    report({ type: "error", phase: "load", file: playing.file, message: `The flow has no step with the key ${config.step}.` });
  }
  start(playing && current >= 0 ? playing.flow.steps[current] : null);

  if (config.mode === "step") {
    // A step's frame stays on its screen; Play from here continues in the Prototype.
    session.guard = (to) => {
      report({ type: "blocked", to });
      return false;
    };
  } else if (playing) {
    // The ▶ follows real clicks: a step is reached when its reachedWhen matches after a change, or,
    // for the next step without one, when the person gets to its route.
    const steps = playing.flow.steps;
    let lastPath = session.path;
    session.subscribe(() => {
      let reached = current;
      steps.forEach((s, i) => {
        try {
          if (i > reached && s.reachedWhen?.(session.db)) reached = i;
        } catch {
          // A reachedWhen that throws just doesn't match yet.
        }
      });
      const next = steps[current + 1];
      const moved = session.path !== lastPath;
      if (reached === current && moved && next && !next.reachedWhen) {
        const here = session.route(session.location().pathname)?.route;
        if (here && here === session.route(next.route.split("?")[0])?.route) reached = current + 1;
      }
      if (moved) {
        lastPath = session.path;
        report({ type: "route", path: session.path });
      }
      if (reached !== current) {
        current = reached;
        report({ type: "step", flow: playing.file, step: steps[current].key });
      }
    });
  }

  // The page can move a playing Prototype to a step (Play from here) or start it over.
  addEventListener("message", (event) => {
    if (event.source !== parent || !event.data || typeof event.data !== "object") return;
    const { type, flow: file, step: key, values } = event.data as { type?: string; flow?: string; step?: string; values?: ControlValues };
    // The playground's settings changed: the component takes them in place, and keeps what was typed.
    if (type === "controls" && values && typeof values === "object") return session.setControls(values);
    if (type !== "goto" && type !== "reset") return;
    if (config.mode === "step" && type === "goto") return;
    const target = flows.find((f) => f.file === (file ?? playing?.file)) ?? playing;
    const index = target ? Math.max(0, target.flow.steps.findIndex((s) => s.key === (key ?? config.step))) : -1;
    if (target && target === playing) current = index;
    const guard = session.guard;
    start(target && index >= 0 ? target.flow.steps[index] : null);
    session.guard = guard;
  });

  const root = document.getElementById("root");
  if (!root) throw new Error("The frame has no #root.");
  createRoot(root).render(createElement(App, { onError: (error, file) => report({ type: "error", phase: "render", file, message: errorText(error) }) }));
  report({ type: "ready", route: session.path, flow: playing?.file ?? null, step: playing && current >= 0 ? playing.flow.steps[current].key : null });
  if (config.measure) measureParts(config.measure, playing?.file ?? null);
}

/** How long a screen has to draw every part, its mock data included, before a missing one is an error. */
const PARTS_WITHIN = 4000;

/** Says where each marked part is, now and whenever the screen changes size or content. */
function measureParts({ parts, all }: NonNullable<BootConfig["measure"]>, file: string | null) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last = "";
  const find = (part: string) => document.querySelector(`[data-part="${CSS.escape(part)}"]`);
  // Where a part is drawn; null when it's missing, hidden or has no size, so no number can point at it.
  const boxOf = (part: string) => {
    const box = find(part)?.getBoundingClientRect();
    return box && (box.width || box.height) ? box : null;
  };
  const measure = () => {
    timer = undefined;
    const found = parts.flatMap((part): PartBox[] => {
      const box = boxOf(part);
      return box ? [{ part, x: box.x, y: box.y, width: box.width, height: box.height }] : [];
    });
    const next = JSON.stringify(found);
    if (next === last) return;
    last = next;
    report({ type: "parts", parts: found });
  };
  const soon = () => (timer ??= setTimeout(measure, 50));
  new ResizeObserver(soon).observe(document.body);
  new MutationObserver(soon).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
  void document.fonts?.ready.then(soon);
  // A part can move with nothing above changing: styles or an image arriving late, or an animation ending.
  for (const event of ["load", "transitionend", "animationend"]) window.addEventListener(event, soon, true);
  const settling = setInterval(soon, 250);
  soon();
  setTimeout(() => {
    clearInterval(settling);
    if (!all) return;
    for (const part of parts) {
      if (boxOf(part)) continue;
      const what = find(part) ? "which is on the page but hidden or has no size. Mark an element people can see" : "which isn't on the page. Mark the element with it in the block";
      report({ type: "error", phase: "render", file, message: `The anatomy points at data-part="${part}", ${what}, or change the item's part.` });
    }
  }, PARTS_WITHIN);
}
