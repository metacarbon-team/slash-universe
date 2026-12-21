"use client";

// Card: a bordered box that groups related content on a page, like a chart with its total, or a
// payment's summary beside a form. A header with a title, a description and an action; a body; and
// a footer for its buttons. With dividers, a rule under the header and over the footer. Default sits
// on the white page; raised, on the gray side of a flow, takes the field's fill and a small shadow.
//
//   <Card.Root dividers>
//     <Card.Header>
//       <Card.Title>Total spend</Card.Title>
//       <Card.Description>Card and bill payments in the last 30 days.</Card.Description>
//       <Card.Action><Button variant="ghost-neutral" size="sm">See all</Button></Card.Action>
//     </Card.Header>
//     <Card.Body>…</Card.Body>
//     <Card.Footer><Button variant="solid-neutral">Export</Button></Card.Footer>
//   </Card.Root>

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const cardStyles = tv({
  slots: {
    root: "flex min-w-0 flex-col overflow-clip border border-neutral-normal-default text-neutral-normal-default",
    // A grid, so the action keeps the right column however long the title runs.
    header: "grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1",
    title: "col-start-1 typography-title-medium text-neutral-prominent-default",
    description: "col-start-1 typography-body-regular text-neutral-normal-default",
    action: "col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-start",
    // A flush List fills the body edge to edge: the body's side padding gives way, and its rows take
    // the card's padding as theirs, so their text lines up with the header's.
    body: "min-w-0 flex-1 has-[>[data-slot=list][data-variant=flush]]:px-0",
    footer: "flex items-center justify-end gap-2",
  },
  variants: {
    // default: on the white page, like analytics' charts. raised: on a gray surface, like a flow's summary.
    variant: {
      default: { root: "rounded-lg bg-surface-neutral" },
      raised: { root: "rounded-md bg-neutral-subtle-default shadow-sm" },
    },
    // The space inside, not the card's size: its width is the container's or your className's.
    // md: 24px at the sides, 20px above and below. sm: 16px and 12px, for a card in a side panel.
    // With no dividers, the body sits close under the header and the footer close under the body.
    padding: {
      md: { header: "px-6 pt-5 last:pb-5", body: "px-6 py-5 [--list-flush-px:1.5rem] [[data-slot=card-header]+&]:pt-4", footer: "px-6 pb-5" },
      sm: { header: "px-4 pt-3 last:pb-3", body: "px-4 py-3 [--list-flush-px:1rem] [[data-slot=card-header]+&]:pt-2", footer: "px-4 pb-3" },
    },
    // A hairline under the header and over the footer, each part with its full padding.
    dividers: {
      true: {
        header: "border-b border-neutral-normal-default",
        footer: "border-t border-neutral-normal-default",
      },
    },
  },
  compoundVariants: [
    { dividers: true, padding: "md", class: { header: "pb-5", body: "[[data-slot=card-header]+&]:pt-5", footer: "pt-3 pb-3" } },
    { dividers: true, padding: "sm", class: { header: "pb-3", body: "[[data-slot=card-header]+&]:pt-3", footer: "pt-3 pb-3" } },
  ],
  defaultVariants: { variant: "default", padding: "md", dividers: false },
});

type CardVariants = VariantProps<typeof cardStyles>;
const CardContext = createContext<CardVariants>({});

export type CardRootProps = ComponentPropsWithoutRef<"section"> & CardVariants;

/** The box. A `<section>`: give it an `aria-labelledby` to its title when it's a landmark. */
function Root({ variant, padding, dividers, className, children, ...props }: CardRootProps) {
  return (
    <CardContext.Provider value={{ variant, padding, dividers }}>
      <section className={cardStyles({ variant }).root({ className })} {...props}>
        {children}
      </section>
    </CardContext.Provider>
  );
}

/** The top row: a title and a description on the left, an action on the right. */
function Header({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const s = cardStyles(useContext(CardContext));
  return <div data-slot="card-header" className={s.header({ className })} {...props} />;
}

/** What the card holds, in a word or two: Total spend. */
function Title({ className, ...props }: ComponentPropsWithoutRef<"h3">) {
  return <h3 className={cardStyles().title({ className })} {...props} />;
}

/** One line under the title, when the title needs it. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={cardStyles().description({ className })} {...props} />;
}

/** The header's right side: a small button, a Select or a Badge. */
function Action({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cardStyles().action({ className })} {...props} />;
}

/** The content, padded like the header. */
function Body({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const s = cardStyles(useContext(CardContext));
  return <div className={s.body({ className })} {...props} />;
}

/** Buttons, at the right; under a rule with `dividers`. */
function Footer({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const s = cardStyles(useContext(CardContext));
  return <div className={s.footer({ className })} {...props} />;
}

/** The card, as compound parts. */
export const Card = { Root, Header, Title, Description, Action, Body, Footer };
