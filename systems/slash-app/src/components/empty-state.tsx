"use client";

// EmptyState: what a list, table or panel shows when there's nothing in it, and what to do next.
// An icon in Slash's illustrated box, a title, a description and actions, centred. In a table's
// body, variant="table" gives it the table's spacing, under the header.
//
//   <EmptyState.Root>
//     <EmptyState.Icon icon={Receipt} />
//     <EmptyState.Title>No bills yet</EmptyState.Title>
//     <EmptyState.Description>Forward invoices to bills@slash.com and they show up here.</EmptyState.Description>
//     <EmptyState.Actions><Button variant="solid-cta">Upload a bill</Button></EmptyState.Actions>
//   </EmptyState.Root>
//
//   <Table.Body empty={<EmptyState.Root variant="table">…</EmptyState.Root>}>…</Table.Body>
//   <Spreadsheet.Body>
//     <EmptyState.Root variant="table" colSpan={8}>…</EmptyState.Root>
//   </Spreadsheet.Body>

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useId, type ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const emptyStateStyles = tv({
  slots: {
    root: "flex w-full flex-col items-center justify-center text-center",
    // Slash's illustrated icon: a box in a box, each with a small shadow.
    art: "relative mb-4 flex items-center justify-center",
    dots: "pointer-events-none absolute inset-0 text-neutral-subtle-default opacity-40",
    outer: "relative rounded-lg border border-neutral-normal-default bg-neutral-prominent-default p-1.5 shadow-sm",
    inner: "flex items-center justify-center rounded-sm bg-surface-neutral p-2 text-neutral-subtle-default shadow-sm [&_svg]:size-icons-xl",
    title: "typography-title-medium text-neutral-prominent-default",
    description: "max-w-90 typography-body-regular text-neutral-normal-default [[data-slot=empty-state-title]+&]:mt-1.5",
    actions: "mt-4 flex items-center gap-2",
  },
  variants: {
    variant: {
      // In a panel, a card or a page: the icon on a fading grid of dots.
      default: { root: "px-6 py-12", art: "h-30 w-37.5" },
      // Under a table's header: 280px tall at least, the icon alone.
      table: { root: "min-h-70 px-6 py-8" },
    },
  },
  defaultVariants: { variant: "default" },
});

type Variant = NonNullable<VariantProps<typeof emptyStateStyles>["variant"]>;
const EmptyStateContext = createContext<{ variant: Variant }>({ variant: "default" });

export type EmptyStateRootProps = ComponentPropsWithoutRef<"div"> & {
  /** default: in a panel, card or page. table: a row in a Table.Body, under the header. */
  variant?: Variant;
  /** With variant="table" in a Spreadsheet's body: how many columns its row spans, every one. Table
   *  places it under its header itself, as Table.Body's empty: leave colSpan out there. */
  colSpan?: number;
};

/** Holds the parts, centred. With variant="table" and a colSpan, it's a row and a cell across a Spreadsheet. */
function Root({ variant = "default", colSpan, className, children, ...props }: EmptyStateRootProps) {
  const content = (
    <div className={emptyStateStyles({ variant }).root({ className })} {...props}>
      {children}
    </div>
  );
  return (
    <EmptyStateContext.Provider value={{ variant }}>
      {variant === "table" && colSpan != null ? (
        <tr>
          <td colSpan={colSpan} className="p-0">
            {content}
          </td>
        </tr>
      ) : (
        content
      )}
    </EmptyStateContext.Provider>
  );
}

/** A fading grid of 2px dots, 8px apart, behind the icon. currentColor, faded out from the middle. */
function Dots({ className }: { className: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg aria-hidden className={className} width="100%" height="100%">
      <defs>
        <pattern id={`${id}-dot`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="currentColor" />
        </pattern>
        <radialGradient id={`${id}-fade`}>
          <stop offset="0.2" stopColor="currentColor" stopOpacity="1" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`} style={{ maskType: "alpha" }}>
          <rect width="100%" height="100%" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-dot)`} mask={`url(#${id}-mask)`} />
    </svg>
  );
}

export type EmptyStateIconProps = {
  /** A Phosphor icon for what's missing, by its component: `icon={Receipt}`. */
  icon: PhosphorIcon;
  className?: string;
};

/** The icon for what's missing, in Slash's illustrated box; on a grid of dots outside a table. */
function Icon({ icon: Shown, className }: EmptyStateIconProps) {
  const { variant } = useContext(EmptyStateContext);
  const s = emptyStateStyles({ variant });
  return (
    <div className={s.art({ className })}>
      {variant === "default" ? <Dots className={s.dots()} /> : null}
      <div className={s.outer()}>
        <div className={s.inner()}>
          <Shown aria-hidden />
        </div>
      </div>
    </div>
  );
}

/** What's empty, plainly: No bills yet. */
function Title({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p data-slot="empty-state-title" className={emptyStateStyles().title({ className })} {...props} />;
}

/** Why it's empty, or what fills it, in one or two sentences. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={emptyStateStyles().description({ className })} {...props} />;
}

/** One or two buttons that fill it: a CTA, or a neutral button and a CTA. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={emptyStateStyles().actions({ className })} {...props} />;
}

/** The empty state, as compound parts. */
export const EmptyState = { Root, Icon, Title, Description, Actions };
