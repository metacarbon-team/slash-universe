"use client";

// Drawer: a side sheet that slides in from the right, above the page, for a
// longer look or a longer task without leaving it: a canvas's details, its
// version history, the filters for a table. The page behind is dimmed and
// inert until it closes. On a touch screen it swipes away to the right.
//
//   <Drawer>
//     <DrawerTrigger render={<Button>Details</Button>} />
//     <DrawerPopup title="Billing settings" description="Canvas · 4 versions">
//       <DrawerBody>…</DrawerBody>
//       <DrawerActions>
//         <DrawerClose render={<Button variant="ghost">Cancel</Button>} />
//         <Button variant="cta">Save</Button>
//       </DrawerActions>
//     </DrawerPopup>
//   </Drawer>

import { Drawer as Base } from "@base-ui/react/drawer";
import { X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { IconButton } from "./icon-button";

export type DrawerProps = Omit<
  Base.Root.Props,
  "swipeDirection" | "snapPoints" | "defaultSnapPoint" | "snapPoint" | "onSnapPointChange" | "snapToSequentialPoints"
>;

/** Opens from the right, so it swipes away to the right. */
export function Drawer(props: DrawerProps) {
  return <Base.Root swipeDirection="right" {...props} />;
}

export const DrawerTrigger = Base.Trigger;
export const DrawerClose = Base.Close;

const popup = tv({
  base: [
    "flex h-full max-w-full flex-col overflow-hidden rounded-lg bg-primary material-modal outline-none",
    // Follows a swipe, then slides out past its 6px gutter. Reduced motion fades it instead.
    "translate-x-(--drawer-swipe-movement-x) transition-[translate,opacity] duration-(--duration-base) data-swiping:duration-0 data-swiping:select-none",
    "motion-safe:data-starting-style:translate-x-[calc(100%+--spacing(1.5))] motion-safe:data-ending-style:translate-x-[calc(100%+--spacing(1.5))]",
    "motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
  ],
  variants: {
    size: {
      md: "w-panel",
      lg: "w-dialog",
    },
  },
  defaultVariants: { size: "md" },
});

export type DrawerPopupProps = {
  /** What it shows, in a few words. */
  title: ReactNode;
  /** One line under the title, like what it belongs to. */
  description?: ReactNode;
  /** md is a detail panel's width, 320px; lg is a dialog's, 520px, for a form or a table. */
  size?: "md" | "lg";
  /** A DrawerBody, then DrawerActions if it has buttons. */
  children?: ReactNode;
  className?: string;
};

export function DrawerPopup({ title, description, size, children, className }: DrawerPopupProps) {
  return (
    <Base.Portal>
      <Base.Backdrop className="fixed inset-0 z-50 bg-overlay opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-(--duration-base) data-swiping:duration-0 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      {/* The same 6px gutter as the app shell, so it sits like another panel. */}
      <Base.Viewport className="fixed inset-0 z-50 flex justify-end p-1.5">
        <Base.Popup className={popup({ size, className })}>
          {/* Content: a mouse can select its text instead of dragging the drawer. Touch still swipes. */}
          <Base.Content className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-start gap-3 py-4 pr-3 pl-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Base.Title className="text-heading-16-semibold">{title}</Base.Title>
                {description ? <Base.Description className="text-body-13 text-secondary">{description}</Base.Description> : null}
              </div>
              <Base.Close render={<IconButton icon={<X />} label="Close" size="sm" tooltip={false} />} />
            </div>
            {children}
          </Base.Content>
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

/** Everything under the header. Takes the height that's left and scrolls; the actions stay at the bottom. */
export function DrawerBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4", className)}>{children}</div>;
}

/** Buttons along the bottom, the main one last, above a divider. */
export function DrawerActions({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex shrink-0 items-center justify-end gap-2 border-t border-divider-secondary px-4 py-3", className)}>{children}</div>
  );
}
