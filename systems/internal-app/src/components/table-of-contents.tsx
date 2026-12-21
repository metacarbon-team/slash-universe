"use client";

// TableOfContents: the sections of a long page, beside it, like a component's Playground, Spec
// tree and Guidelines. Each links to its section, and the one being read is marked as the page
// scrolls. It sits in a column to the right of the page's content and stays in view.
//
//   <TableOfContents items={[{ id: "playground", label: "Playground" }, { id: "anatomy", label: "Anatomy" }]} />
//
// Or it reads them from the page: each `section[id]` in `scope` and the first heading in it.
// Use this when the sections come from several places, like a component page's examples.
//
//   <TableOfContents scope="#entry" />
//
// As lines, it floats at the edge of a wide page instead of taking a column: one short line per
// section, the current one longer and darker. Hovering them, or tabbing to one, opens a card
// that names every section.
//
//   <TableOfContents appearance="lines" scope="#entry" className="absolute top-1/2 right-3 -translate-y-1/2" />

import { useEffect, useState, type ComponentProps } from "react";
import { cn, tv } from "../lib/tv";

export const tableOfContentsStyles = tv({
  slots: {
    root: "flex flex-col gap-2",
    title: "text-label-12 text-tertiary",
    list: "flex flex-col border-l border-divider-secondary",
    link: [
      "-ml-px block border-l border-transparent py-1 pl-3 text-label-13 text-secondary transition outline-none",
      "hover:text-primary focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-focus",
      "aria-[current=location]:border-primary aria-[current=location]:text-primary",
    ],
  },
});

export const tableOfContentsLinesStyles = tv({
  slots: {
    root: "group/toc relative",
    rail: "flex flex-col items-end px-1 py-2",
    railLink: [
      // The hit area reaches 16px left of the line, so the narrow rail is easier to point at.
      "relative flex h-2.5 items-center rounded-xs outline-none before:absolute before:inset-y-0 before:-right-1 before:-left-4 before:content-['']",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
    ],
    line: "h-0 w-3 shrink-0 rounded-full border-t-2 border-secondary transition-[width,border-color]",
    card: [
      "absolute top-1/2 -right-2 z-30 flex w-55 -translate-y-1/2 flex-col gap-px rounded-md bg-primary p-1 material-popover",
      "invisible opacity-0 transition-opacity",
      "group-hover/toc:visible group-hover/toc:opacity-100 group-focus-within/toc:visible group-focus-within/toc:opacity-100",
    ],
    row: [
      "flex h-7 shrink-0 items-center gap-4 rounded-sm pr-2 pl-2.5 text-label-13 text-secondary outline-none",
      "hover:bg-muted hover:text-primary",
      "aria-[current=location]:bg-muted aria-[current=location]:text-label-13-medium aria-[current=location]:text-primary",
      // The card covers the lines, so the row of the line with focus shows the focus ring.
      "data-[focused]:outline-2 data-[focused]:-outline-offset-2 data-[focused]:outline-focus",
    ],
    label: "min-w-0 flex-1 truncate",
    lineSlot: "flex w-5 shrink-0 justify-end",
  },
});

/** A section's line: longer and in the primary color for the current one. */
function Line({ current, className }: { current: boolean; className: string }) {
  return <span aria-hidden className={cn(className, current && "w-5 border-current text-primary")} />;
}

export type TableOfContentsItem = { id: string; label: string };

export type TableOfContentsProps = Omit<ComponentProps<"nav">, "children"> & {
  /** The sections, in order. Leave out to read them from the page, with `scope`. */
  items?: TableOfContentsItem[];
  /** Where to read the sections from, as a CSS selector, when there are no items: each `section[id]` in it, named by its first heading. */
  scope?: string;
  /** Over the list. "On this page" unless set. As lines, it names the navigation for screen readers. */
  title?: string;
  /** A list in a column beside the content, or lines floating at the edge of a wide page that open a card on hover. */
  appearance?: "list" | "lines";
};

/** The first element up from this one that scrolls, or the window. */
function scroller(el: Element | null): HTMLElement | Window {
  for (let node = el?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return window;
}

export function TableOfContents({ items, scope, title = "On this page", appearance = "list", className, ...props }: TableOfContentsProps) {
  const s = tableOfContentsStyles();
  const [found, setFound] = useState<TableOfContentsItem[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const shown = items ?? found;

  // Read the sections from the page, and again when they change, like examples that load late.
  useEffect(() => {
    if (items || !scope) return;
    const root = document.querySelector(scope);
    if (!root) return;
    const read = () => {
      const next = [...root.querySelectorAll<HTMLElement>("section[id]")]
        // Only the page's own sections, not ones inside them.
        .filter((section) => {
          const outer = section.parentElement?.closest("section[id]");
          return !outer || !root.contains(outer);
        })
        .map((section) => ({ id: section.id, label: section.querySelector("h1, h2, h3")?.textContent?.trim() ?? "" }))
        .filter((item) => item.label);
      setFound((old) => (old.length === next.length && old.every((o, i) => o.id === next[i].id && o.label === next[i].label) ? old : next));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [items, scope]);

  // The section being read: the last one whose top has passed a third of the way down the view.
  useEffect(() => {
    if (!shown.length) return;
    const first = document.getElementById(shown[0].id);
    const area = scroller(first);
    const update = () => {
      const top = area instanceof Window ? 0 : area.getBoundingClientRect().top;
      const height = area instanceof Window ? window.innerHeight : area.clientHeight;
      const line = top + height / 3;
      let at: string | null = shown[0].id;
      for (const item of shown) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) at = item.id;
      }
      // At the very bottom, the last section is the one being read, however short it is.
      const end = area instanceof Window ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 : area.scrollTop + area.clientHeight >= area.scrollHeight - 2;
      setCurrent(end ? shown[shown.length - 1].id : at);
    };
    update();
    area.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      area.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [shown]);

  if (!shown.length) return null;
  if (appearance === "lines") {
    const l = tableOfContentsLinesStyles();
    return (
      <nav aria-label={title} className={l.root({ className })} {...props}>
        {/* The lines are the links for the keyboard; the card repeats them, named, for the pointer. */}
        <ul className={l.rail()}>
          {shown.map((item) => (
            <li key={item.id} className="flex">
              <a
                href={`#${item.id}`}
                aria-label={item.label}
                aria-current={current === item.id ? "location" : undefined}
                className={l.railLink()}
                onClick={() => setCurrent(item.id)}
                onFocus={(e) => setFocused(e.currentTarget.matches(":focus-visible") ? item.id : null)}
                onBlur={() => setFocused(null)}
              >
                <Line current={current === item.id} className={l.line()} />
              </a>
            </li>
          ))}
        </ul>
        <div className={l.card()} aria-hidden>
          {shown.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              tabIndex={-1}
              aria-current={current === item.id ? "location" : undefined}
              data-focused={focused === item.id || undefined}
              className={l.row()}
              onClick={() => setCurrent(item.id)}
            >
              <span className={l.label()}>{item.label}</span>
              <span className={l.lineSlot()}>
                <Line current={current === item.id} className={l.line()} />
              </span>
            </a>
          ))}
        </div>
      </nav>
    );
  }
  return (
    <nav aria-label={title} className={s.root({ className })} {...props}>
      <p className={s.title()}>{title}</p>
      <ul className={s.list()}>
        {shown.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={current === item.id ? "location" : undefined}
              className={s.link()}
              onClick={() => setCurrent(item.id)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
