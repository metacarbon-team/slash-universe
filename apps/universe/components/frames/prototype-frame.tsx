"use client";

// One prototype frame: the draft (or a published version) running in a sandboxed iframe with no
// origin of its own. On the board it's a window 1280, 1440 or 1920 wide, 8 by 5, scaled to fit its
// box; full screen it fills its box at its real size. Until it's interactive, a cover takes the
// pointer, so the canvas around it scrolls and clicks select; the page decides when it wakes, and
// only one is awake at a time. Its width and theme change in place: the prototype keeps its step
// and what was typed.
//
// The page gets the frame's signed links once (useFrameSource) and shares them: every frame of a
// version loads the same files. A frame builds its document when it mounts or the draft changes,
// and keeps it, so the links refreshing never reloads a frame.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CanvasFrameResizeHandle, cn, Skeleton } from "@slash-universe/internal-app";
import { newNonce, prototypeDocument, type BootConfig, type FrameLinks, type FrameTheme } from "./frame-document";

export type { FrameTheme } from "./frame-document";

/** The widths a prototype runs at: the app's screens, from a laptop to a wide monitor. No phones. */
export const WIDTHS = [1280, 1440, 1920] as const;
export type FrameWidth = (typeof WIDTHS)[number];

/** The window at a width, always 8 by 5, so the frame on the board keeps its size. */
export const viewportAt = (width: FrameWidth) => ({ width, height: (width * 5) / 8 });

/** The width a frame runs at unless set: a desktop window, what Slash is designed at. */
export const DEFAULT_WIDTH: FrameWidth = 1440;

export const VIEWPORT = viewportAt(DEFAULT_WIDTH);

export type FrameSource = FrameLinks & { css: string; files: string[]; revision: string };

/** What a prototype frame says, by postMessage. Its text is the prototype's: show it as data. */
export type FrameMessage =
  | { type: "ready"; route: string; flow: string | null; step: string | null }
  | { type: "error"; phase: string; file: string | null; message: string }
  | { type: "flows"; flows: { file: string; title: string; steps: { key: string; title: string; route: string; viewAs: string | null }[] }[] }
  | { type: "step"; flow: string; step: string }
  | { type: "route"; path: string }
  | { type: "blocked"; to: string }
  | { type: "miss"; method: string; path: string };

const TYPES = new Set(["ready", "error", "flows", "step", "route", "blocked", "miss"]);

/** The event a frame's element sends for a middle-button drag inside it; `detail` is `{ dx, dy }` in screen pixels. */
export const FRAME_PAN = "framepan";

/** A frame's zoom gesture, as a wheel event from the frame's element. */
type ZoomMessage = { type: "zoom"; deltaY: number; deltaMode: number; x: number; y: number };

/**
 * A wheel event the page makes for a pinch, or Ctrl or Cmd with the wheel, inside a frame: the frame
 * keeps its own wheel events, so it hands these up by message. A canvas's board zooms on it.
 */
export function isFrameZoom(event: WheelEvent) {
  return (event as WheelEvent & { fromFrame?: boolean }).fromFrame === true;
}

function dispatchZoom(frame: HTMLIFrameElement, m: ZoomMessage) {
  if (![m.deltaY, m.deltaMode, m.x, m.y].every(Number.isFinite)) return;
  // The frame is drawn scaled, so a point in its window lands at its scale on the page.
  const rect = frame.getBoundingClientRect();
  const scale = frame.offsetWidth ? rect.width / frame.offsetWidth : 1;
  const event = new WheelEvent("wheel", {
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
    deltaY: m.deltaY,
    deltaMode: m.deltaMode,
    clientX: rect.left + m.x * scale,
    clientY: rect.top + m.y * scale,
  });
  frame.dispatchEvent(Object.assign(event, { fromFrame: true }));
}

function asMessage(data: unknown): FrameMessage | null {
  if (!data || typeof data !== "object") return null;
  const m = data as { source?: unknown; type?: unknown };
  if (m.source !== "prototype" || typeof m.type !== "string" || !TYPES.has(m.type)) return null;
  return data as FrameMessage;
}

// ---- Focus ---------------------------------------------------------------------------
//
// An asleep frame doesn't keep the focus. A screen that focuses a field or a panel as it boots
// (Request details opens one) would pull the keyboard into its frame, away from a comment someone
// is typing on the canvas. `inert` doesn't stop a sandboxed frame's own focus() calls, so the page
// takes the focus back: to the text field it came from, or nowhere.

/** The text field that last had the focus on the page, outside any frame. */
let lastTextField: HTMLElement | null = null;
let watching = false;

function watchFocus() {
  if (watching) return;
  watching = true;
  document.addEventListener(
    "focusin",
    (event) => {
      const el = event.target;
      if (el instanceof HTMLElement && el.matches("input, textarea, [contenteditable]")) lastTextField = el;
      else if (!(el instanceof HTMLIFrameElement)) lastTextField = null;
    },
    true,
  );
}

function giveFocusBack(frame: HTMLIFrameElement) {
  if (lastTextField?.isConnected) lastTextField.focus({ preventScroll: true });
  else frame.blur();
}

export type PrototypeFrameProps = {
  source: FrameSource;
  boot: Omit<BootConfig, "files">;
  /** Takes the pointer and keyboard. Off, a cover sits over it. */
  interactive: boolean;
  title: string;
  onMessage?: (message: FrameMessage) => void;
  /** Bumped to start the frame over from its step. */
  resetKey?: number;
  /** Drawn over the frame while it's asleep, like a Play button. */
  cover?: ReactNode;
  onWake?: () => void;
  /**
   * The window's width, 1440 unless set, scaled to fit the box at 8 by 5. "fill": the window is the
   * box, at its real size, like a browser's; full screen uses it. It changes in place.
   */
  width?: FrameWidth | "fill";
  /**
   * One component on its own, for a components page: the window's size in px, in place of a width.
   * The component sits in its middle, with room around it, and the box takes the window's shape.
   * With width "fill", it's centered in the whole box instead. With fill, the component is a whole
   * page and fills the window, with no room around it.
   */
  stage?: { width: number; height: number; fill?: boolean };
  /**
   * With width "fill": the window's width in px instead of the box's, as tall as the box. Narrower,
   * it stands in the box's middle on a quiet ground; wider, it's scaled down to fit. Full screen's
   * screen sizes use it. It changes in place.
   */
  screen?: number;
  /**
   * With `screen`: a handle on each edge of the window, which drags its width out from the middle,
   * between `screenLimits`. A double-click on one, or `onScreenReset`, puts it back.
   */
  onScreenChange?: (width: number) => void;
  onScreenReset?: () => void;
  screenLimits?: { min: number; max: number };
  /** The page's theme, for systems that have a dark one. It changes in place. */
  theme?: FrameTheme;
  /** Sizes the box. On the board it's as wide as its frame, 8 by 5; to fill, give it a height too. */
  className?: string;
};

export function PrototypeFrame({ source, boot, interactive, title, onMessage, resetKey = 0, cover, onWake, width = DEFAULT_WIDTH, stage, screen, onScreenChange, onScreenReset, screenLimits = { min: 160, max: 1920 }, theme = "light", className }: PrototypeFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);
  const listener = useRef(onMessage);
  useEffect(() => {
    listener.current = onMessage;
  }, [onMessage]);

  // The theme goes in by message, so the page keeps its place; again on ready, in case the page
  // wasn't listening yet when it changed.
  const themeNow = useRef(theme);
  useEffect(() => {
    themeNow.current = theme;
    frame.current?.contentWindow?.postMessage({ source: "universe", type: "theme", theme }, "*");
  }, [theme]);

  // Asleep, it gives back any focus its screen takes. The page's window blurs as the focus moves
  // into a frame; by the next task the frame is the active element.
  const awake = useRef(interactive);
  useEffect(() => {
    awake.current = interactive;
  }, [interactive]);
  useEffect(() => {
    watchFocus();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const el = frame.current;
        if (el && !awake.current && document.activeElement === el) giveFocusBack(el);
      }, 0);
    };
    window.addEventListener("blur", check);
    return () => {
      window.removeEventListener("blur", check);
      clearTimeout(timer);
    };
  }, []);

  // The document, built once per draft revision, step and reset; not when links refresh, nor when
  // the theme changes: it starts in the theme of the moment, and later changes go by message.
  // A whole page on a stage fills its window like a screen: only a component on its own is centered.
  const staged = stage !== undefined && !stage.fill;
  const key = `${source.revision}|${JSON.stringify(boot)}|${resetKey}|${staged}`;
  const [built, setBuilt] = useState(() => ({ key, doc: prototypeDocument(source, boot, newNonce(), theme, staged) }));
  if (built.key !== key) {
    setBuilt({ key, doc: prototypeDocument(source, boot, newNonce(), theme, staged) });
    setReady(false);
  }
  const doc = built.doc;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onWindowMessage = (event: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || event.source !== win) return;
      const data = event.data as { source?: unknown; type?: unknown } | null;
      if (data?.source === "prototype" && data.type === "zoom") {
        if (frame.current) dispatchZoom(frame.current, data as ZoomMessage);
        return;
      }
      // A middle-button drag in the frame: a canvas pans by it, in screen pixels.
      if (data?.source === "prototype" && data.type === "pan") {
        const { dx, dy } = data as { dx?: unknown; dy?: unknown };
        if (typeof dx === "number" && typeof dy === "number" && Number.isFinite(dx) && Number.isFinite(dy)) {
          frame.current?.dispatchEvent(new CustomEvent(FRAME_PAN, { bubbles: true, detail: { dx, dy } }));
        }
        return;
      }
      // Space held in the frame: the page's own Space, so a canvas pans as it does outside it.
      if (data?.source === "prototype" && data.type === "space") {
        const down = (data as { down?: unknown }).down === true;
        document.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code: "Space", key: " ", bubbles: true }));
        return;
      }
      // Escape the page didn't use: pressed here too, so a full-screen view around the frame leaves.
      if (data?.source === "prototype" && data.type === "escape") {
        frame.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
        return;
      }
      const message = asMessage(event.data);
      if (!message) return;
      if (message.type === "ready") {
        setReady(true);
        win.postMessage({ source: "universe", type: "theme", theme: themeNow.current }, "*");
      }
      listener.current?.(message);
    };
    window.addEventListener("message", onWindowMessage);
    return () => window.removeEventListener("message", onWindowMessage);
  }, []);

  // At a width, the window fits the box and sits in its middle; on the board the box is 8 by 5 too,
  // so it fills it. A component's stage is its own window, and the box takes its shape. Filling,
  // the window is the box itself, at its real size, like a browser's.
  const fill = width === "fill";
  // At a screen width, filling: the window is that wide and as tall as the box, scaled down when
  // it's wider than the box. A component's stage takes it too, still centered in it.
  const screenScale = fill && screen && size.width ? Math.min(1, size.width / screen) : 1;
  const sized = fill && screen !== undefined;
  const viewport = sized ? { width: screen, height: size.height / screenScale } : fill ? size : (stage ?? viewportAt(width));
  const ratio = stage ?? VIEWPORT;
  const scale = sized ? screenScale : fill ? 1 : size.width && size.height ? Math.min(size.width / viewport.width, size.height / viewport.height) : 0;
  const left = (size.width - viewport.width * scale) / 2;
  const top = (size.height - viewport.height * scale) / 2;
  const place =
    fill && !sized ? { inset: 0, width: "100%", height: "100%" } : { left, top, width: viewport.width, height: viewport.height, transform: `scale(${scale})` };
  // Narrower than the box, the window stands on a quiet ground, its edges drawn.
  const narrow = sized && screen < size.width;

  return (
    <div
      ref={box}
      className={cn("relative w-full overflow-hidden bg-primary", narrow && "bg-secondary", className)}
      style={fill ? undefined : { aspectRatio: `${ratio.width} / ${ratio.height}` }}
    >
      {scale > 0 ? (
        <iframe
          ref={frame}
          title={title}
          // No allow-same-origin: the frame has an opaque origin, so it can't read the app's cookies,
          // storage or pages. allow-forms lets a prototype's forms fire submit; the policy's
          // form-action 'none' stops them going anywhere.
          sandbox="allow-scripts allow-forms"
          srcDoc={doc}
          tabIndex={interactive ? 0 : -1}
          // Asleep, it's out of the tab order and the accessibility tree; see "Focus" above for
          // focus its screen takes anyway.
          inert={!interactive}
          onFocus={(event) => {
            if (!awake.current) giveFocusBack(event.currentTarget);
          }}
          className={cn("absolute block origin-top-left border-0", narrow && "border-x border-divider-primary bg-primary")}
          style={place}
        />
      ) : null}
      {sized && onScreenChange && scale > 0
        ? (["start", "end"] as const).map((side) => (
            <CanvasFrameResizeHandle
              key={side}
              side={side}
              label="Width"
              value={screen}
              min={screenLimits.min}
              // No wider than the box, less the handles, so they stay in it.
              max={Math.max(screenLimits.min, Math.min(screenLimits.max, Math.floor(size.width - 48)))}
              // Both edges move, so the window grows by twice the pointer's move, in its own px.
              scale={scale / 2}
              onChange={onScreenChange}
              onReset={onScreenReset}
              className="absolute top-1/2 -translate-y-1/2"
              style={side === "start" ? { left: left - 16 } : { left: left + viewport.width * scale + 4 }}
            />
          ))
        : null}
      {interactive ? null : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          onClick={onWake}
          aria-hidden={cover ? undefined : true}
        >
          {cover}
        </div>
      )}
      {/* Booting: the same placeholder as a frame waiting its turn (FrameScreen's loading). */}
      {ready ? null : <Skeleton className="absolute inset-0 size-full" />}
    </div>
  );
}
