"use client";

// Playground: components live on a dot grid, for the design system's pages. Every part but the
// canvas, the dot grid itself, is optional, and shows only when you give it something:
//
//   Playground
//   ├─ header        when there's a title
//   │  ├─ title
//   │  ├─ description  when there's one: a line under the title
//   │  └─ actions, then reset and expand if there are properties
//   ├─ content row
//   │  ├─ canvas     always: the components, live, on a dot grid
//   │  │  └─ stage   when resizable: narrows from a handle on its right edge
//   │  └─ properties when there are controls: one per property
//   └─ footer        when there's code: given as `code`, or made from the properties; on a plain
//                    canvas, it starts collapsed, a Code row that opens it
//
// As a plain canvas, as many as a page needs, for sizes, traits or a change
// to the API:
//
//   <Playground title="Sizes" description="Small is for table rows and toolbars." code={`<Button size="sm">Small</Button>`}>
//     <Playground.Item caption="sm">
//       <Button size="sm">Small</Button>
//     </Playground.Item>
//   </Playground>
//
// Playground.Item puts a small caption under one thing on the canvas,
// like the variant or size it shows. Captions line up along the bottom.
//
// As the playground, one per page, with properties:
//
//   <Playground
//     title="Button"
//     name="Button"
//     controls={{
//       children: control.text("Save draft", { label: "Label" }),
//       variant: control.enum(["default", "cta", "ghost", "danger", "danger-bold"]),
//       disabled: control.boolean(),
//     }}
//   >
//     {(p) => <Button variant={p.variant} disabled={p.disabled}>{p.children}</Button>}
//   </Playground>
//
// Any canvas can expand, to see an example at the pane's size: it lays itself over the content
// pane it scrolls in, in place, so its values and whatever the component keeps (a sort, a picked
// row) stay as they were. The expand button sits in the header, or on the canvas's top right when
// there's no header.

import { ArrowCounterClockwise, Check, Copy, CornersIn, CornersOut } from "@phosphor-icons/react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/tv";
import { CodeBlock } from "./code-block";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";
import { Field } from "./field";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { SegmentedControl } from "./segmented-control";
import { Select } from "./select";
import { Switch } from "./switch";

// ---- Controls ---------------------------------------------------------------------------

type Shared<V> = {
  /** The control's label. Defaults to the property name in sentence case; `children` reads "Label". */
  label?: string;
  /** How the property reads in the code. Return null to leave it out. */
  code?: (value: V) => string | null;
};

export type PlaygroundControl =
  | (Shared<string> & {
      type: "enum";
      options: readonly string[];
      /** The component's default. First option when left out. Left out of the code when picked. */
      default?: string;
      /** A segmented control or a select. Up to three options are segmented by default. */
      as?: "segmented" | "select";
    })
  | (Shared<boolean> & { type: "boolean"; default?: boolean })
  | (Shared<string> & { type: "text"; default?: string; placeholder?: string });

type ValueOf<C> = C extends { type: "boolean" } ? boolean : C extends { type: "enum"; options: readonly (infer O)[] } ? O : string;

/** The values a playground passes to its children, typed from its controls. */
export type PlaygroundValues<C extends Record<string, PlaygroundControl>> = { -readonly [K in keyof C]: ValueOf<C[K]> };

/** Control builders, so option lists keep their literal types. */
export const control = {
  enum<const O extends readonly string[]>(options: O, opts: Shared<O[number]> & { default?: O[number]; as?: "segmented" | "select" } = {}) {
    return { type: "enum" as const, options, ...opts, code: opts.code as ((value: string) => string | null) | undefined };
  },
  boolean(opts: Shared<boolean> & { default?: boolean } = {}) {
    return { type: "boolean" as const, ...opts };
  },
  text(defaultValue = "", opts: Shared<string> & { placeholder?: string } = {}) {
    return { type: "text" as const, default: defaultValue, ...opts };
  },
};

// The controls, their values and their code are shared with Canvas spec, which draws the component
// in a frame of its own.
export const initialOf = (c: PlaygroundControl) => (c.type === "enum" ? (c.default ?? c.options[0]) : c.type === "boolean" ? (c.default ?? false) : (c.default ?? ""));

/** "iconEnd" reads "Icon end"; "children" reads "Label". */
const labelOf = (key: string, c: PlaygroundControl) =>
  c.label ?? (key === "children" ? "Label" : key.replace(/([A-Z])/g, " $1").toLowerCase().replace(/^./, (s) => s.toUpperCase()));

/** Text as a prop's value, and as children: an expression when plain JSX would read it as code. */
const attr = (key: string, text: string) => (/["&\\\n]/.test(text) ? `${key}={${JSON.stringify(text)}}` : `${key}="${text}"`);
const child = (text: string) => (/[<>{}&\n]|^\s|\s$/.test(text) ? `{${JSON.stringify(text)}}` : text);

/** The JSX for the current values. Defaults are left out, as they would be in real code. */
export function jsx(name: string, controls: Record<string, PlaygroundControl>, values: Record<string, unknown>) {
  const attrs: string[] = [];
  let children = "";
  for (const [key, c] of Object.entries(controls)) {
    const v = values[key];
    if (c.code) {
      const s = (c.code as (value: unknown) => string | null)(v);
      if (key === "children") children = s ?? "";
      else if (s) attrs.push(s);
      continue;
    }
    if (key === "children") {
      children = child(String(v));
      continue;
    }
    if (v === initialOf(c)) continue;
    if (c.type === "boolean") attrs.push(v ? key : `${key}={false}`);
    else attrs.push(attr(key, String(v)));
  }
  const open = [name, ...attrs].join(" ");
  return children ? `<${open}>${children}</${name}>` : `<${open} />`;
}

export function ControlRow({ name, c, value, onChange }: { name: string; c: PlaygroundControl; value: unknown; onChange: (v: unknown) => void }) {
  const label = labelOf(name, c);
  if (c.type === "boolean") {
    return <Switch label={label} checked={value as boolean} onCheckedChange={onChange} className="text-label-13-medium" />;
  }
  if (c.type === "text") {
    return (
      <Field label={label}>
        <Input size="sm" value={value as string} placeholder={c.placeholder} onValueChange={onChange} />
      </Field>
    );
  }
  const segmented = c.as ? c.as === "segmented" : c.options.length <= 3;
  if (segmented) {
    return (
      <div className="flex flex-col gap-1.5">
        <span aria-hidden className="text-label-13-medium text-primary">
          {label}
        </span>
        <SegmentedControl
          label={label}
          size="sm"
          options={c.options.map((o) => ({ value: o, label: o }))}
          value={value as string}
          onValueChange={onChange}
          className="self-start"
        />
      </div>
    );
  }
  return (
    <Field label={label}>
      <Select size="sm" items={c.options.map((o) => ({ value: o, label: o }))} value={value as string} onValueChange={(v) => v && onChange(v)} />
    </Field>
  );
}

// ---- Expanding -------------------------------------------------------------------------

type Box = { top: number; left: number; width: number; height: number };

/** The nearest ancestor that scrolls: the content pane a playground expands over. */
function paneOf(el: HTMLElement) {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === "auto" || overflowY === "scroll") return p;
  }
  return null;
}

/** The pane's box on screen, or the window's when nothing scrolls. */
function paneBox(el: HTMLElement | null): Box {
  const pane = el ? paneOf(el) : null;
  const r = pane?.getBoundingClientRect() ?? { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

// ---- Stage -----------------------------------------------------------------------------

// What's on a canvas: in a row, 24px apart, wrapping, in the middle. Safely: something wider or
// taller than the canvas starts at its edge and scrolls, instead of spilling off both sides where
// scrolling can't reach its start.
const CANVAS_LAYOUT = "flex-wrap content-center-safe items-center-safe justify-center-safe gap-6";
const STAGE_MIN = 120;

/**
 * A playground's canvas content, in a stage you can narrow from its right edge to see how the
 * component wraps and truncates. Full width until dragged; dragging back out, a double-click, End
 * or Enter fills it again. The stage stays centred, so its edge moves twice as far as the pointer
 * would on its own and keeps up with it.
 */
function Stage({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; width: number } | null>(null);

  const current = () => stageRef.current?.getBoundingClientRect().width ?? 0;
  // The widest it can be: the canvas, inside its padding. Reaching it means full width again.
  const room = () => {
    const canvas = stageRef.current?.parentElement;
    if (!canvas) return Infinity;
    const { paddingLeft, paddingRight } = getComputedStyle(canvas);
    return canvas.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  };
  const resize = (next: number) => setWidth(next >= room() ? null : Math.max(STAGE_MIN, Math.round(next)));

  // When the room shrinks under the set width, like on collapsing the playground, fill it again
  // rather than keep a width the stage can't have.
  useEffect(() => {
    const canvas = stageRef.current?.parentElement;
    if (width === null || !canvas) return;
    const observer = new ResizeObserver(() => {
      if (width >= room()) setWidth(null);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
    // room() reads the canvas each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);

  return (
    <div
      ref={stageRef}
      style={width === null ? undefined : { width }}
      className={cn("relative flex max-w-full min-w-0", CANVAS_LAYOUT, width === null ? "w-full" : "shrink-0")}
    >
      {children}
      {width !== null ? <span className="absolute -top-6 right-0 text-mono-label-12 text-tertiary tabular-nums">{width}px</span> : null}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Canvas width"
        aria-valuemin={STAGE_MIN}
        aria-valuenow={width ?? undefined}
        aria-valuetext={width === null ? "Full width" : `${width}px`}
        tabIndex={0}
        onPointerDown={(e) => {
          // No text selection while dragging; focus the handle by hand instead.
          e.preventDefault();
          e.currentTarget.focus();
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, width: current() };
        }}
        onPointerMove={(e) => {
          if (drag.current) resize(drag.current.width + (e.clientX - drag.current.x) * 2);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onDoubleClick={() => setWidth(null)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 64 : 8;
          if (e.key === "ArrowLeft") resize(current() - step);
          else if (e.key === "ArrowRight") resize(current() + step);
          else if (e.key === "Home") resize(STAGE_MIN);
          else if (e.key === "End" || e.key === "Enter") setWidth(null);
          else return;
          e.preventDefault();
        }}
        className="group absolute inset-y-0 -right-4 flex w-4 cursor-ew-resize touch-none items-center justify-center rounded-xs select-none"
      >
        <span className="h-8 w-1 rounded-full bg-current text-tertiary transition group-hover:text-primary group-focus-visible:text-primary" />
      </div>
    </div>
  );
}

// ---- Playground ------------------------------------------------------------------------

// Where a canvas's title and description go. In "card", the default, they're its header row. In
// "page", on a design system's entry page, a plain canvas's title and description become a section
// heading above it, like the page's other sections, and the playground with properties drops its
// title, since the page's Playground heading names it; its reset and expand buttons keep the row.
const HeadingsContext = createContext<{ where: "card" | "page"; className?: string }>({ where: "card" });

/** Puts the titles of every Playground inside it in the page: a canvas's as a section heading, the playground's not at all. */
export function PlaygroundHeadings({
  className,
  children,
}: {
  /** Classes for each section heading's block, like `mx-auto w-full max-w-170` to keep the headings in a centred text column while the canvases take the full width. */
  className?: string;
  children: ReactNode;
}) {
  return <HeadingsContext.Provider value={{ where: "page", className }}>{children}</HeadingsContext.Provider>;
}

type Shell = {
  /** Extra things in the header, after the title. */
  actions?: ReactNode;
  /** An anchor, so a spec tree's example links can point at this canvas. */
  id?: string;
  /**
   * A handle on the right edge of what's on the canvas, to narrow it and see how it wraps and
   * truncates. For components that fill their space, like a table; a button doesn't need it.
   */
  resizable?: boolean;
  className?: string;
} & (
  | {
      /** A header row with this title. Leave it out for no header. */
      title: ReactNode;
      /** A line under the title: what the canvas shows, or when to use it. Needs a title. */
      description?: ReactNode;
    }
  | { title?: never; description?: never }
);

/** The playground: properties beside the canvas. One per page. */
type WithProperties<C extends Record<string, PlaygroundControl>> = Shell & {
  /** One control per property, built with `control.enum`, `control.boolean` or `control.text`. */
  controls: C;
  /** Draws the component from the current values; `expanded` says whether the playground covers the pane. */
  children: (values: PlaygroundValues<C>, view: { expanded: boolean }) => ReactNode;
  /**
   * Expanded, the canvas drops its padding and its code, and what's on it fills it, like a frame
   * showing a dialog over a whole page.
   */
  fullBleed?: boolean;
  /** The component's name, for the code in the footer. Leave it out for no footer. */
  name?: string;
  /**
   * The footer's code from the current values, instead of `name`, for a component made of several
   * parts, like a Table and its header and rows.
   */
  code?: (values: PlaygroundValues<C>) => string;
};

/** A plain canvas, as many as a page needs: sizes, traits, a change to the API. */
type CanvasOnly = Shell & {
  controls?: never;
  /** What's on the canvas. Several things sit in a row, 24px apart, and wrap. Wrap each in Playground.Item for a caption. */
  children: ReactNode;
  /** Code for the footer. Leave it out for no footer. */
  code?: string;
  name?: never;
  fullBleed?: never;
};

export type PlaygroundProps<C extends Record<string, PlaygroundControl> = Record<string, never>> = WithProperties<C> | CanvasOnly;

export function Playground<const C extends Record<string, PlaygroundControl> = Record<string, never>>(props: PlaygroundProps<C>) {
  const { title, description, actions, id, resizable = false, className, children } = props;
  const controls: Record<string, PlaygroundControl> = props.controls ?? {};
  const hasControls = Object.keys(controls).length > 0;
  const headings = useContext(HeadingsContext);
  const inPage = headings.where === "page";
  // In the page, a plain canvas's title goes above it as a section heading; the playground's goes away.
  const section = inPage && !hasControls && Boolean(title);
  const headerTitle = inPage ? null : title;

  const initial = () => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, initialOf(c)]));
  const [values, setValues] = useState<Record<string, unknown>>(initial);
  const changed = Object.entries(controls).some(([k, c]) => values[k] !== initialOf(c));

  // Expanded, the playground covers the content pane it scrolls in (on the review pages, the panel
  // under the page header), so the sidebar and the header stay put. This is that pane's box.
  const [expanded, setExpanded] = useState<Box | null>(null);
  // The height it leaves behind while expanded, held open so the page under it doesn't move.
  const [held, setHeld] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggle = () => {
    if (!expanded) setHeld(rootRef.current?.offsetHeight ?? 0);
    setExpanded((box) => (box ? null : paneBox(rootRef.current)));
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!expanded || !root) return;
    const pane = paneOf(root);
    // Follow the pane when the window or the pane changes size.
    const follow = () => setExpanded(paneBox(root));
    const observer = new ResizeObserver(follow);
    if (pane) observer.observe(pane);
    window.addEventListener("resize", follow);
    // What the playground covers goes inert, so Tab and screen readers skip it.
    const covered: Element[] = [];
    for (let el: Element = root; el.parentElement && el !== pane; el = el.parentElement) {
      for (const sibling of el.parentElement.children) {
        if (sibling !== el && !sibling.hasAttribute("inert")) {
          sibling.setAttribute("inert", "");
          covered.push(sibling);
        }
      }
      if (el.parentElement === pane) break;
    }
    // Esc collapses it. It listens first (capture), while focus is still wherever it was: if a select
    // or menu is open, focus is in its popup, so Esc closes that instead and leaves the next Esc to this.
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement;
      if (e.key === "Escape" && (active === document.body || root.contains(active))) setExpanded(null);
    };
    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", follow);
      covered.forEach((el) => el.removeAttribute("inert"));
      document.removeEventListener("keydown", onKeyDown, { capture: true });
    };
    // Set up once per expand; following the pane's size updates the box without starting over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(expanded)]);

  const bleed = Boolean(expanded) && Boolean(props.fullBleed);
  const content = typeof children === "function" ? children(values as PlaygroundValues<C>, { expanded: Boolean(expanded) }) : children;
  const code =
    typeof props.code === "function"
      ? props.code(values as PlaygroundValues<C>)
      : hasControls
        ? props.name
          ? jsx(props.name, controls, values)
          : undefined
        : props.code;
  // Every canvas can expand. With a header row the button sits in it; without one, on the canvas's top right.
  // Properties always get the header row, for reset and expand, so nothing floats over the properties panel.
  const hasHeader = Boolean(title && !section) || Boolean(actions) || hasControls;
  const expandButton = (
    <IconButton
      icon={expanded ? <CornersIn /> : <CornersOut />}
      label={expanded ? "Collapse" : "Expand"}
      aria-expanded={Boolean(expanded)}
      size="sm"
      onClick={toggle}
    />
  );

  const card = (
    // The content row is at most 512px tall; the header and footer add to it, so long code is never
    // cut off. Past 512px the canvas and the properties panel scroll. The canvas never gets shorter
    // than 160px, or 240px beside properties. Expanded, it covers the content pane instead, flush with
    // it (no ring, the shell's bottom corners), under popups (z-50) so a select or a tooltip still opens
    // above it; the code takes at most half its height, and the content row takes what's left.
    <>
    {expanded ? <div aria-hidden style={{ height: held }} /> : null}
    <div
      ref={rootRef}
      id={section ? undefined : id}
      style={expanded ?? undefined}
      className={cn(
        "flex min-w-0 scroll-mt-6 flex-col overflow-hidden bg-primary",
        expanded ? "fixed z-40 rounded-b-sm" : "rounded-md material-small",
        className,
      )}
    >
      {hasHeader ? (
        // Actions and the buttons stay on the title's line. Beside them the title gets 4px above and
        // below, so its 20px line centres on their 28px and a description doesn't pull them down.
        <div className="flex shrink-0 items-start gap-2 border-b border-divider-secondary py-2 pr-2 pl-4">
          <div className="flex min-w-0 flex-1 flex-col py-1">
            {headerTitle ? <span className="truncate text-label-14-medium text-primary">{headerTitle}</span> : null}
            {headerTitle && description ? <p className="text-body-13 text-secondary">{description}</p> : null}
          </div>
          {actions}
          {hasControls ? (
            <IconButton icon={<ArrowCounterClockwise />} label="Reset properties" size="sm" disabled={!changed} onClick={() => setValues(initial())} />
          ) : null}
          {expandButton}
        </div>
      ) : null}
      <div className={cn("relative flex flex-1", hasControls ? "min-h-60" : "min-h-40", !expanded && "max-h-128")}>
        {/* No header: the expand button floats on the canvas's top right, over what scrolls under it. */}
        {hasHeader ? null : <div className="absolute top-2 right-2 z-10">{expandButton}</div>}
        {/* Relative, so something absolute in a component on it, like a screen reader's label, stays
            inside the canvas and scrolls with it, rather than stretching the page. */}
        <div
          className={cn(
            // Full bleed, it's a page: no dot grid.
            "relative flex min-w-0 flex-1 overflow-auto bg-primary",
            !bleed && "bg-[radial-gradient(var(--border-color-divider-secondary)_1px,transparent_1px)] bg-size-[16px_16px]",
            bleed ? "items-stretch" : resizable ? "justify-center-safe p-8" : cn(CANVAS_LAYOUT, "p-8"),
          )}
        >
          {resizable ? <Stage>{content}</Stage> : content}
        </div>
        {hasControls ? (
          <div
            role="group"
            aria-label="Properties"
            className="flex w-panel shrink-0 flex-col gap-4 overflow-y-auto border-l border-divider-secondary p-4 [scrollbar-width:thin] *:shrink-0"
          >
            {Object.entries(controls).map(([key, c]) => (
              <ControlRow key={key} name={key} c={c} value={values[key]} onChange={(v) => setValues((prev) => ({ ...prev, [key]: v }))} />
            ))}
          </div>
        ) : null}
      </div>
      {code && !bleed ? (
        // The footer: a Code row, the whole row a button, that opens the code under it. It starts closed,
        // so a page shows what's on its canvases first.
        // The row lines up with the header's 16px, its copy button with the header's buttons, 8px from the
        // edge; copying never opens or closes it. The code block adds its own row padding inside p-1.
        // Expanded, long code takes at most half the playground's height and scrolls; the canvas gets the rest.
        <Collapsible
          defaultOpen={false}
          className={cn("shrink-0 border-t border-divider-secondary", expanded && "max-h-1/2 overflow-y-auto [scrollbar-width:thin]")}
        >
          <div className="flex items-center pr-2">
            <CollapsibleTrigger className="min-w-0 flex-1 self-stretch rounded-none px-4 py-2.5 focus-visible:outline-offset-[-2px]">Code</CollapsibleTrigger>
            <CopyCode code={code} />
          </div>
          <CollapsiblePanel className="gap-0 p-1 pt-0">
            <CodeBlock frame={false} copy={false} language="tsx" code={code} />
          </CollapsiblePanel>
        </Collapsible>
      ) : null}
    </div>
    </>
  );
  if (!section) return card;
  return (
    <section id={id} className="flex min-w-0 scroll-mt-6 flex-col gap-3">
      <div className={cn("flex flex-col gap-1", headings.className)}>
        <h2 className="text-heading-18-semibold text-primary">{title}</h2>
        {description ? <p className="max-w-170 text-body-14 text-secondary">{description}</p> : null}
      </div>
      {card}
    </section>
  );
}

/** The footer's copy button: copies the code, open or closed, and says so for a moment. */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <IconButton
      icon={copied ? <Check /> : <Copy />}
      label={copied ? "Copied" : "Copy code"}
      size="sm"
      onClick={() => navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {})}
    />
  );
}

export type CanvasItemProps = {
  /** What this one shows, usually the prop value: `default`, `cta`, `sm`. */
  caption: ReactNode;
  children: ReactNode;
  className?: string;
};

/**
 * One thing on a canvas with a small caption under it. It stretches to the
 * row's height and keeps its caption at the bottom, so captions line up even
 * when the things above them differ in size. Give it a width, like
 * `w-64 max-w-full`, and something that fills its width, like an input, fills
 * the item, and narrows with a resizable canvas.
 */
function CanvasItem({ caption, children, className }: CanvasItemProps) {
  return (
    <figure className={cn("flex flex-col items-center gap-2 self-stretch", className)}>
      <div className="flex flex-1 items-center justify-center self-stretch">{children}</div>
      <figcaption className="text-mono-label-12 text-tertiary">{caption}</figcaption>
    </figure>
  );
}

Playground.Item = CanvasItem;
