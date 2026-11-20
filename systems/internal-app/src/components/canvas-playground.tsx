"use client";

// CanvasPlayground: one component on a canvas, with controls for its
// properties beside it and its code under it. Change a control and the
// component and the code follow.
//
//   CanvasPlayground
//   ├─ header        title, reset
//   ├─ content row
//   │  ├─ canvas     the component, live, on a dot grid
//   │  └─ properties one control per property
//   └─ footer        the code for what's on the canvas, with copy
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

import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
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

export type CanvasPlaygroundProps<C extends Record<string, PlaygroundControl>> = {
  /** The header's title, like the component's name. */
  title: ReactNode;
  /** One control per property, built with `control.enum`, `control.boolean` or `control.text`. */
  controls: C;
  /** Draws the component from the current values. */
  children: (values: PlaygroundValues<C>) => ReactNode;
  /** The component's name in the generated code. Leave out for no footer. */
  name?: string;
  /** Extra things in the header, before reset. */
  actions?: ReactNode;
  className?: string;
};

export function CanvasPlayground<const C extends Record<string, PlaygroundControl>>({
  title,
  controls,
  children,
  name,
  actions,
  className,
}: CanvasPlaygroundProps<C>) {
  const initial = () => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, initialOf(c)]));
  const [values, setValues] = useState<Record<string, unknown>>(initial);
  const changed = Object.entries(controls).some(([k, c]) => values[k] !== initialOf(c));

  return (
    // At most 512px tall: the header and footer keep their size, the content row gives way, and the
    // properties panel scrolls when its controls don't fit. The canvas never gets shorter than 240px.
    <div className={cn("flex max-h-128 min-w-0 flex-col overflow-hidden rounded-md bg-primary material-small", className)}>
      <div className="flex shrink-0 items-center gap-2 border-b border-divider-secondary py-2 pr-2 pl-4">
        <span className="min-w-0 flex-1 truncate text-label-14-medium text-primary">{title}</span>
        {actions}
        <IconButton icon={<ArrowCounterClockwise />} label="Reset properties" size="sm" disabled={!changed} onClick={() => setValues(initial())} />
      </div>
      <div className="flex min-h-60 flex-1">
        <div className="flex min-w-0 flex-1 items-center justify-center overflow-auto bg-secondary bg-[radial-gradient(var(--border-color-tertiary)_1px,transparent_1px)] bg-size-[16px_16px] p-8">
          {children(values as PlaygroundValues<C>)}
        </div>
        <div
          role="group"
          aria-label="Properties"
          className="flex w-panel shrink-0 flex-col gap-4 overflow-y-auto border-l border-divider-secondary p-4 [scrollbar-width:thin] *:shrink-0"
        >
          {Object.entries(controls).map(([key, c]) => (
            <ControlRow key={key} name={key} c={c} value={values[key]} onChange={(v) => setValues((prev) => ({ ...prev, [key]: v }))} />
          ))}
        </div>
      </div>
      {name ? (
        // p-1 plus the code block's own row padding: 8px top and bottom, 16px left, 8px right, like the header.
        <div className="shrink-0 border-t border-divider-secondary p-1">
          <CodeBlock frame={false} language="tsx" code={jsx(name, controls, values)} />
        </div>
      ) : null}
    </div>
  );
}
