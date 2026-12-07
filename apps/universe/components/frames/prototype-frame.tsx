"use client";

// One prototype frame: the draft (or a published version) running in a sandboxed iframe with no
// origin of its own. It's a 1280 by 800 window, scaled to fit its box. Until it's interactive, a
// cover takes the pointer, so the canvas around it scrolls and clicks select; the page decides when
// it wakes, and only one is awake at a time.
//
// The page gets the frame's signed links once (useFrameSource) and shares them: every frame of a
// version loads the same files. A frame builds its document when it mounts or the draft changes,
// and keeps it, so the links refreshing never reloads a frame.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn, Skeleton } from "@slash-universe/internal-app";
import { newNonce, prototypeDocument, type BootConfig, type FrameLinks } from "./frame-document";

export const VIEWPORT = { width: 1280, height: 800 };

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
  className?: string;
};

export function PrototypeFrame({ source, boot, interactive, title, onMessage, resetKey = 0, cover, onWake, className }: PrototypeFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [ready, setReady] = useState(false);
  const listener = useRef(onMessage);
  useEffect(() => {
    listener.current = onMessage;
  }, [onMessage]);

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

  // The document, built once per draft revision, step and reset; not when links refresh.
  const key = `${source.revision}|${JSON.stringify(boot)}|${resetKey}`;
  const [built, setBuilt] = useState(() => ({ key, doc: prototypeDocument(source, boot, newNonce()) }));
  if (built.key !== key) {
    setBuilt({ key, doc: prototypeDocument(source, boot, newNonce()) });
    setReady(false);
  }
  const doc = built.doc;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / VIEWPORT.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onWindowMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const message = asMessage(event.data);
      if (!message) return;
      if (message.type === "ready") setReady(true);
      listener.current?.(message);
    };
    window.addEventListener("message", onWindowMessage);
    return () => window.removeEventListener("message", onWindowMessage);
  }, []);

  return (
    <div ref={box} className={cn("relative w-full overflow-hidden bg-primary", className)} style={{ aspectRatio: `${VIEWPORT.width} / ${VIEWPORT.height}` }}>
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
          className="absolute top-0 left-0 block origin-top-left border-0"
          style={{ width: VIEWPORT.width, height: VIEWPORT.height, transform: `scale(${scale})` }}
        />
      ) : null}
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
