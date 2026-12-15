"use client";

// Collapsible: one section that opens and closes under its trigger, like a card's spend controls
// or a form's advanced settings. The trigger is Slash's: a full-width ghost button with the label
// at the start and a caret at the end that turns down while it's open. The caret can point right
// instead, turning down as it opens, and sit before the label.
//
//   <Collapsible.Root>
//     <Collapsible.Trigger>Spend controls</Collapsible.Trigger>
//     <Collapsible.Panel>…</Collapsible.Panel>
//   </Collapsible.Root>

import { Collapsible as Base } from "@base-ui/react/collapsible";
import { CaretDown, CaretRight } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { buttonStyles } from "./button";

export const collapsibleStyles = tv({
  slots: {
    root: "flex flex-col",
    trigger: "text-left",
    label: "flex min-w-0 items-center gap-2",
    caret: "size-icons-xs shrink-0 transition-transform duration-100 ease-out motion-reduce:transition-none",
    panel: "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
    content: "pt-2",
  },
  variants: {
    // Down flips up while open; right turns down to the panel, a quarter turn.
    caret: {
      down: { caret: "group-data-panel-open/collapsible:rotate-180" },
      right: { caret: "group-data-panel-open/collapsible:rotate-90" },
    },
    // At the end, across from the label; at the start, right before it.
    caretPosition: {
      end: { trigger: "justify-between" },
      start: { trigger: "justify-start gap-2" },
    },
  },
  defaultVariants: { caret: "down", caretPosition: "end" },
});

export type CollapsibleRootProps = Omit<Base.Root.Props, "className" | "render"> & { className?: string };

/** Holds the trigger and the panel. Closed by default; defaultOpen starts it open, open and onOpenChange control it. */
function Root({ className, ...props }: CollapsibleRootProps) {
  return <Base.Root className={collapsibleStyles().root({ className })} {...props} />;
}

export type CollapsibleTriggerProps = Omit<Base.Trigger.Props, "className" | "children" | "render"> & {
  /** What the section holds, in a few words. A count can follow it as a Counter. */
  children: ReactNode;
  /** ghost-neutral, the default, for a section in a panel or a form; solid-neutral where it needs an edge. */
  variant?: "ghost-neutral" | "solid-neutral";
  /**
   * Which way the caret points while closed: down flips up open, right turns down open. By default it follows
   * caretPosition: down at the end, right at the start.
   */
  caret?: "down" | "right";
  /** Where the caret sits: at the end, the default, or at the start, before the label. */
  caretPosition?: "end" | "start";
  className?: string;
};

/** A full-width button: the label, and a caret at the end that turns down while the section is open. */
function Trigger({ children, variant = "ghost-neutral", caretPosition = "end", caret = caretPosition === "start" ? "right" : "down", className, ...props }: CollapsibleTriggerProps) {
  const s = collapsibleStyles({ caret, caretPosition });
  const Caret = caret === "right" ? CaretRight : CaretDown;
  const mark = <Caret aria-hidden className={s.caret()} />;
  return (
    <Base.Trigger className={cn(buttonStyles({ variant, size: "md", fullWidth: true }), "group/collapsible", s.trigger({ className }))} {...props}>
      {caretPosition === "start" ? mark : null}
      <span className={s.label()}>{children}</span>
      {caretPosition === "end" ? mark : null}
    </Base.Trigger>
  );
}

export type CollapsiblePanelProps = Omit<Base.Panel.Props, "className" | "children" | "render"> & {
  children: ReactNode;
  /** Lays out what's inside; 8px under the trigger by default. */
  className?: string;
};

/** Opens to its content's height. Closed, find in page still finds its text and opens it. */
function Panel({ children, className, hiddenUntilFound = true, ...props }: CollapsiblePanelProps) {
  const s = collapsibleStyles();
  return (
    <Base.Panel hiddenUntilFound={hiddenUntilFound} className={s.panel()} {...props}>
      {/* Padding lives inside, so the height closes all the way. */}
      <div className={s.content({ className })}>{children}</div>
    </Base.Panel>
  );
}

/** A section that opens and closes, as compound parts. */
export const Collapsible = { Root, Trigger, Panel };
