"use client";

// Truncate: one line of text cut to fit, at its end, its start or its middle, with characters at either side
// that always show. It fills the width it has: the end and start cuts in CSS, the middle by measuring the
// space and keeping as many whole characters at each side as fit. The full text shows on hover and is what
// screen readers read. Inside a Description list value, a table cell or a title.
//
//   <Truncate>Team offsite in Lisbon: flights, hotel and two dinners</Truncate>
//   <Truncate position="middle">northwind-office-supply-invoice-2291.pdf</Truncate>
//   <Truncate keepEnd={4}>Operations card ••4821</Truncate>
//   <Truncate keepStart={6} keepEnd={4} fill={false}>txn_8KQ2M4XR7T</Truncate>

import { useLayoutEffect, useRef, useState } from "react";
import { tv } from "../lib/tv";

export const truncateStyles = tv({
  slots: {
    // Inline, so it sits on the text's baseline; as wide as its text, and never wider than its box.
    root: "inline-flex max-w-full min-w-0 align-baseline",
    // Characters that always show.
    kept: "shrink-0 whitespace-pre",
    // The part that gives way, cut with an ellipsis at its end.
    end: "min-w-0 truncate whitespace-pre",
    // Cut at its start: laid out right to left so it overflows on the left, the text itself kept in order.
    start: "min-w-0 overflow-hidden text-ellipsis whitespace-pre [direction:rtl]",
    // A middle cut: the full text, hidden, sizes the box; the cut text sits over it.
    middle: "relative min-w-0 overflow-hidden whitespace-pre",
    middleSizer: "invisible",
    middleShown: "absolute inset-y-0 start-0",
  },
});

export type TruncateProps = {
  /** The text. Plain text only, so it can be cut anywhere. */
  children: string;
  /** Where the cut goes once it doesn't fit: the end, the default; the start; or the middle. */
  position?: "end" | "start" | "middle";
  /** Characters at the start that always show, like an id's prefix. */
  keepStart?: number;
  /** Characters at the end that always show, like a card's last 4. */
  keepEnd?: number;
  /** Fill the width between the kept characters, the default. Off, only the kept characters show, with an ellipsis between, whatever the width. */
  fill?: boolean;
  /** The full text on hover. On by default; false for none, like when a tooltip says it. */
  title?: boolean;
  className?: string;
};

/** One line of text, cut to fit where it reads best. */
export function Truncate({ children: text, position = "end", keepStart = 0, keepEnd = 0, fill = true, title = true, className }: TruncateProps) {
  const s = truncateStyles();
  const start = Math.max(0, Math.min(keepStart, text.length));
  const end = Math.max(0, Math.min(keepEnd, text.length - start));
  const head = text.slice(0, start);
  const tail = end ? text.slice(text.length - end) : "";
  const body = text.slice(start, text.length - end);

  let shown;
  if (!fill && body) {
    // Only the kept characters, an ellipsis where the rest would be.
    shown = <span className={s.end()}>{`${head}…${tail}`}</span>;
  } else {
    const cut =
      !body ? null : position === "start" ? (
        <span className={s.start()}>
          <bdi dir="ltr">{body}</bdi>
        </span>
      ) : position === "middle" ? (
        <MiddleCut text={body} />
      ) : (
        <span className={s.end()}>{body}</span>
      );
    shown = (
      <>
        {head ? <span className={s.kept()}>{head}</span> : null}
        {cut}
        {tail ? <span className={s.kept()}>{tail}</span> : null}
      </>
    );
  }

  return (
    <span data-slot="truncate" title={title ? text : undefined} className={s.root({ className })}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="contents">
        {shown}
      </span>
    </span>
  );
}

let canvas: HTMLCanvasElement | undefined;

/** The text cut in its middle to the width of its box, whole characters at each side, one ellipsis. */
function MiddleCut({ text }: { text: string }) {
  const s = truncateStyles();
  const box = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const width = el.clientWidth;
      const style = getComputedStyle(el);
      canvas ??= document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.font = style.font;
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
      const measure = (t: string) => ctx.measureText(t).width;
      if (measure(text) <= width + 0.5) return setShown(text);
      // The most characters, split between the sides, start first, that fit with the ellipsis.
      const cut = (n: number) => `${text.slice(0, Math.ceil(n / 2))}…${text.slice(text.length - Math.floor(n / 2))}`;
      let lo = 0;
      let hi = text.length - 1;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (measure(cut(mid)) <= width + 0.5) lo = mid;
        else hi = mid - 1;
      }
      setShown(cut(lo));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    void document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [text]);
  return (
    <span ref={box} className={s.middle()}>
      <span className={s.middleSizer()}>{text}</span>
      <span className={s.middleShown()}>{shown}</span>
    </span>
  );
}
