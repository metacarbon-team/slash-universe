"use client";

// Toast: a short message about something that just happened, like "Link
// copied" or "Comment resolved", in the corner of the window. It closes by
// itself after five seconds, or when it's swiped or dismissed.
//
// Wrap the app once in <ToastProvider>; it renders the toasts. Add them from any
// component inside it with useToast(), or from outside React with a manager:
//
//   const toast = useToast();
//   toast.add({ title: "Link copied" });
//   toast.add({ type: "danger", title: "Couldn't publish v4", description: "…", actionProps: { children: "Retry", onClick: publish } });
//   toast.promise(publish(), { loading: "Publishing v4…", success: "v4 is published", error: "Couldn't publish v4" });

import { Toast as Base, type ToastManager, type ToastObject } from "@base-ui/react/toast";
import { CheckCircle, Info, Warning, WarningCircle, X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { floating } from "../lib/styles";
import { tv } from "../lib/tv";
import { buttonStyles } from "./button";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";

/** Adds, updates and closes toasts. Base UI's toast manager. */
export const useToast = Base.useToastManager;

/** A manager for adding toasts from outside React. Pass it to ToastProvider's toastManager. */
export const createToastManager = Base.createToastManager;

export type { ToastManager };

/** A toast's `type`: neutral by default, a status when the message is a state. `loading` and `error` come from promise(). */
export type ToastType = "info" | "success" | "warning" | "danger" | "loading" | "error";

export const toastStyles = tv({
  slots: {
    // The corner the toasts sit in: bottom right, full width on a narrow window.
    viewport: "fixed right-4 bottom-4 left-4 z-50 outline-none sm:left-auto sm:w-panel",
    root: [
      floating,
      // A stack, newest in front. The ones behind peek out above it, a little smaller, and their content is hidden;
      // hovering or focusing the stack fans it out (data-expanded). Base UI sets the --toast-* variables.
      "[--gap:calc(var(--spacing)*2)] [--peek:calc(var(--spacing)*2)] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))]",
      "[--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--gap)*-1+var(--toast-swipe-movement-y))]",
      "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] h-(--height) w-full origin-bottom select-none data-expanded:h-(--toast-height)",
      "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*var(--peek)-var(--shrink)*var(--height)))_scale(var(--scale))]",
      "data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
      // A strip the size of the gap under each one, so the pointer stays on the stack between toasts.
      "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
      "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
      // In from below the edge, out the same way or the way it was swiped; a fade alone when reduced motion is on.
      "transition-[transform,opacity,height] duration-(--duration-base)",
      "data-starting-style:opacity-0 motion-safe:data-starting-style:[transform:translateY(150%)]",
      "data-ending-style:opacity-0 data-limited:opacity-0",
      "motion-safe:[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
      "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
      "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
    ],
    content:
      "flex gap-2 overflow-hidden py-2.5 pr-2.5 pl-3 transition-opacity duration-(--duration-base) data-behind:opacity-0 data-expanded:opacity-100",
    icon: "flex h-5 w-4 shrink-0 items-center justify-center [&_svg]:size-icon-md",
    title: "text-body-13-medium text-primary",
    description: "text-body-13 text-secondary",
    actions: "flex shrink-0 items-center gap-1.5 self-center",
  },
  variants: {
    // Only the icon takes the status color; the toast itself stays neutral.
    type: {
      neutral: {},
      info: { icon: "text-info" },
      success: { icon: "text-success" },
      warning: { icon: "text-warning" },
      danger: { icon: "text-danger" },
      error: { icon: "text-danger" },
      loading: { icon: "text-secondary" },
    },
    // A title and a description stack, so the icon lines up with the title; otherwise the row is centred.
    stacked: {
      true: { content: "items-start" },
      false: { content: "items-center" },
    },
  },
  defaultVariants: { type: "neutral", stacked: false },
});

const ICONS: Record<ToastType, ReactNode> = {
  info: <Info />,
  success: <CheckCircle />,
  warning: <Warning />,
  danger: <WarningCircle />,
  error: <WarningCircle />,
  loading: <Spinner aria-hidden />,
};

function isType(type: string | undefined): type is ToastType {
  return !!type && type in ICONS;
}

function ToastItem({ toast }: { toast: ToastObject<object> }) {
  const type = isType(toast.type) ? toast.type : "neutral";
  const s = toastStyles({ type, stacked: !!toast.title && !!toast.description });
  return (
    <Base.Root toast={toast} className={s.root()}>
      <Base.Content className={s.content()}>
        {type === "neutral" ? null : <span className={s.icon()}>{ICONS[type]}</span>}
        <div className="flex min-w-0 flex-1 flex-col">
          <Base.Title className={s.title()} />
          {/* A description alone, like promise()'s strings, reads as the title. */}
          <Base.Description className={toast.title ? s.description() : s.title()} />
        </div>
        <div className={s.actions()}>
          <Base.Action className={buttonStyles({ size: "sm" })} />
          <Base.Close render={<IconButton icon={<X />} label="Dismiss" size="sm" tooltip={false} />} />
        </div>
      </Base.Content>
    </Base.Root>
  );
}

function ToastList() {
  const { toasts } = Base.useToastManager();
  return toasts.map((toast) => <ToastItem key={toast.id} toast={toast} />);
}

export type ToastProviderProps = {
  children: ReactNode;
  /** How many toasts show at once. Older ones leave as new ones come. 3 by default. */
  limit?: number;
  /** Milliseconds before a toast closes by itself; 0 keeps it until it's dismissed. 5000 by default. */
  timeout?: number;
  /** A manager from createToastManager(), to add toasts from outside React. */
  toastManager?: ToastManager;
};

/** Once around the app. Renders the toasts in the bottom right corner; F6 moves focus to them. */
export function ToastProvider({ children, limit, timeout, toastManager }: ToastProviderProps) {
  return (
    <Base.Provider limit={limit} timeout={timeout} toastManager={toastManager}>
      {children}
      <Base.Portal>
        <Base.Viewport className={toastStyles().viewport()}>
          <ToastList />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
}
