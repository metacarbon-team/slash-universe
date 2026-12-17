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

import { useEffect, useState, type ComponentProps } from "react";
import { tv } from "../lib/tv";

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

export type TableOfContentsItem = { id: string; label: string };

export type TableOfContentsProps = Omit<ComponentProps<"nav">, "children"> & {
  /** The sections, in order. Leave out to read them from the page, with `scope`. */
  items?: TableOfContentsItem[];
  /** Where to read the sections from, as a CSS selector, when there are no items: each `section[id]` in it, named by its first heading. */
  scope?: string;
  /** Over the list. "On this page" unless set. */
  title?: string;
};

/** The first element up from this one that scrolls, or the window. */
function scroller(el: Element | null): HTMLElement | Window {
  for (let node = el?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return window;
}

export function TableOfContents({ items, scope, title = "On this page", className, ...props }: TableOfContentsProps) {
  const s = tableOfContentsStyles();
  const [found, setFound] = useState<TableOfContentsItem[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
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
