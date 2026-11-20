"use client";

// CanvasPlayground: components on a canvas. Every part but the canvas is
// optional, and shows only when you give it something:
//
//   CanvasPlayground
//   ├─ header        when there's a title
//   │  ├─ title
//   │  ├─ description  when there's one: a line under the title
//   │  └─ actions, then reset and full screen if there are properties
//   ├─ content row
//   │  ├─ canvas     always: the components, live, on a dot grid
//   │  └─ properties when there are controls: one per property
//   └─ footer        when there's code: given as `code`, or made from the properties
//
// As a plain canvas, as many as a page needs, for sizes, traits or a change
// to the API:
//
//   <CanvasPlayground title="Sizes" description="Small is for table rows and toolbars." code={`<Button size="sm">Small</Button>`}>
//     <CanvasPlayground.Item caption="sm">
//       <Button size="sm">Small</Button>
//     </CanvasPlayground.Item>
//   </CanvasPlayground>
//
// CanvasPlayground.Item puts a small caption under one thing on the canvas,
// like the variant or size it shows. Captions line up along the bottom.
//
// As the playground, one per page, with properties:
//
//   <CanvasPlayground
//     title="Button"
//     name="Button"
//     controls={{
//       children: control.text("Save draft", { label: "Label" }),
//       variant: control.enum(["default", "cta", "ghost", "danger", "danger-bold"]),
//       disabled: control.boolean(),
//     }}
//   >
//     {(p) => <Button variant={p.variant} disabled={p.disabled}>{p.children}</Button>}
//   </CanvasPlayground>
//
// A playground with properties can go full screen, for big components like a
// table: it lays itself over the whole window, in place, so its values and
// whatever the component keeps (a sort, a picked row) stay as they were.

import { ArrowCounterClockwise, CornersIn, CornersOut } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/tv";
import { CodeBlock } from "./code-block";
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

const initialOf = (c: PlaygroundControl) => (c.type === "enum" ? (c.default ?? c.options[0]) : c.type === "boolean" ? (c.default ?? false) : (c.default ?? ""));

/** "iconEnd" reads "Icon end"; "children" reads "Label". */
const labelOf = (key: string, c: PlaygroundControl) =>
  c.label ?? (key === "children" ? "Label" : key.replace(/([A-Z])/g, " $1").toLowerCase().replace(/^./, (s) => s.toUpperCase()));

/** The JSX for the current values. Defaults are left out, as they would be in real code. */
function jsx(name: string, controls: Record<string, PlaygroundControl>, values: Record<string, unknown>) {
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
      children = String(v);
      continue;
    }
    if (v === initialOf(c)) continue;
    if (c.type === "boolean") attrs.push(v ? key : `${key}={false}`);
    else attrs.push(`${key}="${v}"`);
  }
  const open = [name, ...attrs].join(" ");
  return children ? `<${open}>${children}</${name}>` : `<${open} />`;
}

function ControlRow({ name, c, value, onChange }: { name: string; c: PlaygroundControl; value: unknown; onChange: (v: unknown) => void }) {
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

// ---- Playground ------------------------------------------------------------------------

type Shell = {
  /** Extra things in the header, after the title. */
  actions?: ReactNode;
  /** An anchor, so a spec tree's example links can point at this canvas. */
  id?: string;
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
  /** Draws the component from the current values. */
  children: (values: PlaygroundValues<C>) => ReactNode;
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
  /** What's on the canvas. Several things sit in a row, 24px apart, and wrap. Wrap each in CanvasPlayground.Item for a caption. */
  children: ReactNode;
  /** Code for the footer. Leave it out for no footer. */
  code?: string;
  name?: never;
};

export type CanvasPlaygroundProps<C extends Record<string, PlaygroundControl> = Record<string, never>> = WithProperties<C> | CanvasOnly;

export function CanvasPlayground<const C extends Record<string, PlaygroundControl> = Record<string, never>>(props: CanvasPlaygroundProps<C>) {
  const { title, description, actions, id, className, children } = props;
  const controls: Record<string, PlaygroundControl> = props.controls ?? {};
  const hasControls = Object.keys(controls).length > 0;
  const trailing = Boolean(actions) || hasControls;

  const initial = () => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, initialOf(c)]));
  const [values, setValues] = useState<Record<string, unknown>>(initial);
  const changed = Object.entries(controls).some(([k, c]) => values[k] !== initialOf(c));

  const [fullScreen, setFullScreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Esc leaves full screen. It listens first (capture), while focus is still wherever it was: if a
  // select or menu is open, focus is in its popup, so Esc closes that instead and leaves the next Esc
  // to this.
  useEffect(() => {
    if (!fullScreen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const active = document.activeElement;
      if (e.key === "Escape" && (active === document.body || rootRef.current?.contains(active))) setFullScreen(false);
    };
    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => document.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [fullScreen]);

  // In full screen, Tab goes round the playground and never reaches the page under it.
  const keepTabInside = (e: KeyboardEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!fullScreen || e.key !== "Tab" || !root || !root.contains(e.target as Node)) return;
    const focusable = [...root.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex]")].filter(
      (el) => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length > 0,
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  const content = typeof children === "function" ? children(values as PlaygroundValues<C>) : children;
  const code =
    typeof props.code === "function"
      ? props.code(values as PlaygroundValues<C>)
      : hasControls
        ? props.name
          ? jsx(props.name, controls, values)
          : undefined
        : props.code;

  return (
    // At most 512px tall: the header and footer keep their size, the content row gives way, and the
    // properties panel scrolls when its controls don't fit. The canvas never gets shorter than 160px,
    // or 240px beside properties. Full screen, it covers the window instead, under popups (z-50) so a
    // select or a tooltip still opens above it.
    <div
      ref={rootRef}
      id={id}
      role={fullScreen ? "dialog" : undefined}
      aria-modal={fullScreen || undefined}
      aria-labelledby={fullScreen && title ? titleId : undefined}
      onKeyDown={keepTabInside}
      className={cn(
        "flex max-h-128 min-w-0 scroll-mt-6 flex-col overflow-hidden rounded-md bg-primary material-small",
        className,
        fullScreen && "fixed inset-0 z-40 max-h-none rounded-none",
      )}
    >
      {title || actions ? (
        // Actions and the buttons stay on the title's line. Beside them the title gets 4px above and
        // below, so its 20px line centres on their 28px and a description doesn't pull them down.
        <div className="flex shrink-0 items-start gap-2 border-b border-divider-secondary py-2 pr-2 pl-4">
          <div className={cn("flex min-w-0 flex-1 flex-col", trailing && "py-1")}>
            <span id={titleId} className="truncate text-label-14-medium text-primary">
              {title}
            </span>
            {title && description ? <p className="text-body-13 text-secondary">{description}</p> : null}
          </div>
          {actions}
          {hasControls ? (
            <>
              <IconButton icon={<ArrowCounterClockwise />} label="Reset properties" size="sm" disabled={!changed} onClick={() => setValues(initial())} />
              <IconButton
                icon={fullScreen ? <CornersIn /> : <CornersOut />}
                label={fullScreen ? "Exit full screen" : "Full screen"}
                size="sm"
                onClick={() => setFullScreen((on) => !on)}
              />
            </>
          ) : null}
        </div>
      ) : null}
      <div className={cn("flex flex-1", hasControls ? "min-h-60" : "min-h-40")}>
        <div className="flex min-w-0 flex-1 flex-wrap content-center items-center justify-center gap-6 overflow-auto bg-secondary bg-[radial-gradient(var(--border-color-tertiary)_1px,transparent_1px)] bg-size-[16px_16px] p-8">
          {content}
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
      {code ? (
        // p-1 plus the code block's own row padding: 8px top and bottom, 16px left, 8px right, like the header.
        <div className="shrink-0 border-t border-divider-secondary p-1">
          <CodeBlock frame={false} language="tsx" code={code} />
        </div>
      ) : null}
    </div>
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
 * when the things above them differ in size.
 */
function CanvasItem({ caption, children, className }: CanvasItemProps) {
  return (
    <figure className={cn("flex flex-col items-center gap-2 self-stretch", className)}>
      <div className="flex flex-1 items-center justify-center">{children}</div>
      <figcaption className="text-mono-label-12 text-tertiary">{caption}</figcaption>
    </figure>
  );
}

CanvasPlayground.Item = CanvasItem;
