"use client";

// A system's components on a canvas, in a sandboxed frame that loads one published version, so a
// system other than Internal app never shares the page's styles. The page sends the frame what to
// render; the frame says how tall it is. It follows the page's theme (data-theme on <html>).
//
//   <SystemFrame system="slash-app" version="0.1.0" items={[{ caption: "solid-cta", tree: h("Button", …) }]} />

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { frameDocument } from "./frame-document";
import type { FrameItem } from "./tree";

type Theme = "light" | "dark";

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const readTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

const subscribeNothing = () => () => {};
const readOrigin = () => window.location.origin;

export type SystemFrameProps = {
  system: string;
  version: string;
  items: FrameItem[];
  /** "row": things in a row with captions, like a canvas. "fill": one thing, full width, like a page. */
  layout?: "row" | "fill";
  /** At least this tall, for things that open over the frame, like a select's list or a panel. */
  minHeight?: number;
  /** What the frame shows, for screen readers. */
  title: string;
};

export function SystemFrame({ system, version, items, layout = "row", minHeight = 0, title }: SystemFrameProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(0);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as Theme);

  // The frame's links are absolute, from the page's origin, so it's drawn on the client only.
  const origin = useSyncExternalStore(subscribeNothing, readOrigin, () => null);
  const doc = useMemo(() => (origin ? frameDocument(`${origin}/published/${system}/${version}`) : null), [origin, system, version]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== ref.current?.contentWindow || !event.data) return;
      if (event.data.type === "ready") setReady(true);
      if (event.data.type === "size") setHeight(event.data.height);
      if (event.data.type === "error") setFailed(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Send only when what's drawn changes; a playground re-renders on every value.
  const payload = JSON.stringify({ items, layout, theme });
  useEffect(() => {
    if (ready) ref.current?.contentWindow?.postMessage({ type: "render", ...JSON.parse(payload) }, "*");
  }, [ready, payload]);

  if (failed) {
    return (
      <p className="text-body-13 text-secondary">
        Couldn&apos;t load {system}@{version}. Run <code className="text-mono-label-12">pnpm ds:publish</code>, then reload.
      </p>
    );
  }
  return (
    <iframe
      ref={ref}
      title={title}
      // Same origin as the app, for now: a browser won't let an opaque-origin frame load anything from
      // localhost, where the version folder is served. What runs here is the system's own code and
      // examples. Slice 3's prototype frame loads from Blob, so it can drop allow-same-origin.
      sandbox="allow-scripts allow-same-origin"
      srcDoc={doc ?? undefined}
      // Transparent, so the canvas's dot grid shows through. Its color scheme follows the page's, and
      // the frame's own follows the same theme, so the browser never paints it an opaque backdrop.
      className="block w-full border-0 bg-transparent"
      style={{ height: Math.max(height, minHeight, ready ? 0 : 40) }}
    />
  );
}
