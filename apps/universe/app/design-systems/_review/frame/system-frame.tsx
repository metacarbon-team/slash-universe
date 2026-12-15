"use client";

// A system's components on a canvas, in a sandboxed frame that loads the system's latest published
// version, so a system other than Internal app never shares the page's styles. The frame has no
// origin of its own and gets its files through short-lived signed links (loadSystemFrame), the same
// way a prototype does. The page sends the frame what to render; the frame says how tall it is. It
// follows the page's theme (data-theme on <html>).
//
//   <SystemFrame system="slash-app" version="0.1.0" items={[{ caption: "solid-cta", tree: h("Button", …) }]} />

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { newNonce, systemDocument } from "@/components/frames/frame-document";
import { loadSystemFrame } from "./actions";
import { SYSTEM_FRAME_CSS, systemRenderer, treeIcons } from "./frame-document";
import type { FrameItem } from "./tree";

type Theme = "light" | "dark";

// One load per system and icon set while its links are fresh (they last 30 minutes at least), so a
// page of frames that name the same icons, like the components grid, asks the server once.
const SOURCE_TTL = 10 * 60 * 1000;
const sources = new Map<string, { at: number; promise: ReturnType<typeof loadSystemFrame> }>();
function frameSource(system: string, icons: string[]) {
  const key = `${system}:${icons.join(",")}`;
  const hit = sources.get(key);
  if (hit && Date.now() - hit.at < SOURCE_TTL) return hit.promise;
  const promise = loadSystemFrame(system, icons);
  sources.set(key, { at: Date.now(), promise });
  promise.catch(() => sources.delete(key));
  return promise;
}

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const readTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

export type SystemFrameProps = {
  system: string;
  /** The version the page describes; the frame loads the latest published one. */
  version: string;
  items: FrameItem[];
  /** "row": things in a row with captions, like a canvas. "fill": one thing, full width, like a page. */
  layout?: "row" | "fill";
  /** At least this tall, for things that open over the frame, like a select's list or a panel. */
  minHeight?: number;
  /** As tall as the box it's in, like an expanded playground's canvas, so a dialog opens over all of it. */
  fill?: boolean;
  /** What the frame shows, for screen readers. */
  title: string;
  /** Icons to list besides the ones the items name, so frames that list the same set share one load. */
  icons?: string[];
};

export function SystemFrame({ system, items, layout = "row", minHeight = 0, fill = false, title, icons: extraIcons }: SystemFrameProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [height, setHeight] = useState(0);
  // A dialog or drawer open in the frame: the frame covers the window, over the page.
  const [overlay, setOverlay] = useState(false);
  // Toasts with no modal: where the frame's toasts and things are. A pointer anywhere else goes
  // through the frame to the page, so the page stays usable while toasts show.
  const modal = useRef(false);
  const hits = useRef<{ top: number; left: number; right: number; bottom: number }[]>([]);
  const pass = (through: boolean) => {
    if (ref.current) ref.current.style.pointerEvents = through ? "none" : "";
  };
  // The frame's document, and the icons its import map lists.
  const [doc, setDoc] = useState<{ html: string; icons: string } | null>(null);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as Theme);

  // The icons the frame's import map lists. It only grows: a playground that picks a new icon
  // reloads the frame once, with the new one listed.
  const extraKey = extraIcons?.join(",") ?? "";
  const needed = useMemo(() => [...new Set([...treeIcons(items), ...(extraKey ? extraKey.split(",") : [])])].sort(), [items, extraKey]);
  const [icons, setIcons] = useState<string[]>(needed);
  const missing = needed.filter((n) => !icons.includes(n));
  if (missing.length) setIcons([...icons, ...missing].sort());
  const iconKey = icons.join(",");

  useEffect(() => {
    let live = true;
    frameSource(system, iconKey ? iconKey.split(",") : []).then(
      (result) => {
        if (!live) return;
        if ("problem" in result) setFailed(result.problem ?? "Not published");
        else {
          setReady(false);
          setFailed(null);
          setDoc({ html: systemDocument(result, systemRenderer(), SYSTEM_FRAME_CSS, newNonce()), icons: iconKey });
        }
      },
      () => live && setFailed("Couldn't get the frame's files."),
    );
    return () => {
      live = false;
    };
  }, [system, iconKey]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== ref.current?.contentWindow || !event.data) return;
      const { source, type } = event.data as { source?: string; type?: string; height?: number; message?: string };
      if (source === "system" && type === "ready") setReady(true);
      if (source === "system" && type === "size") setHeight(event.data.height);
      if (source === "system" && type === "overlay") {
        setOverlay(Boolean(event.data.open));
        modal.current = Boolean(event.data.modal);
        if (!event.data.open || modal.current) pass(false);
      }
      if (source === "system" && (type === "hits" || type === "pass")) hits.current = event.data.rects ?? [];
      if (source === "system" && type === "pass" && !modal.current) pass(true);
      if (source === "prototype" && type === "error") setFailed(String(event.data.message ?? "It didn't load."));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Send only when what's drawn changes; a playground re-renders on every value. And only to a
  // frame that has every icon the items name: when a playground picks a new icon, the frame still
  // up has no module for it, and would hand a component an undefined icon. The new frame gets it.
  const payload = JSON.stringify({ items, layout, theme });
  const current = ready && doc?.icons === iconKey;
  useEffect(() => {
    if (current) ref.current?.contentWindow?.postMessage({ type: "render", ...JSON.parse(payload) }, "*");
  }, [current, payload]);

  // While it covers the window, the frame draws its things where they were on the page, so a trigger
  // and what's around it don't jump, under a dialog's blanket or beside toasts.
  // The page can scroll under toasts, so the frame follows it. Over a toast or a thing, the frame
  // takes the pointer back.
  useEffect(() => {
    const place = () => {
      const rect = box.current?.getBoundingClientRect();
      ref.current?.contentWindow?.postMessage({ type: "place", at: overlay && rect ? { top: rect.top, left: rect.left, width: rect.width } : null }, "*");
    };
    place();
    if (!overlay) return;
    const onMove = (event: PointerEvent) => {
      if (ref.current?.style.pointerEvents !== "none") return;
      const { clientX: x, clientY: y } = event;
      if (hits.current.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) pass(false);
    };
    window.addEventListener("scroll", place, true);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("pointermove", onMove);
      pass(false);
    };
  }, [overlay]);

  if (failed) {
    return (
      <p className="text-body-13 text-secondary">
        Couldn&apos;t show {system}&apos;s components: {failed}
      </p>
    );
  }
  const frameHeight = fill ? undefined : Math.max(height, minHeight, ready ? 0 : 40);
  return (
    // The box keeps the frame's place while it covers the window, so the page under it doesn't move.
    <div ref={box} className={fill ? "flex min-h-full w-full self-stretch" : "w-full"} style={overlay && !fill ? { height: frameHeight } : undefined}>
      <iframe
        ref={ref}
        title={title}
        // No allow-same-origin: what runs here gets no origin of its own, so it can't reach the app's
        // cookies, storage or pages. Its files come from signed links its policy lists.
        sandbox="allow-scripts"
        srcDoc={doc?.html}
        // Transparent, so the canvas's dot grid shows through. Its color scheme follows the page's, and
        // the frame's own follows the same theme, so the browser never paints it an opaque backdrop.
        // With an overlay open it covers the window, above the app's own layers.
        className={
          overlay
            ? "fixed inset-0 z-[100] block h-dvh w-screen border-0 bg-transparent"
            : fill
              ? "block min-h-full w-full self-stretch border-0 bg-transparent"
              : "block w-full border-0 bg-transparent"
        }
        style={overlay || fill ? undefined : { height: frameHeight }}
      />
    </div>
  );
}
