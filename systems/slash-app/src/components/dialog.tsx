"use client";

// Dialog: a short task in the middle of the page, like confirming a delete or naming a card. A
// white card in a soft frame over a blurred blanket, with a header and its close button, a body that scrolls, and a
// footer of actions. The page behind is inert until it closes. For a record's details
// beside a list, use Drawer.
//
//   <Dialog.Root>
//     <Dialog.Trigger><Button>Rename</Button></Dialog.Trigger>
//     <Dialog.Popup>
//       <Dialog.Header>
//         <Dialog.Title>Rename card</Dialog.Title>
//       </Dialog.Header>
//       <Dialog.Body>…</Dialog.Body>
//       <Dialog.Footer>
//         <Dialog.Close><Button variant="ghost-neutral">Cancel</Button></Dialog.Close>
//         <Button variant="solid-cta">Save</Button>
//       </Dialog.Footer>
//     </Dialog.Popup>
//   </Dialog.Root>
//
// An alert dialog confirms something that can't be undone: no close button, and a click outside
// doesn't close it, so the answer comes from its buttons or Escape. `<Dialog.Root alert>`, with
// `<Dialog.Popup color="danger">` when the action destroys something.

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as Base } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import { createContext, useContext, useRef, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { IconButton } from "./icon-button";

export const dialogStyles = tv({
  slots: {
    backdrop: [
      "fixed inset-0 z-50 bg-blanket backdrop-blur-xs",
      "transition-opacity duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0",
    ],
    viewport: "fixed inset-0 z-50 flex items-center justify-center p-4",
    // A frame around the card: 4px of a soft gradient, 12px corners, the large shadow.
    popup: [
      "group/dialog flex max-h-full max-w-full flex-col rounded-xl p-1 shadow-lg outline-none",
      "transition-[opacity,scale] duration-200 ease-in-out data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-opacity",
    ],
    card: "flex min-h-0 w-full flex-col overflow-hidden rounded-md border border-neutral-normal-default bg-surface-neutral shadow-md",
    // 56px with a title alone; a description under it makes it taller.
    header: "flex min-h-14 shrink-0 items-start gap-5 border-b border-neutral-subtle-default px-5 py-4 group-data-[dividers=false]/dialog:border-b-0 group-data-[dividers=false]/dialog:pb-0",
    heading: "flex min-w-0 flex-1 flex-col gap-0.5",
    // A medium ghost button on the title's line, pulled in so it doesn't make the header taller.
    close: "-my-1 -me-1 shrink-0",
    title: "typography-title-medium text-neutral-prominent-default",
    description: "typography-body-regular text-neutral-normal-default",
    // Without dividers the parts sit 16px apart: the header and footer drop their inner padding.
    body: "min-h-0 flex-1 overflow-y-auto p-5 group-data-[dividers=false]/dialog:py-4",
    // The main action last; with more than one button, the first, like Cancel, sits at the start.
    // Straight after the header, with no body between, the header's rule is enough.
    footer:
      "flex shrink-0 items-center justify-end gap-3 border-t border-neutral-normal-default px-5 py-4 group-data-[dividers=false]/dialog:border-t-0 group-data-[dividers=false]/dialog:pt-0 group-data-[dividers=false]/dialog:[[data-dialog-header]+&]:pt-4 [&>:first-child:not(:only-child)]:me-auto [[data-dialog-header]+&]:border-t-0",
  },
  variants: {
    size: {
      sm: { popup: "w-88" },
      md: { popup: "w-128" },
      lg: { popup: "w-200" },
    },
    color: {
      default: { popup: "bg-[linear-gradient(to_bottom,var(--background-color-neutral-subtle-default),var(--background-color-neutral-muted-default))]" },
      danger: { popup: "bg-[linear-gradient(to_bottom,var(--background-color-danger-subtle-default),var(--background-color-danger-prominent-default))]" },
    },
  },
  defaultVariants: { size: "md", color: "default" },
});

const AlertContext = createContext(false);

export type DialogRootProps = ComponentProps<typeof Base.Root> & {
  /** Confirms something that can't be undone: role="alertdialog", no close button, and a click outside doesn't close it. */
  alert?: boolean;
};

function Root({ alert = false, children, ...props }: DialogRootProps) {
  return (
    <AlertContext.Provider value={alert}>
      {alert ? <AlertDialog.Root {...(props as ComponentProps<typeof AlertDialog.Root>)}>{children}</AlertDialog.Root> : <Base.Root {...props}>{children}</Base.Root>}
    </AlertContext.Provider>
  );
}

/** Opens the dialog. Pass the control as its child: `<Dialog.Trigger><Button>Rename</Button></Dialog.Trigger>`. */
function Trigger({ children }: { children: ReactElement }) {
  return <Base.Trigger render={children} />;
}

export type DialogPopupProps = {
  /** Its width: 512px; 352px for a confirmation; 800px for a wide form or a preview. Never wider than the window. */
  size?: NonNullable<VariantProps<typeof dialogStyles>["size"]>;
  /** The rules under the header and over the footer. Leave them off for a short dialog whose parts read apart without them. */
  dividers?: boolean;
  /** Danger tints its frame red, for something that can't be undone; its main button is solid-danger. */
  color?: NonNullable<VariantProps<typeof dialogStyles>["color"]>;
  /** Dialog.Header, then Dialog.Body if there's more to say, then Dialog.Footer. */
  children: ReactNode;
  /** Focuses the dialog itself by default, so the close button's tooltip doesn't open with it; pass a field's ref to focus it instead. */
  initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"];
  className?: string;
};

/** The portal, the blanket and the card, in the middle of the window. */
function Popup({ size, color, dividers = true, children, initialFocus, className }: DialogPopupProps) {
  const s = dialogStyles({ size, color });
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Base.Portal>
      {/* data-overlay: a page showing this in a frame can cover the window while it's open. */}
      <Base.Backdrop data-overlay="" className={s.backdrop()} />
      <Base.Viewport className={s.viewport()}>
        <Base.Popup ref={popup} initialFocus={initialFocus ?? popup} data-dividers={dividers} className={s.popup({ className })}>
          <div className={s.card()}>{children}</div>
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

/** The title, a description under it, and the close button at the end; an alert has no close button. */
function Header({ className, children }: { className?: string; children: ReactNode }) {
  const alert = useContext(AlertContext);
  const s = dialogStyles();
  return (
    <div data-dialog-header="" className={s.header({ className })}>
      <div className={s.heading()}>{children}</div>
      {alert ? null : <Base.Close render={<IconButton icon={X} label="Close" size="md" tooltipSide="left" className={s.close()} />} />}
    </div>
  );
}

/** The dialog's name, for people and screen readers. A question for an alert: "Delete this card?" */
function Title({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Title className={dialogStyles().title({ className })}>{children}</Base.Title>;
}

/** A line or two under the title: what happens, and whether it can be undone. */
function Description({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Description className={dialogStyles().description({ className })}>{children}</Base.Description>;
}

/** The task: a few fields, or a summary. Scrolls when the dialog is taller than the window. */
function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={dialogStyles().body({ className })}>{children}</div>;
}

/** The dialog's actions, at the end, the main one last. */
function Footer({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={dialogStyles().footer({ className })}>{children}</div>;
}

/** Closes the dialog. Pass the control as its child: `<Dialog.Close><Button>Cancel</Button></Dialog.Close>`. */
function Close({ children }: { children: ReactElement }) {
  return <Base.Close render={children} />;
}

/** The centered modal, as compound parts. */
export const Dialog = { Root, Trigger, Popup, Header, Title, Description, Body, Footer, Close };
