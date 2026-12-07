"use client";

// Accordion: a list of sections, each a row that opens to show its content,
// with lines between them, like a canvas's checks or a guide's questions. One
// open at a time unless it's `multiple`.
//
//   <Accordion defaultValue={["contrast"]}>
//     <AccordionItem value="contrast" title="Contrast" meta="2 issues">…</AccordionItem>
//     <AccordionItem value="tokens" title="Tokens" meta="Passed">…</AccordionItem>
//   </Accordion>

import { Accordion as Base } from "@base-ui/react/accordion";
import { CaretDown } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { listIcon, panelMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export type AccordionProps = Omit<Base.Root.Props<string>, "className" | "render" | "orientation" | "loopFocus"> & {
  /** AccordionItems. */
  children: ReactNode;
  className?: string;
};

/** Holds the items. Pass multiple to let more than one stay open, and defaultValue to start some open. */
export function Accordion({ className, hiddenUntilFound = true, ...props }: AccordionProps) {
  return <Base.Root<string> hiddenUntilFound={hiddenUntilFound} className={cn("flex flex-col", className)} {...props} />;
}

export type AccordionItemProps = Omit<Base.Item.Props, "className" | "children" | "render" | "value"> & {
  /** Names the item, for defaultValue and value. */
  value: string;
  /** The row's label: what the section holds, or a question. */
  title: ReactNode;
  /** Quiet text at the end of the row, like a count or a status. */
  meta?: ReactNode;
  /** An icon before the title. */
  icon?: ReactNode;
  /** What opens under the row. */
  children: ReactNode;
  className?: string;
};

export function AccordionItem({ title, meta, icon, children, className, ...props }: AccordionItemProps) {
  return (
    <Base.Item className={cn("border-b border-divider-secondary last:border-b-0", className)} {...props}>
      {/* An h3, so the titles are headings in the page's outline. */}
      <Base.Header className="flex">
        <Base.Trigger className="group flex min-w-0 flex-1 items-center gap-2 rounded-sm py-3 text-left text-label-14-medium text-primary select-none data-disabled:text-disabled">
          {icon ? <span className={cn(listIcon, "group-data-disabled:text-disabled")}>{icon}</span> : null}
          <span className="min-w-0 flex-1">{title}</span>
          {meta != null ? <span className="shrink-0 text-label-12 text-tertiary group-data-disabled:text-disabled">{meta}</span> : null}
          <CaretDown
            aria-hidden
            className="size-icon-sm shrink-0 text-tertiary transition group-hover:text-primary group-data-disabled:text-disabled group-data-panel-open:rotate-180 motion-reduce:transition-none"
          />
        </Base.Trigger>
      </Base.Header>
      <Base.Panel className={cn("h-(--accordion-panel-height)", panelMotion)}>
        <div className="flex flex-col gap-2 pb-4 text-body-14 text-secondary">{children}</div>
      </Base.Panel>
    </Base.Item>
  );
}
