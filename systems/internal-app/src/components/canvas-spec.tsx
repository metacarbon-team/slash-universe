"use client";

// Canvas spec: the spec page of one proposed component on a canvas's components page. A fixed 1080px
// wide, as tall as what's in it, with the same sections in the same order on every component:
//
//   CanvasSpec
//   ├─ CanvasSpecHeader       what it's called, where it sits, that it's new
//   ├─ CanvasSpecSection      Playground
//   │  └─ CanvasSpecPlayground   the component and its settings, a CanvasSpecSettings
//   ├─ CanvasSpecSection      Parts
//   │  └─ CanvasSpecParts        new, or a link to the design system
//   ├─ CanvasSpecSection      States
//   │  └─ CanvasSpecStateList    every state, a CanvasSpecStateItem each
//   ├─ CanvasSpecSection      Anatomy
//   │  ├─ CanvasSpecStage with CanvasSpecCallouts, in a CanvasSpecStates when it needs several states
//   │  └─ CanvasSpecMeasures     what each part measures
//   └─ CanvasSpecSection      Behavior
//      └─ CanvasSpecBehavior     what people do, and what happens
//
// Pages sit on the board as a tree, left to right; CanvasSpecConnector draws its lines. Variants of
// a component each have a tree, one under another, with a CanvasDirection to the left. The
// component itself is drawn by the caller, like a prototype's frame, in a CanvasSpecStage.

import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { Fragment, useId, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import type { CanvasConnectorPoint } from "./canvas-frame";
import { CodeBlock } from "./code-block";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";
import { IconButton } from "./icon-button";
import { Kbd } from "./kbd";
import { ControlRow, CopyCode, initialOf, jsx, type PlaygroundControl } from "./playground";

/** A spec page's width, in px. Its height follows what's in it. */
export const CANVAS_SPEC_WIDTH = 1080;
/** Where a tree's lines meet a page: they leave its right edge level with the title, and arrive on its top edge. */
export const CANVAS_SPEC_ANCHOR = { out: 94, in: 80 } as const;

export const canvasSpecStyles = tv({
  slots: {
    root: "flex w-270 flex-col gap-12 rounded-lg bg-primary p-10 text-left text-primary material-small",
    card: "rounded-md material-small",
    stage: "relative flex min-w-0 flex-1 items-center justify-center rounded-md bg-primary bg-[radial-gradient(var(--border-color-secondary)_1px,transparent_1px)] bg-size-[16px_16px]",
    link: "inline-flex shrink-0 items-center gap-1 rounded-sm bg-muted px-1.5 py-0.5 text-label-12 text-secondary transition hover:bg-selected hover:text-primary [&_svg]:size-icon-sm [&_svg]:shrink-0",
    fresh: "inline-flex shrink-0 items-center rounded-sm bg-inverse-primary px-1.5 py-0.5 text-label-12-medium text-inverse-primary",
    row: "border-t border-divider-secondary first:border-t-0",
    marker: "flex size-5 shrink-0 items-center justify-center rounded-full bg-inverse-primary text-mono-label-11 text-inverse-primary tabular-nums",
    connector: "fill-none stroke-(--border-color-primary)",
  },
});
const s = canvasSpecStyles();

// ---- The page ------------------------------------------------------------------------------

export type CanvasSpecProps = ComponentProps<"article">;

/** One component's spec page, 1080px wide. Its sections are its children, 48px apart. */
export function CanvasSpec({ className, ...props }: CanvasSpecProps) {
  return <article className={s.root({ className })} {...props} />;
}

export type CanvasSpecHeaderProps = {
  /** The component's name, like Composer. */
  title: string;
  /** The components it sits in, outermost first, like ["Chat"]. */
  path?: string[];
  /** What it is and what it's for, in a sentence or two. */
  description?: ReactNode;
  /** The system component it changes, when it restyles or rebuilds one: its name, linked to its page. In place of "New component". */
  base?: { name: string; href: string };
  className?: string;
};

/** The badge, then the path and name, then what it's for. */
export function CanvasSpecHeader({ title, path = [], description, base, className }: CanvasSpecHeaderProps) {
  return (
    <header className={cn("flex flex-col items-start gap-4", className)}>
      {base ? (
        <a href={base.href} target="_blank" rel="noreferrer" className={s.link()}>
          Changes {base.name} <ArrowUpRight aria-hidden />
        </a>
      ) : (
        <span className={s.fresh()}>New component</span>
      )}
      <div className="flex max-w-170 flex-col gap-2">
        <h2 className="text-heading-28-semibold text-primary">
          {path.map((p, i) => (
            <span key={i} className="text-tertiary">
              {p} <span aria-hidden>/</span>{" "}
            </span>
          ))}
          {title}
        </h2>
        {description ? <p className="text-body-16 text-secondary">{description}</p> : null}
      </div>
    </header>
  );
}

export type CanvasSpecSectionProps = Omit<ComponentProps<"section">, "title"> & {
  /** Playground, Parts, States, Anatomy or Behavior. */
  title: string;
  /** What the section shows, or how to use it. */
  note?: ReactNode;
  /** Buttons at the right end of the title. */
  actions?: ReactNode;
  /** Nothing's written yet: a quiet line says so. Children still show, like the section's comment pins. */
  empty?: boolean;
};

export function CanvasSpecSection({ title, note, actions, empty = false, className, children, ...props }: CanvasSpecSectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("relative flex flex-col gap-4", className)} {...props}>
      <div className="flex items-end gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 id={id} className="text-heading-18-semibold text-primary">
            {title}
          </h3>
          {note && !empty ? <p className="text-body-14 text-secondary">{note}</p> : null}
        </div>
        {actions && !empty ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      </div>
      {empty ? <p className="text-body-14 text-tertiary">Not written yet.</p> : null}
      {children}
    </section>
  );
}

// ---- Stage ------------------------------------------------------------------------------

export type CanvasSpecStageProps = ComponentProps<"div">;

/** The dot grid a component is drawn on, in its middle. */
export function CanvasSpecStage({ className, ...props }: CanvasSpecStageProps) {
  return <div className={s.stage({ className })} {...props} />;
}

// ---- Playground -------------------------------------------------------------------------

export type CanvasSpecControl = {
  /** The component's prop. */
  prop: string;
  control: PlaygroundControl;
  /** The heading it sits under, like Look, Parts or Content. */
  group?: string;
  /** The setting it belongs to, by prop: indented under it, and there only while that switch is on, or that choice is one of `is`. */
  under?: string;
  /** With `under` a choice: the values it shows for, like ["Twin"]. */
  is?: string[];
};

/** Whether a setting is in play: one under a switch that's off, or under another choice, isn't. */
const inPlay = (c: CanvasSpecControl, values: Record<string, string | boolean>) =>
  !c.under || (c.is ? c.is.includes(String(values[c.under])) : values[c.under] === true);

export type CanvasSpecPlaygroundProps = {
  controls: CanvasSpecControl[];
  values: Record<string, string | boolean>;
  onValueChange: (prop: string, value: string | boolean) => void;
  /** The component's name in code, like Composer: its code, with the values set here, opens at the bottom. Leave it out for no code. */
  name?: string;
  /** The component: a CanvasSpecStage with it drawn inside. */
  children: ReactNode;
  className?: string;
};

/** The value each control starts with, by prop: what a playground opens on, and what its reset goes back to. */
export const canvasSpecDefaults = (controls: CanvasSpecControl[]): Record<string, string | boolean> =>
  Object.fromEntries(controls.map((c) => [c.prop, initialOf(c.control)]));

export type CanvasSpecSettingsProps = Pick<CanvasSpecPlaygroundProps, "controls" | "values" | "onValueChange" | "className">;

/** A playground's settings in their groups, on their own: beside the component on its page, and in full screen's panel. */
export function CanvasSpecSettings({ controls, values, onValueChange, className }: CanvasSpecSettingsProps) {
  // A nested setting shows under its own, so a group of only those has nothing to head.
  const groups = [...new Set(controls.filter((c) => !c.under).map((c) => c.group))];
  const row = (c: CanvasSpecControl) => (
    <ControlRow name={c.prop} c={c.control} value={values[c.prop]} onChange={(value) => onValueChange(c.prop, value as string | boolean)} />
  );
  return (
    <div role="group" aria-label="Settings" className={cn("flex flex-col", className)}>
      {groups.map((group) => (
        <div key={group ?? ""} role="group" aria-label={group} className={cn(s.row(), "flex flex-col gap-4 p-4")}>
          {group ? (
            <span aria-hidden className="text-label-12 text-tertiary">
              {group}
            </span>
          ) : null}
          {controls
            .filter((c) => c.group === group && !c.under)
            .map((c) => {
              const nested = controls.filter((n) => n.under === c.prop && inPlay(n, values));
              return (
                <Fragment key={c.prop}>
                  {row(c)}
                  {nested.length ? (
                    <div className="flex flex-col gap-4 border-l border-divider-primary pl-4">
                      {nested.map((n) => (
                        <Fragment key={n.prop}>{row(n)}</Fragment>
                      ))}
                    </div>
                  ) : null}
                </Fragment>
              );
            })}
        </div>
      ))}
    </div>
  );
}

/** The component beside its settings, and its code under them. */
export function CanvasSpecPlayground({ controls, values, onValueChange, name, children, className }: CanvasSpecPlaygroundProps) {
  // A setting that isn't in play isn't in the code.
  const code = name ? jsx(name, Object.fromEntries(controls.filter((c) => inPlay(c, values)).map((c) => [c.prop, c.control])), values) : null;
  return (
    <div className={s.card({ className })}>
      <div className="flex min-h-60">
        {children}
        {controls.length ? (
          <CanvasSpecSettings controls={controls} values={values} onValueChange={onValueChange} className="w-panel shrink-0 border-l border-divider-secondary" />
        ) : null}
      </div>
      {code ? (
        <Collapsible className="border-t border-divider-secondary">
          <div className="flex items-center pr-2">
            <CollapsibleTrigger className="min-w-0 flex-1 self-stretch rounded-md px-4 py-2.5 focus-visible:outline-offset-[-2px]">Code</CollapsibleTrigger>
            <CopyCode code={code} />
          </div>
          <CollapsiblePanel className="gap-0 p-1 pt-0">
            <CodeBlock frame={false} copy={false} language="tsx" code={code} />
          </CollapsiblePanel>
        </Collapsible>
      ) : null}
    </div>
  );
}

// ---- Parts ------------------------------------------------------------------------------

export type CanvasSpecPartProps = {
  /** What it's called, like Send button. */
  name: string;
  /** What it is, in a few words. */
  note: ReactNode;
  /** The design system component it is, linked to its page there. Without it, the part is new. */
  component?: { name: string; href: string };
  /** It has a spec page of its own on the board: goes there. */
  onOpen?: () => void;
};

export function CanvasSpecParts({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn("flex flex-col border-y border-divider-secondary", className)} {...props} />;
}

export function CanvasSpecPart({ name, note, component, onOpen }: CanvasSpecPartProps) {
  return (
    <li className={cn(s.row(), "flex min-h-11 items-center gap-4 py-2")}>
      <span className="w-56 shrink-0 text-label-14-medium text-primary">{name}</span>
      <span className="min-w-0 flex-1 text-body-14 text-secondary">{note}</span>
      <span className="flex w-60 shrink-0 items-center justify-between gap-2">
        {component ? (
          <a href={component.href} target="_blank" rel="noreferrer" className={s.link()}>
            {component.name} <ArrowUpRight aria-hidden />
            <span className="sr-only">, in the design system</span>
          </a>
        ) : (
          <span className={s.fresh()}>New</span>
        )}
        {onOpen ? <IconButton size="sm" icon={<ArrowRight />} label={`Go to ${name}`} onClick={onOpen} /> : null}
      </span>
    </li>
  );
}

// ---- States -----------------------------------------------------------------------------

export type CanvasSpecStateListProps = {
  /** Names the list, like Composer's states. */
  label: string;
  /** The group's name, over its states, when the component has several groups. */
  title?: string;
  /** A CanvasSpecStateItem for each state. */
  children: ReactNode;
} & Omit<ComponentProps<"div">, "title" | "children">;

/** Every state, one under another. All are as tall as the tallest, so the list keeps an even rhythm. */
export function CanvasSpecStateList({ label, title, children, className, ...props }: CanvasSpecStateListProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      {title ? <h4 className="text-heading-16-semibold text-primary">{title}</h4> : null}
      <ul aria-label={title ? `${label}, ${title}` : label} className="grid auto-rows-fr gap-6">
        {children}
      </ul>
    </div>
  );
}

export type CanvasSpecStateItemProps = {
  /** The state, like Focus. */
  title: string;
  /** When it happens, or what's different. */
  note?: ReactNode;
  /** The state: a CanvasSpecStage with it drawn inside. */
  children: ReactNode;
} & Omit<ComponentProps<"li">, "title" | "children">;

/** One state: its name and note in a narrow column, and the component in the rest of the width. */
export function CanvasSpecStateItem({ title, note, children, className, ...props }: CanvasSpecStateItemProps) {
  return (
    <li className={cn("flex gap-6", className)} {...props}>
      <div className="flex w-44 shrink-0 flex-col gap-0.5">
        <p className="text-label-14-medium text-primary">{title}</p>
        {note ? <p className="text-body-13 text-secondary">{note}</p> : null}
      </div>
      {children}
    </li>
  );
}

export type CanvasSpecState = {
  id: string;
  title: string;
  /** Open comments on it. */
  comments?: number;
};

export type CanvasSpecStatesProps = {
  /** The states, in groups. One group without a title is a plain list. */
  groups: { title?: string; states: CanvasSpecState[] }[];
  /** The state that's drawn, by id. */
  value: string;
  onValueChange: (id: string) => void;
  /** Names the list, like Composer's states. */
  label: string;
  /** The picked state's name and what it is, over the drawing. */
  title: ReactNode;
  note?: ReactNode;
  /** The picked state: a CanvasSpecStage with it drawn inside. */
  children: ReactNode;
  className?: string;
};

/** A few states to switch between, one drawn at a time: an anatomy whose parts are never all there at once. Arrow keys step through them. The States section shows every one, in a CanvasSpecStateList. */
export function CanvasSpecStates({ groups, value, onValueChange, label, title, note, children, className }: CanvasSpecStatesProps) {
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const ids = groups.flatMap((g) => g.states.map((state) => state.id));

  const onKeyDown = (event: KeyboardEvent) => {
    const at = ids.indexOf(value);
    const next = event.key === "ArrowDown" ? at + 1 : event.key === "ArrowUp" ? at - 1 : event.key === "Home" ? 0 : event.key === "End" ? ids.length - 1 : null;
    if (next === null) return;
    // The board pans on arrow keys; in the list they pick.
    event.preventDefault();
    event.stopPropagation();
    const to = Math.min(ids.length - 1, Math.max(0, next));
    onValueChange(ids[to]);
    list.current?.querySelectorAll<HTMLElement>("[role=option]")[to]?.focus({ preventScroll: true });
  };

  return (
    <div className={s.card({ className: cn("flex", className) })}>
      <div ref={list} role="listbox" aria-label={label} className="flex w-55 shrink-0 flex-col gap-3 border-r border-divider-secondary p-2" onKeyDown={onKeyDown}>
        {groups.map((group, i) => (
          <div key={i} role="group" aria-labelledby={group.title ? `${id}-${i}` : undefined} className="flex flex-col gap-0.5">
            {group.title ? (
              <span id={`${id}-${i}`} className="px-2 pt-1 pb-1 text-label-12 text-tertiary">
                {group.title}
              </span>
            ) : null}
            {group.states.map((state) => {
              const selected = state.id === value;
              return (
                <button
                  key={state.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => onValueChange(state.id)}
                  className={cn(
                    "flex h-control-sm shrink-0 items-center gap-2 rounded-sm px-2 text-left transition",
                    selected ? "bg-muted text-label-13-medium text-primary" : "text-label-13 text-secondary hover:bg-tertiary hover:text-primary",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{state.title}</span>
                  {state.comments ? (
                    <span className="shrink-0 text-label-12 text-tertiary tabular-nums">
                      {state.comments}
                      <span className="sr-only"> open {state.comments === 1 ? "comment" : "comments"}</span>
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col gap-0.5 border-b border-divider-secondary px-4 py-3">
          <p className="text-label-14-medium text-primary">{title}</p>
          {note ? <p className="text-body-13 text-secondary">{note}</p> : null}
        </div>
        {children}
      </div>
    </div>
  );
}

// ---- Anatomy ----------------------------------------------------------------------------

/** A part's box on the stage, in px from its top left, and its number in the table. */
export type CanvasSpecCallout = { number: number; x: number; y: number; width: number; height: number };

export type CanvasSpecCalloutsProps = {
  /** The stage's size, in px. */
  width: number;
  height: number;
  parts: CanvasSpecCallout[];
  className?: string;
};

/** How far outside the component its numbers sit, from their middles, and how close two can be. */
const CALLOUT_OUT = 40;
const CALLOUT_GAP = 24;
const CALLOUT_R = 10;

/** How far in from a part's corner a line comes down on its top. */
const CALLOUT_INSET = 8;

/** Where a line from `at` meets a part's edge: straight across when the edge reaches that far, else its nearest point. */
function onEdge(at: number, start: number, size: number) {
  // Close to a corner beats a tiny turn.
  const inset = Math.min(2, size / 2);
  return Math.min(start + size - inset, Math.max(start + inset, at));
}

/** How far each line runs before its square turn, in the room outside the component: staggered, so lines don't cross. */
function turnsOf(from: number[], to: number[]) {
  const room = CALLOUT_OUT - CALLOUT_R;
  const step = room / (from.length + 1);
  // Lines that turn back up turn later the lower they start; lines that turn down, the higher they start.
  return from.map((at, i) => step * (at >= to[i] ? i + 1 : from.length - i));
}

/** How deep in the component a part can be and still be numbered from above or below: further, and the line crosses too much. */
const CALLOUT_REACH = 80;

/** Numbers in a row over the component, or under it, each with a line down or up to its part. */
function calloutRow(parts: CanvasSpecCallout[], y: number, down: boolean, width: number) {
  const edge = CALLOUT_R + 4;
  const mine = parts.map((p) => ({ part: p, x: p.x + p.width / 2 })).sort((a, b) => a.x - b.x || a.part.number - b.part.number);
  mine.forEach((m, i) => (m.x = Math.max(m.x, i ? mine[i - 1].x + CALLOUT_GAP : edge)));
  for (let i = mine.length - 1; i >= 0; i--) mine[i].x = Math.min(mine[i].x, i === mine.length - 1 ? width - edge : mine[i + 1].x - CALLOUT_GAP);
  const ends = mine.map((m) => onEdge(m.x, m.part.x, m.part.width));
  const turns = turnsOf(mine.map((m) => m.x), ends);
  const out = down ? 1 : -1;
  return mine.map((m, i) => {
    const from = y + out * CALLOUT_R;
    const to = { x: ends[i], y: down ? m.part.y : m.part.y + m.part.height };
    return { number: m.part.number, x: m.x, y, to, line: `M ${m.x} ${from} V ${from + out * turns[i]} H ${to.x} V ${to.y}` };
  });
}

/** Numbers around the component, each with a line to its part, spread out so none overlap. Lines are straight, and any turn is square. */
function layoutCallouts(parts: CanvasSpecCallout[], width: number, height: number) {
  if (!parts.length) return [];
  const left = Math.min(...parts.map((p) => p.x));
  const right = Math.max(...parts.map((p) => p.x + p.width));
  const middle = (left + right) / 2;
  const edge = CALLOUT_R + 4;
  const top = Math.min(...parts.map((p) => p.y));
  const bottom = Math.max(...parts.map((p) => p.y + p.height));
  const over = Math.max(edge, top - CALLOUT_OUT);
  const under = Math.min(height - edge, bottom + CALLOUT_OUT);
  // Something wide and thin, like a rule across a chat, has no room for numbers down its sides: they go over it.
  if (parts.length > 1 && bottom - top < (parts.length * CALLOUT_GAP) / 2 && right - left > (parts.length - 1) * CALLOUT_GAP) return calloutRow(parts, over, true, width);

  const sideOf = (p: CanvasSpecCallout) => (p.x + p.width / 2 <= middle ? "left" : "right");
  // A part with another in its line's way is numbered from above or below, when that's close and clear.
  const place = (p: CanvasSpecCallout) => {
    const x = p.x + p.width / 2;
    const y = p.y + p.height / 2;
    const others = parts.filter((q) => q !== p);
    const behind = others.some((q) => q.y < y && q.y + q.height > y && (sideOf(p) === "left" ? q.x + q.width <= p.x : q.x >= p.x + p.width));
    // Deep inside another part, like a button at the far end of a header: the line would cross the rest of it.
    const inside = others.some((q) => q.x <= p.x && q.x + q.width >= p.x + p.width && q.y <= p.y && q.y + q.height >= p.y + p.height);
    if (!behind && !inside) return "side";
    const across = others.filter((q) => q.x < x && q.x + q.width > x);
    const up = across.some((q) => q.y + q.height <= p.y) ? Infinity : p.y - top;
    const down = across.some((q) => q.y >= p.y + p.height) ? Infinity : bottom - (p.y + p.height);
    const near = Math.min(up, down);
    if (!behind && near * 2 >= (sideOf(p) === "left" ? p.x - left : right - (p.x + p.width))) return "side";
    if (near > CALLOUT_REACH) return behind ? "behind" : "side";
    return up <= down ? "over" : "under";
  };
  const placed = parts.map((p) => ({ part: p, at: place(p) }));
  const at = (where: string) => placed.filter((p) => p.at === where).map((p) => p.part);

  const sides = (["left", "right"] as const).flatMap((side) => {
    const x = side === "left" ? Math.max(edge, left - CALLOUT_OUT) : Math.min(width - edge, right + CALLOUT_OUT);
    const mine = placed
      .filter((p) => (p.at === "side" || p.at === "behind") && sideOf(p.part) === side)
      // Too deep to number from above: its line goes over the part in the way, then down to its top.
      .map(({ part, at }) => ({ part, behind: at === "behind", y: at === "behind" ? part.y - 12 : part.y + part.height / 2 }))
      .sort((a, b) => a.y - b.y || a.part.number - b.part.number);
    // Down the side, each at its part's height or just under the one before; back up if they ran past the end.
    mine.forEach((m, i) => (m.y = Math.max(m.y, i ? mine[i - 1].y + CALLOUT_GAP : edge)));
    for (let i = mine.length - 1; i >= 0; i--) mine[i].y = Math.min(mine[i].y, i === mine.length - 1 ? height - edge : mine[i + 1].y - CALLOUT_GAP);
    const out = side === "left" ? 1 : -1;
    const ends = mine.map((m) => onEdge(m.y, m.part.y, m.part.height));
    const turns = turnsOf(mine.map((m) => m.y), ends);
    return mine.map(({ part: p, behind, y }, i) => {
      const mark = { number: p.number, x, y };
      const from = x + out * CALLOUT_R;
      if (behind && y < p.y) {
        const to = { x: side === "left" ? p.x + CALLOUT_INSET : p.x + p.width - CALLOUT_INSET, y: p.y };
        return { ...mark, to, line: `M ${from} ${y} H ${to.x} V ${to.y}` };
      }
      const to = { x: side === "left" ? p.x : p.x + p.width, y: ends[i] };
      return { ...mark, to, line: `M ${from} ${y} H ${from + out * turns[i]} V ${to.y} H ${to.x}` };
    });
  });
  return [...calloutRow(at("over"), over, true, width), ...calloutRow(at("under"), under, false, width), ...sides];
}

/** Over a CanvasSpecStage: a number for each part, tied to it by a line. The table under it says what each is. */
export function CanvasSpecCallouts({ width, height, parts, className }: CanvasSpecCalloutsProps) {
  const marks = layoutCallouts(parts, width, height);
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <svg width={width} height={height} className="absolute inset-0 text-primary">
        {marks.map((m) => (
          <g key={m.number}>
            <path d={m.line} className="fill-none stroke-current" strokeWidth={1} />
            <circle cx={m.to.x} cy={m.to.y} r={2} className="fill-current" />
          </g>
        ))}
      </svg>
      {marks.map((m) => (
        <span key={m.number} className={cn(s.marker(), "absolute")} style={{ left: m.x - CALLOUT_R, top: m.y - CALLOUT_R }}>
          {m.number}
        </span>
      ))}
    </div>
  );
}

export type CanvasSpecMeasuresProps = {
  /** The parts, numbered from 1 in order. */
  items: { name: string; measures: ReactNode; token?: ReactNode }[];
  className?: string;
};

const HEAD = "py-2 pr-4 text-left text-label-12 text-tertiary";
const CELL = "py-2.5 pr-4 align-baseline";

/** What each numbered part measures, and the token or component it uses. */
export function CanvasSpecMeasures({ items, className }: CanvasSpecMeasuresProps) {
  return (
    <table className={cn("w-full table-fixed border-collapse", className)}>
      <thead>
        <tr className="border-b border-divider-secondary">
          <th scope="col" className={cn(HEAD, "w-64")}>
            Part
          </th>
          <th scope="col" className={HEAD}>
            Measures
          </th>
          <th scope="col" className={cn(HEAD, "w-72 pr-0")}>
            Uses
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => (
          <tr key={i} className="border-b border-divider-secondary">
            <th scope="row" className={CELL}>
              <span className="flex items-center gap-2 text-label-14-medium text-primary">
                <span className={s.marker()}>{i + 1}</span>
                {item.name}
              </span>
            </th>
            <td className={cn(CELL, "text-body-14 text-secondary")}>{item.measures}</td>
            <td className={cn(CELL, "pr-0 text-mono-label-12 break-words text-secondary")}>{item.token}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---- Behavior ---------------------------------------------------------------------------

export type CanvasSpecBehaviorProps = {
  /** `keys` are key caps, like Shift and Enter; `when` is words, on its own or after them. */
  items: { keys?: string[]; when?: ReactNode; does: ReactNode }[];
  className?: string;
};

/** What people do on the left, what happens on the right. */
export function CanvasSpecBehavior({ items, className }: CanvasSpecBehaviorProps) {
  return (
    <table className={cn("w-full table-fixed border-collapse", className)}>
      <thead className="sr-only">
        <tr>
          <th scope="col">When</th>
          <th scope="col">What happens</th>
        </tr>
      </thead>
      <tbody className="border-t border-divider-secondary">
        {items.map((item, i) => (
          <tr key={i} className="border-b border-divider-secondary">
            <th scope="row" className={cn(CELL, "w-80")}>
              <span className="flex flex-wrap items-center gap-1 text-label-14-medium text-primary">
                {item.keys?.map((key, k) => (
                  <Kbd key={k}>{key}</Kbd>
                ))}
                {item.when ? <span className={item.keys?.length ? "pl-1" : undefined}>{item.when}</span> : null}
              </span>
            </th>
            <td className={cn(CELL, "pr-0 text-body-14 text-secondary")}>{item.does}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---- The tree ---------------------------------------------------------------------------

export type CanvasSpecConnectorProps = Omit<ComponentProps<"path">, "from" | "to" | "d"> & {
  /** On the right edge of a component's page, level with its title. */
  from: CanvasConnectorPoint;
  /** On the top edge of a part's page, to the right and lower. */
  to: CanvasConnectorPoint;
};

/** A tree's line from a component's page to a part's: right, over the pages between, then down with a square corner. Draw it in an `<svg>`. */
export function CanvasSpecConnector({ from, to, className, ...props }: CanvasSpecConnectorProps) {
  return <path d={`M ${from.x} ${from.y} H ${to.x} V ${to.y}`} strokeWidth={2} className={s.connector({ className })} {...props} />;
}
