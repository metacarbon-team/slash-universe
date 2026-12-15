"use client";

// Drawer: Slash's side panel, over the page, like a request's details beside a list. A 400px
// card that slides in from the right (or the left) over a blurred blanket, with a header, a body
// that scrolls, and a footer of actions. For a short task in the middle of the page, use Dialog.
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
      "fixed top-0 bottom-0 z-50 my-2 flex items-start gap-2 outline-none",
      "transition-[opacity,translate] duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
    ],
    content: "flex h-full w-100 max-w-[calc(100vw-4rem)] flex-col overflow-auto rounded-xl border border-neutral-normal-default bg-neutral-subtle-default shadow-lg outline-none",
    header: "flex flex-col gap-0.5 border-b border-neutral-normal-default bg-gradient-dots-subtle-top px-3 py-4",
    title: "typography-title-semibold text-neutral-prominent-default",
    description: "typography-caption-regular text-neutral-normal-default",
    body: "flex-1 px-3 py-4",
    footer: "flex justify-end gap-2 border-t border-neutral-normal-default bg-neutral-subtle-default px-3 py-3",
  },
  variants: {
    placement: {
      // The close button comes first in the markup, so it sits on the page's side of the card either way.
      right: { container: "right-0 mr-2 flex-row data-ending-style:translate-x-1/2 data-starting-style:translate-x-1/2" },
      left: { container: "left-0 ml-2 flex-row-reverse data-ending-style:-translate-x-1/2 data-starting-style:-translate-x-1/2" },
    },
    // Header and footer stay in view while the body scrolls.
    fixed: { true: { header: "sticky top-0 z-10", footer: "sticky bottom-0 z-10" } },
  },
  defaultVariants: { placement: "right", fixed: true },
});

type Placement = NonNullable<VariantProps<typeof drawerStyles>["placement"]>;
const DrawerContext = createContext<{ placement: Placement }>({ placement: "right" });

export type DrawerRootProps = ComponentProps<typeof Base.Root> & {
  /** The edge it slides in from: the right (the default) or the left. */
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

/** The drawer's card, 400px wide and as tall as the window, 8px in from its edges. */
function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={drawerStyles().content({ className })}>{children}</div>;
}

function Header({ fixed = true, className, children }: { fixed?: boolean; className?: string; children: ReactNode }) {
  return <div className={drawerStyles({ fixed }).header({ className })}>{children}</div>;
}

/** The drawer's name, for people and screen readers. */
function Title({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Title className={drawerStyles().title({ className })}>{children}</Base.Title>;
}

function Description({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Description className={drawerStyles().description({ className })}>{children}</Base.Description>;
}

function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={drawerStyles().body({ className })}>{children}</div>;
}

/** The drawer's actions, at the end, the main one last. */
function Footer({ fixed = true, className, children }: { fixed?: boolean; className?: string; children: ReactNode }) {
  return <div className={drawerStyles({ fixed }).footer({ className })}>{children}</div>;
}

/** Closes the drawer. Pass the control as its child: `<Drawer.Close><Button>Cancel</Button></Drawer.Close>`. */
function Close({ children }: { children: ReactElement }) {
  return <Base.Close render={children} />;
}

/** The close button that floats beside the card, on the page's side. Put it before Drawer.Card. */
function XClose({ className }: { className?: string }) {
  const { placement } = useContext(DrawerContext);
  return (
    <Base.Close render={<IconButton icon={X} label="Close" variant="solid-neutral" size="md" tooltipSide={placement === "left" ? "right" : "left"} className={className} />} />
  );
}

/** The side panel, as compound parts. */
export const Drawer = { Root, Trigger, Popup, Card, Header, Title, Description, Body, Footer, Close, XClose };
