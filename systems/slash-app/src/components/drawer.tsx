"use client";

// Drawer: Slash's side panel, over the page, like a request's details beside a list. A 400px
// card that slides in from the right (or the left) over a blurred blanket, with a header, a body
// that scrolls, and a footer of actions. From the bottom it's a sheet as tall as its content; full,
// it covers the window 64px down from the top, for a flow like sending money. For a short task in the
// middle of the page, use Dialog.
//
//   <Drawer.Root open={Boolean(openId)} onOpenChange={(open) => !open && setOpenId(null)}>
//     <Drawer.Popup>
//       <Drawer.XClose />
//       <Drawer.Card>
//         <Drawer.Header>
//           <Drawer.Title>Card for Maya Chen</Drawer.Title>
//         </Drawer.Header>
//         <Drawer.Body>…</Drawer.Body>
//         <Drawer.Footer>
//           <Button variant="solid-danger-subtle">Reject</Button>
//           <Button variant="solid-cta">Approve</Button>
//         </Drawer.Footer>
//       </Drawer.Card>
//     </Drawer.Popup>
//   </Drawer.Root>

import { Dialog as Base } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import { createContext, useContext, useRef, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { IconButton } from "./icon-button";

export const drawerStyles = tv({
  slots: {
    backdrop: [
      "fixed inset-0 z-50 bg-blanket backdrop-blur-xs",
      "transition-opacity duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0",
    ],
    container: [
      "fixed z-50 flex gap-2 outline-none",
      "transition-[opacity,translate] duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
    ],
    content:
      "group/drawer flex h-full w-100 max-w-[calc(100vw-4rem)] flex-col overflow-auto rounded-xl border border-neutral-normal-default bg-surface-neutral shadow-lg outline-none",
    // Plain white; dots puts Slash's dotted gradient behind it, for a transaction's or a card's panel.
    // Without dividers, no rule and the parts sit 16px apart.
    header:
      "flex flex-col gap-0.5 border-b border-neutral-normal-default bg-surface-neutral px-3 py-4 group-data-[dividers=false]/drawer:border-b-0 group-data-[dividers=false]/drawer:pb-0",
    title: "typography-title-semibold text-neutral-prominent-default",
    description: "typography-caption-regular text-neutral-normal-default",
    // Its side padding is --inset-x, which what bleeds to the edges reads.
    body: "flex-1 px-(--inset-x) [--bleed-x:var(--inset-x)] py-4 [--inset-x:0.75rem]",
    footer:
      "flex justify-end gap-2 border-t border-neutral-normal-default bg-surface-neutral px-3 py-3 group-data-[dividers=false]/drawer:border-t-0 group-data-[dividers=false]/drawer:pt-0",
    close: "",
  },
  variants: {
    placement: {
      // The close button comes first in the markup, so it sits on the page's side of the card either way.
      right: { container: "inset-y-2 right-2 flex-row items-start data-ending-style:translate-x-1/2 data-starting-style:translate-x-1/2" },
      left: { container: "inset-y-2 left-2 flex-row-reverse items-start data-ending-style:-translate-x-1/2 data-starting-style:-translate-x-1/2" },
      // A sheet as tall as its content, 8px in from the window, that slides up; never taller than the window.
      bottom: {
        container: "inset-x-2 bottom-2 max-h-[calc(100dvh-1rem)] data-ending-style:translate-y-1/4 data-starting-style:translate-y-1/4",
        content: "h-auto max-h-full w-full max-w-none",
        header: "pe-14",
        close: "absolute end-3 top-3 z-20",
      },
      // A flow over the whole window: 64px down from the top, edge to edge below, the top corners
      // round; it slides up.
      full: {
        container: "inset-x-0 top-16 bottom-0 data-ending-style:translate-y-1/4 data-starting-style:translate-y-1/4",
        content: "w-full max-w-none rounded-none rounded-t-xl border-x-0 border-b-0",
        // 24px at the sides, like a page.
        header: "ps-6 pe-16",
        body: "[--inset-x:1.5rem]",
        footer: "px-6",
        close: "absolute end-5 top-3 z-20",
      },
    },
    // Header and footer stay in view while the body scrolls.
    fixed: { true: { header: "sticky top-0 z-10", footer: "sticky bottom-0 z-10" } },
    dots: { true: { header: "bg-gradient-dots-subtle-top" } },
  },
  defaultVariants: { placement: "right", fixed: true },
});

type Placement = NonNullable<VariantProps<typeof drawerStyles>["placement"]>;
const DrawerContext = createContext<{ placement: Placement }>({ placement: "right" });

export type DrawerRootProps = ComponentProps<typeof Base.Root> & {
  /** The right (the default) or the left, beside the page; the bottom, a sheet as tall as its content; or full, the window below 64px. */
  placement?: Placement;
};

function Root({ placement = "right", children, ...props }: DrawerRootProps) {
  return (
    <DrawerContext.Provider value={{ placement }}>
      <Base.Root {...props}>{children}</Base.Root>
    </DrawerContext.Provider>
  );
}

/** Opens the drawer. Pass the control as its child: `<Drawer.Trigger><Button>Review</Button></Drawer.Trigger>`. */
function Trigger({ children }: { children: ReactElement }) {
  return <Base.Trigger render={children} />;
}

/**
 * The portal, the blanket and the placement. Holds Drawer.XClose and Drawer.Card. Opening
 * focuses the drawer itself, as Slash's does, so the close button's tooltip doesn't open with it;
 * pass initialFocus to focus a field instead.
 */
function Popup({ className, children, initialFocus }: { className?: string; children: ReactNode; initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"] }) {
  const { placement } = useContext(DrawerContext);
  const s = drawerStyles({ placement });
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Base.Portal>
      {/* data-overlay: a page showing this in a frame can cover the window while it's open. */}
      <Base.Backdrop data-overlay="" className={s.backdrop()} />
      <Base.Popup ref={popup} initialFocus={initialFocus ?? popup} className={s.container({ className })}>
        {children}
      </Base.Popup>
    </Base.Portal>
  );
}

/** The drawer's card: 400px wide and as tall as the window, 8px in from its edges; from the bottom, as wide as the window and as tall as its content; full, the window below 64px. */
function Card({ dividers = true, className, children }: { /** The rules under the header and over the footer; on by default. */ dividers?: boolean; className?: string; children: ReactNode }) {
  const { placement } = useContext(DrawerContext);
  return (
    <div data-dividers={dividers} className={drawerStyles({ placement }).content({ className })}>
      {children}
    </div>
  );
}

/** The title and description. Plain white; `dots` puts Slash's dotted gradient behind it, for a transaction's or a card's panel. */
function Header({ fixed = true, dots = false, className, children }: { fixed?: boolean; dots?: boolean; className?: string; children: ReactNode }) {
  const { placement } = useContext(DrawerContext);
  return <div className={drawerStyles({ fixed, dots, placement }).header({ className })}>{children}</div>;
}

/** The drawer's name, for people and screen readers. */
function Title({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Title className={drawerStyles().title({ className })}>{children}</Base.Title>;
}

function Description({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Description className={drawerStyles().description({ className })}>{children}</Base.Description>;
}

function Body({ className, children }: { className?: string; children: ReactNode }) {
  const { placement } = useContext(DrawerContext);
  return <div className={drawerStyles({ placement }).body({ className })}>{children}</div>;
}

/** The drawer's actions, at the end, the main one last. */
function Footer({ fixed = true, className, children }: { fixed?: boolean; className?: string; children: ReactNode }) {
  const { placement } = useContext(DrawerContext);
  return <div className={drawerStyles({ fixed, placement }).footer({ className })}>{children}</div>;
}

/** Closes the drawer. Pass the control as its child: `<Drawer.Close><Button>Cancel</Button></Drawer.Close>`. */
function Close({ children }: { children: ReactElement }) {
  return <Base.Close render={children} />;
}

/**
 * The close button. Beside a side drawer it floats on the page's side; from the bottom or full,
 * there's no page beside it, so it's a ghost button in the header's corner. Put it before Drawer.Card.
 */
function XClose({ className }: { className?: string }) {
  const { placement } = useContext(DrawerContext);
  const inside = placement === "bottom" || placement === "full";
  return (
    <Base.Close
      render={
        <IconButton
          icon={X}
          label="Close"
          variant={inside ? "ghost-neutral" : "solid-neutral"}
          size="md"
          tooltipSide={placement === "left" ? "right" : placement === "right" ? "left" : "bottom"}
          className={drawerStyles({ placement }).close({ className })}
        />
      }
    />
  );
}

/** The side panel, as compound parts. */
export const Drawer = { Root, Trigger, Popup, Card, Header, Title, Description, Body, Footer, Close, XClose };
