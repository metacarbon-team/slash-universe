"use client";

// Dialog: a focused task above the page, like Connect Claude or confirming a
// delete. The page behind is dimmed and inert until it closes.
//
//   <Dialog>
//     <DialogTrigger render={<Button>Connect Claude</Button>} />
//     <DialogPopup title="Connect Claude" description="…" icon={<Sparkle />}>
//       <DialogBody>…</DialogBody>
//       <DialogFooter>…</DialogFooter>
//     </DialogPopup>
//   </Dialog>

import { Dialog as Base } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";
import { Avatar } from "./avatar";
import { IconButton } from "./icon-button";

export const Dialog = Base.Root;
export const DialogTrigger = Base.Trigger;
export const DialogClose = Base.Close;

export type DialogPopupProps = {
  /** What the dialog is for, in a few words. */
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** An icon tile before the title. */
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function DialogPopup({ title, description, icon, children, className }: DialogPopupProps) {
  return (
    <Base.Portal>
      <Base.Backdrop className="fixed inset-0 z-50 bg-overlay transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <Base.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
        <Base.Popup className={cn("flex w-dialog max-w-full flex-col rounded-lg bg-primary material-modal outline-none", popupMotion, className)}>
          <div className="flex items-start gap-3 py-4 pr-3 pl-4">
            {icon ? <Avatar icon={icon} shape="square" size="md" /> : null}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <Base.Title className="text-heading-16-semibold">{title}</Base.Title>
              {description ? <Base.Description className="text-body-13 text-secondary">{description}</Base.Description> : null}
            </div>
            <Base.Close render={<IconButton icon={<X />} label="Close" size="sm" tooltip={false} />} />
          </div>
          {children}
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

/** The content between the header and the footer. */
export function DialogBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-4 px-4 pb-4", className)}>{children}</div>;
}

/** Actions at the end, the primary one last. Put a status or a note first with mr-auto. */
export function DialogFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-end gap-2 rounded-b-lg border-t border-divider-secondary bg-secondary px-4 py-3", className)}>
      {children}
    </div>
  );
}
