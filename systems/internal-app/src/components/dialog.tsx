"use client";

// Dialog: a focused task above the page, like Connect Claude or confirming a
// delete. The page behind is dimmed and inert until it closes.
//
// The header, body and actions sit on a white card. Under it, an optional tray
// holds one message, like a status or a warning, in a tone; with nothing to say
// there's no tray, and the dialog is just the card.
//
//   <Dialog>
//     <DialogTrigger render={<Button>Approve v4</Button>} />
//     <DialogPopup title="Approve v4?" description="…">
//       <DialogBody>…</DialogBody>
//       <DialogActions>
//         <DialogClose render={<Button variant="ghost">Cancel</Button>} />
//         <Button variant="cta">Approve v4</Button>
//       </DialogActions>
//       <DialogTray tone="warning" icon={<Warning />} title="Claude is still building a draft">…</DialogTray>
//     </DialogPopup>
//   </Dialog>
//
// An alert dialog asks to confirm something that can't be undone. It has no close button and a click
// outside doesn't close it, so the answer comes from its buttons or Escape:
//
//   <Dialog alert>
//     <DialogTrigger render={<Button variant="danger">Delete canvas</Button>} />
//     <DialogPopup title="Delete Billing settings?" description="Its 4 versions and 12 comments go too. You can't undo this.">
//       <DialogActions>
//         <DialogClose render={<Button variant="ghost">Cancel</Button>} />
//         <Button variant="danger-bold" onClick={remove}>Delete canvas</Button>
//       </DialogActions>
//     </DialogPopup>
//   </Dialog>

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as Base } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import { Children, createContext, isValidElement, useContext, type ReactNode } from "react";
import { popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Avatar } from "./avatar";
import { IconButton } from "./icon-button";

const AlertContext = createContext(false);

export type DialogProps = Base.Root.Props & {
  /** Confirms something that can't be undone: role="alertdialog", no close button, and a click outside doesn't close it. */
  alert?: boolean;
};

export function Dialog({ alert = false, ...props }: DialogProps) {
  return (
    <AlertContext.Provider value={alert}>
      {alert ? <AlertDialog.Root {...(props as AlertDialog.Root.Props)} /> : <Base.Root {...props} />}
    </AlertContext.Provider>
  );
}

export const DialogTrigger = Base.Trigger;
export const DialogClose = Base.Close;

export type DialogPopupProps = {
  /** What the dialog is for, in a few words. */
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** An icon tile before the title. */
  icon?: ReactNode;
  /** DialogBody, DialogActions and an optional DialogTray, in that order. */
  children?: ReactNode;
  className?: string;
};

export function DialogPopup({ title, description, icon, children, className }: DialogPopupProps) {
  const alert = useContext(AlertContext);
  // The tray sits under the card, so it's pulled out of the children; everything else goes on the card.
  const items = Children.toArray(children);
  const tray = items.filter((c) => isValidElement(c) && c.type === DialogTray);
  const card = items.filter((c) => !(isValidElement(c) && c.type === DialogTray));
  return (
    <Base.Portal>
      <Base.Backdrop className="fixed inset-0 z-50 bg-overlay transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <Base.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* The popup clips the card's ring at its own edges, so only the line above the tray shows. Its fill matches
            the card, so no other color shows at the shared corners; the tray brings its own. */}
        <Base.Popup
          className={cn("flex max-h-full w-dialog max-w-full flex-col overflow-hidden rounded-lg bg-primary material-modal outline-none", popupMotion, className)}
        >
          {/* Above the tray, which tucks 12px under its bottom corners. */}
          <div className="relative z-10 flex min-h-0 flex-col rounded-lg bg-primary material-small">
            {/* Without the close button, the header keeps the same inset on both sides. */}
            <div className={cn("flex shrink-0 items-start gap-3 py-4 pl-4", alert ? "pr-4" : "pr-3")}>
              {icon ? <Avatar icon={icon} shape="square" size="md" /> : null}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Base.Title className="text-heading-16-semibold">{title}</Base.Title>
                {description ? <Base.Description className="text-body-13 text-secondary">{description}</Base.Description> : null}
              </div>
              {alert ? null : <Base.Close render={<IconButton icon={<X />} label="Close" size="sm" tooltip={false} />} />}
            </div>
            {card}
          </div>
          {tray}
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

/**
 * The task, between the header and the actions. Scrolls when the dialog is taller than the window; the actions and the tray stay in view.
 * It reaches 4px up into the header's padding, so the focus ring of a field at its top isn't cut off by the scroll.
 */
export function DialogBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("-mt-1 flex min-h-0 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-4", className)}>{children}</div>;
}

/** Buttons at the end of the card, the main one last. For steps, put Back first with `className="mr-auto"`. */
export function DialogActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 items-center justify-end gap-2 px-4 pb-4", className)}>{children}</div>;
}

export const dialogTrayStyles = tv({
  slots: {
    // -mt-3 and the extra 12px on top put the tray's color behind the card's rounded bottom corners.
    base: "-mt-3 flex shrink-0 gap-2 px-4 pt-6 pb-3 text-body-13",
    icon: "flex h-5 w-4 shrink-0 items-center justify-center [&_svg]:size-icon-md",
    title: "text-body-13-medium",
  },
  variants: {
    tone: {
      neutral: { base: "bg-tertiary text-secondary", title: "text-primary" },
      info: { base: "bg-info text-info" },
      success: { base: "bg-success text-success" },
      warning: { base: "bg-warning text-warning" },
      danger: { base: "bg-danger text-danger" },
    },
    // A title puts the text under it, so the icon lines up with the title; otherwise the row is centred.
    stacked: {
      true: { base: "items-start" },
      false: { base: "items-center" },
    },
  },
  defaultVariants: { tone: "neutral", stacked: false },
});

export type DialogTrayProps = {
  /** Neutral, or a status color when the message is a state, like a warning. */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** A 16px icon before the message that says the same as its tone. */
  icon?: ReactNode;
  /** A few words in medium, with the text under it. */
  title?: ReactNode;
  /** The message. Or a row of your own, like a status dot, its text and a link, key hints, or step progress. */
  children?: ReactNode;
  className?: string;
};

/** One message under the card, which stays in view while the body scrolls. Leave it out when there's nothing to say. */
export function DialogTray({ tone, icon, title, children, className }: DialogTrayProps) {
  const s = dialogTrayStyles({ tone, stacked: !!title });
  return (
    <div className={s.base({ className })}>
      {icon ? <span className={s.icon()}>{icon}</span> : null}
      {title ? (
        <div className="flex min-w-0 flex-1 flex-col">
          <p className={s.title()}>{title}</p>
          {children ? <div>{children}</div> : null}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
