"use client";

// Panel: Slash's PanelV2, a side panel over the page, like a request's details beside a list. A
// 400px card that slides in from the right (or left, or opens in the center) over a blurred
// blanket, with a header, a body that scrolls, and a footer of actions.
//
//   <Panel.Root open={Boolean(openId)} onOpenChange={(open) => !open && setOpenId(null)}>
//     <Panel.Container>
//       <Panel.XClose />
//       <Panel.Content>
//         <Panel.Header>
//           <Panel.Title>Card for Maya Chen</Panel.Title>
//         </Panel.Header>
//         <Panel.Body>…</Panel.Body>
//         <Panel.Footer>
//           <Button variant="solid-destructive-subtle">Reject</Button>
//           <Button variant="solid-cta">Approve</Button>
//         </Panel.Footer>
//       </Panel.Content>
//     </Panel.Container>
//   </Panel.Root>

import { Dialog as Base } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import { createContext, useContext, useRef, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { IconButton } from "./icon-button";

export const panelStyles = tv({
  slots: {
    backdrop: [
      "fixed inset-0 z-50 bg-blanket backdrop-blur-xs",
      "transition-opacity duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0",
    ],
    container: [
      "fixed z-50 flex gap-2 outline-none",
      "transition-[opacity,translate,scale] duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
    ],
    content: "flex flex-col overflow-auto rounded-xl border border-neutral-normal-default bg-neutral-subtle-default shadow-lg outline-none",
    header: "flex flex-col gap-0.5 border-b border-neutral-normal-default bg-gradient-dots-subtle-top px-panel py-4",
    title: "typography-title-semibold text-neutral-prominent-default",
    description: "typography-caption-regular text-neutral-normal-default",
    body: "flex-1 px-panel py-4",
    footer: "flex justify-end gap-2 border-t border-neutral-normal-default bg-neutral-subtle-default px-panel py-3",
    xclose: "self-start",
  },
  variants: {
    placement: {
      right: {
        container: "top-0 right-0 bottom-0 my-2 mr-2 flex-row data-ending-style:translate-x-1/2 data-starting-style:translate-x-1/2",
        content: "w-100 max-w-[95vw]",
      },
      left: {
        container: "top-0 bottom-0 left-0 my-2 ml-2 flex-row data-ending-style:-translate-x-1/2 data-starting-style:-translate-x-1/2",
        content: "w-100 max-w-[95vw]",
      },
      center: {
        container: [
          "top-1/2 left-1/2 max-h-[90vh] max-w-[95vw] -translate-x-1/2 -translate-y-1/2 flex-col items-center",
          "data-ending-style:scale-97 data-starting-style:scale-97",
        ],
        content: "max-h-[90vh] w-auto",
        xclose: "self-end",
      },
    },
    // Header and footer stay in view while the body scrolls.
    fixed: { true: { header: "sticky top-0 z-10", footer: "sticky bottom-0 z-10" } },
  },
  defaultVariants: { placement: "right", fixed: true },
});

type Placement = NonNullable<VariantProps<typeof panelStyles>["placement"]>;
const PanelContext = createContext<{ placement: Placement }>({ placement: "right" });

export type PanelRootProps = ComponentProps<typeof Base.Root> & {
  /** Where it opens: from the right (the default), from the left, or in the center. */
  placement?: Placement;
};

function Root({ placement = "right", children, ...props }: PanelRootProps) {
  return (
    <PanelContext.Provider value={{ placement }}>
      <Base.Root {...props}>{children}</Base.Root>
    </PanelContext.Provider>
  );
}

/** Opens the panel. Pass the control as its child: `<Panel.Trigger><Button>Review</Button></Panel.Trigger>`. */
function Trigger({ children }: { children: ReactElement }) {
  return <Base.Trigger render={children} />;
}

/**
 * The portal, the blanket and the placement. Holds Panel.Content and Panel.XClose. Opening focuses
 * the panel itself, as Slash's does, so the close button's tooltip doesn't open with it; pass
 * initialFocus to focus a field instead.
 */
function Container({ className, children, initialFocus }: { className?: string; children: ReactNode; initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"] }) {
  const { placement } = useContext(PanelContext);
  const s = panelStyles({ placement });
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Base.Portal>
      <Base.Backdrop className={s.backdrop()} />
      <Base.Popup ref={popup} initialFocus={initialFocus ?? popup} className={s.container({ className })}>
        {children}
      </Base.Popup>
    </Base.Portal>
  );
}

/** The panel's card. */
function Content({ className, children }: { className?: string; children: ReactNode }) {
  const { placement } = useContext(PanelContext);
  return <div className={panelStyles({ placement }).content({ className })}>{children}</div>;
}

function Header({ fixed = true, className, children }: { fixed?: boolean; className?: string; children: ReactNode }) {
  return <div className={panelStyles({ fixed }).header({ className })}>{children}</div>;
}

/** The panel's name, for people and screen readers. */
function Title({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Title className={panelStyles().title({ className })}>{children}</Base.Title>;
}

function Description({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Description className={panelStyles().description({ className })}>{children}</Base.Description>;
}

function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={panelStyles().body({ className })}>{children}</div>;
}

/** The panel's actions, at the end, the main one last. */
function Footer({ fixed = true, className, children }: { fixed?: boolean; className?: string; children: ReactNode }) {
  return <div className={panelStyles({ fixed }).footer({ className })}>{children}</div>;
}

/** Closes the panel. Pass the control as its child: `<Panel.Close><Button>Cancel</Button></Panel.Close>`. */
function Close({ children }: { children: ReactElement }) {
  return <Base.Close render={children} />;
}

/** The close button that floats beside the card. Put it before Panel.Content. */
function XClose({ className }: { className?: string }) {
  const { placement } = useContext(PanelContext);
  return (
    <Base.Close
      render={<IconButton icon={X} label="Close" variant="solid-neutral" size="md" tooltipSide={placement === "left" ? "right" : "left"} className={panelStyles({ placement }).xclose({ className })} />}
    />
  );
}

/** Slash's PanelV2, as compound parts. */
export const Panel = { Root, Trigger, Container, Content, Header, Title, Description, Body, Footer, Close, XClose };
