"use client";

// Collapsible: one section that opens and closes under its trigger, like
// resolved comments, a fact sheet's extra rows or advanced settings in a form.
// For a list of sections, use Accordion.
//
//   <Collapsible>
//     <CollapsibleTrigger meta={3}>Resolved comments</CollapsibleTrigger>
//     <CollapsiblePanel>…</CollapsiblePanel>
//   </Collapsible>

import { Collapsible as Base } from "@base-ui/react/collapsible";
import { CaretRight } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { panelMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export type CollapsibleProps = Omit<Base.Root.Props, "className" | "render"> & { className?: string };

/** Holds the trigger and the panel. Pass defaultOpen to start open. */
export function Collapsible({ className, ...props }: CollapsibleProps) {
  return <Base.Root className={cn("flex flex-col", className)} {...props} />;
}

export type CollapsibleTriggerProps = Omit<Base.Trigger.Props, "className" | "children" | "render"> & {
  /** What the section holds, in a few words. */
  children: ReactNode;
  /** Quiet text after the label, like a count. */
  meta?: ReactNode;
  className?: string;
};

/** A caret, the label and its meta. The caret turns down while the section is open. */
export function CollapsibleTrigger({ children, meta, className, ...props }: CollapsibleTriggerProps) {
  return (
    <Base.Trigger
      className={cn(
        "group flex items-center gap-1.5 self-start rounded-sm py-1 text-left text-label-14-medium text-secondary transition select-none hover:text-primary data-disabled:text-disabled data-panel-open:text-primary",
        className,
      )}
      {...props}
    >
      <CaretRight
        aria-hidden
        className="size-icon-sm shrink-0 text-tertiary transition-transform duration-(--duration-base) group-data-panel-open:rotate-90 motion-reduce:transition-none"
      />
      <span className="min-w-0">{children}</span>
      {meta != null ? <span className="shrink-0 text-label-12 text-tertiary">{meta}</span> : null}
    </Base.Trigger>
  );
}

export type CollapsiblePanelProps = Omit<Base.Panel.Props, "className" | "children" | "render"> & {
  children: ReactNode;
  /** Lays out what's inside: gap-2 and pt-2 by default. */
  className?: string;
};

/** Opens to its content's height. Closed, find in page still finds its text and opens it. */
export function CollapsiblePanel({ children, className, hiddenUntilFound = true, ...props }: CollapsiblePanelProps) {
  return (
    <Base.Panel hiddenUntilFound={hiddenUntilFound} className={cn("h-(--collapsible-panel-height)", panelMotion)} {...props}>
      {/* Padding lives inside, so the height closes all the way. */}
      <div className={cn("flex flex-col gap-2 pt-2", className)}>{children}</div>
    </Base.Panel>
  );
}
