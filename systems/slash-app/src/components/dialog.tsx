"use client";

// Dialog: a short task in the middle of the page, like confirming a delete or naming a card. A
// card over a blurred blanket, with a header, a body that scrolls, and a footer of actions; a
// close button floats above it. The page behind is inert until it closes. For a record's details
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
// doesn't close it, so the answer comes from its buttons or Escape. `<Dialog.Root alert>`.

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
    popup: [
      "flex max-h-full max-w-full flex-col items-end gap-2 outline-none",
      "transition-[opacity,scale] duration-200 ease-in-out data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-opacity",
    ],
    card: "flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-neutral-normal-default bg-neutral-subtle-default shadow-xl",
    header: "flex shrink-0 flex-col gap-0.5 border-b border-neutral-normal-default bg-gradient-dots-subtle-top px-3 py-4",
    title: "typography-title-semibold text-neutral-prominent-default",
    description: "typography-caption-regular text-neutral-normal-default",
    body: "min-h-0 flex-1 overflow-y-auto px-3 py-4",
    // Straight after the header, with no body between, the header's rule is enough.
    footer: "flex shrink-0 justify-end gap-2 border-t border-neutral-normal-default px-3 py-3 [[data-dialog-header]+&]:border-t-0",
  },
  variants: {
    size: {
      sm: { popup: "w-100" },
      md: { popup: "w-120" },
    },
  },
  defaultVariants: { size: "md" },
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
  /** Its width: 480px, or 400px for a confirmation. Never wider than the window. */
  size?: NonNullable<VariantProps<typeof dialogStyles>["size"]>;
  /** Dialog.Header, then Dialog.Body if there's more to say, then Dialog.Footer. */
  children: ReactNode;
  /** Focuses the dialog itself by default, so the close button's tooltip doesn't open with it; pass a field's ref to focus it instead. */
  initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"];
  className?: string;
};

/** The portal, the blanket, the card and its close button, in the middle of the window. */
function Popup({ size, children, initialFocus, className }: DialogPopupProps) {
  const alert = useContext(AlertContext);
  const s = dialogStyles({ size });
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Base.Portal>
      <Base.Backdrop className={s.backdrop()} />
      <Base.Viewport className={s.viewport()}>
        <Base.Popup ref={popup} initialFocus={initialFocus ?? popup} className={s.popup({ className })}>
          {alert ? null : <Base.Close render={<IconButton icon={X} label="Close" variant="solid-neutral" size="md" tooltipSide="left" />} />}
          <div className={s.card()}>{children}</div>
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

function Header({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div data-dialog-header="" className={dialogStyles().header({ className })}>
      {children}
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
