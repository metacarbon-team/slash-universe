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
import { cn } from "@slash-universe/internal-app";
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
          // Asleep, nothing in it can take the focus: a screen that focuses a field or a panel as
          // it boots would pull the keyboard away from whatever someone is typing on the canvas.
          inert={!interactive}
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
      {ready ? null : <div className="absolute inset-0 animate-pulse bg-secondary" aria-hidden />}
    </div>
  );
}
