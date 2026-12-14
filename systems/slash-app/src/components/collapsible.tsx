"use client";

// Collapsible: one section that opens and closes under its trigger, like a card's spend controls
// or a form's advanced settings. The trigger is Slash's: a full-width ghost button with the label
// at the start and a caret at the end that turns down while it's open.
//
//   <Collapsible.Root>
//     <Collapsible.Trigger>Spend controls</Collapsible.Trigger>
//     <Collapsible.Panel>…</Collapsible.Panel>
//   </Collapsible.Root>

import { Collapsible as Base } from "@base-ui/react/collapsible";
import { CaretDown } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { buttonStyles } from "./button";

export const collapsibleStyles = tv({
  slots: {
    root: "flex flex-col",
    trigger: "justify-between text-left",
    label: "flex min-w-0 items-center gap-2",
    // Closed it points back at the label; open, down at the panel.
    caret: "size-icons-xs shrink-0 rotate-90 transition-transform duration-100 ease-out group-data-panel-open/collapsible:rotate-0 motion-reduce:transition-none",
    panel: "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
    content: "pt-2",
  },
});

export type CollapsibleRootProps = Omit<Base.Root.Props, "className" | "render"> & { className?: string };

/** Holds the trigger and the panel. Closed by default; defaultOpen starts it open, open and onOpenChange control it. */
function Root({ className, ...props }: CollapsibleRootProps) {
  return <Base.Root className={collapsibleStyles().root({ className })} {...props} />;
}

export type CollapsibleTriggerProps = Omit<Base.Trigger.Props, "className" | "children" | "render"> & {
  /** What the section holds, in a few words. A count can follow it as a counter Badge. */
  children: ReactNode;
  /** ghost-neutral, the default, for a section in a panel or a form; solid-neutral where it needs an edge. */
  variant?: "ghost-neutral" | "solid-neutral";
  className?: string;
};

/** A full-width button: the label, and a caret at the end that turns down while the section is open. */
function Trigger({ children, variant = "ghost-neutral", className, ...props }: CollapsibleTriggerProps) {
  const s = collapsibleStyles();
  return (
    <Base.Trigger className={cn(buttonStyles({ variant, size: "md", fullWidth: true }), "group/collapsible", s.trigger({ className }))} {...props}>
      <span className={s.label()}>{children}</span>
      <CaretDown aria-hidden className={s.caret()} />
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
