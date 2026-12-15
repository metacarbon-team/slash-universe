"use client";

// Toast: a short message about something that just happened, like "Card frozen", in the bottom
// right corner. A white card in a thin frame tinted by its color, with a status icon, a title, a
// line under it and an action. It closes by itself after five seconds, or when it's swiped or
// dismissed; several stack, newest in front, and fan out on hover.
//
// Wrap the app once in <Toast.Provider>; it renders the toasts. Add them from any component inside
// it with useToast(), or from outside React with a manager from createToastManager():
//
//   const toast = useToast();
//   toast.add({ color: "success", title: "Card frozen", description: "Maya Chen's card ending 4242" });
//   toast.add({ title: "Bill archived", actionProps: { children: "Undo", onClick: restore } });
//   toast.promise(pay(), { loading: "Paying Figma…", success: "Figma is paid", error: "Couldn't pay Figma" });
//
// For a toast with no logic of its own, wrap the control: <Toast.Trigger toast={{ title: "Link copied" }}><Button>Copy link</Button></Toast.Trigger>

import { Toast as Base, type ToastManager, type ToastManagerAddOptions, type ToastObject } from "@base-ui/react/toast";
import { CheckCircle, CircleNotch, Info, Warning, X, XCircle } from "@phosphor-icons/react";
import { cloneElement, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { tv } from "../lib/tv";
import { Button } from "./button";
import { IconButton } from "./icon-button";

/** A toast's color: neutral when left out. */
export type ToastColor = "neutral" | "info" | "success" | "warning" | "danger";

/** What toast.add() takes: color, loading, title, description, actionProps, timeout, priority. */
export type ToastOptions = Omit<ToastManagerAddOptions<object>, "type"> & {
  color?: ToastColor;
  /** A spinner in place of the icon, for something still running. promise() sets it on its own. */
  loading?: boolean;
};

type Manager = ReturnType<typeof Base.useToastManager>;
/** The manager, with add() and update() taking color and loading. Base UI keeps whatever a toast is given. */
export type ToastManagerApi = Omit<Manager, "add" | "update"> & {
  add: (toast: ToastOptions) => string;
  update: (id: string, toast: Partial<ToastOptions>) => void;
};

/** Adds, updates and closes toasts: Base UI's toast manager. */
export const useToast = Base.useToastManager as () => ToastManagerApi;

/** A manager for adding toasts from outside React, like a mock API. Pass it to Toast.Provider's toastManager. */
export const createToastManager = Base.createToastManager;

export type { ToastManager };

export const toastStyles = tv({
  slots: {
    // The corner the toasts sit in, 24px in, 364px wide.
    viewport: "fixed right-6 bottom-6 z-50 w-91 max-w-[calc(100vw-3rem)] outline-none",
    root: [
      // A stack, newest in front: the ones behind peek out above it, a little smaller, their content hidden;
      // hovering or focusing the stack fans it out (data-expanded). Base UI sets the --toast-* variables.
      "[--gap:calc(var(--spacing)*2)] [--peek:calc(var(--spacing)*3)] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))]",
      "[--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--gap)*-1+var(--toast-swipe-movement-y))]",
      "absolute right-0 bottom-0 left-0 z-[calc(1000-var(--toast-index))] h-(--height) origin-bottom select-none data-expanded:h-(--toast-height)",
      "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*var(--peek)-var(--shrink)*var(--height)))_scale(var(--scale))]",
      "data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
      // A strip the size of the gap under each one, so the pointer stays on the stack between toasts.
      "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
      // In from below the edge, out the same way or the way it was swiped; a fade alone with reduced motion.
      "transition-[transform,opacity,height] duration-200 ease-out",
      "data-starting-style:opacity-0 motion-safe:data-starting-style:[transform:translateY(150%)]",
      "data-ending-style:opacity-0 data-limited:opacity-0",
      "motion-safe:[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
      "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
      "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
      // The frame: 2px of the toast's color around the card.
      "rounded-lg border border-neutral-normal-default p-0.5 shadow-md backdrop-blur-xs",
      focusRing,
    ],
    surface: "h-full overflow-hidden rounded-md bg-surface-neutral shadow-sm",
    content: "flex items-start gap-2 p-2 transition-opacity duration-200 ease-out data-behind:opacity-0 data-expanded:opacity-100",
    icon: "flex h-6 shrink-0 items-center [&>svg]:size-icons-lg",
    // 2px down, so a 20px line sits in the middle of the 24px row the icon and buttons share.
    text: "flex min-w-0 flex-1 flex-col gap-0.5 py-0.5",
    title: "typography-body-medium text-neutral-prominent-default",
    description: "typography-body-regular text-neutral-normal-default",
    actions: "flex h-6 shrink-0 items-center gap-1",
  },
  variants: {
    look: {
      neutral: { root: "bg-neutral-muted-default", icon: "text-neutral-subtle-default" },
      info: { root: "bg-info-prominent-default", icon: "text-info-subtle-default" },
      success: { root: "bg-success-prominent-default", icon: "text-success-subtle-default" },
      warning: { root: "bg-warning-prominent-default", icon: "text-warning-subtle-default" },
      danger: { root: "bg-danger-prominent-default", icon: "text-danger-subtle-default" },
      loading: { root: "bg-neutral-muted-default", icon: "text-neutral-subtle-default" },
    },
  },
  defaultVariants: { look: "neutral" },
});

type Look = "neutral" | "info" | "success" | "warning" | "danger" | "loading";

const ICONS: Record<Look, ReactNode> = {
  neutral: <Info aria-hidden weight="fill" />,
  info: <Info aria-hidden weight="fill" />,
  success: <CheckCircle aria-hidden weight="fill" />,
  warning: <Warning aria-hidden weight="fill" />,
  danger: <XCircle aria-hidden weight="fill" />,
  loading: <CircleNotch aria-hidden className="motion-safe:animate-spin" />,
};

// Its look: loading first, then the color it was given; promise() sets type instead, loading, success or error.
const lookOf = (toast: ToastObject<object> & ToastOptions): Look =>
  toast.loading || toast.type === "loading"
    ? "loading"
    : (toast.color ?? (toast.type === "error" ? "danger" : toast.type === "success" ? "success" : "neutral"));

function Item({ toast }: { toast: ToastObject<object> & ToastOptions }) {
  const { close } = Base.useToastManager();
  const look = lookOf(toast);
  const s = toastStyles({ look });
  return (
    <Base.Root toast={toast} className={s.root()}>
      <div className={s.surface()}>
        <Base.Content className={s.content()}>
          <span className={s.icon()}>{ICONS[look]}</span>
          <div className={s.text()}>
            <Base.Title className={s.title()} />
            {/* A description alone, like promise()'s strings, reads as the title. */}
            <Base.Description className={toast.title ? s.description() : s.title()} />
          </div>
          <div className={s.actions()}>
            {/* An action closes the toast once it runs. */}
            <Base.Action render={<Button variant="ghost-neutral" size="sm" />} onClick={() => close(toast.id)} />
            <Base.Close render={<IconButton icon={X} label="Dismiss" size="sm" tooltip={false} />} />
          </div>
        </Base.Content>
      </div>
    </Base.Root>
  );
}

function List() {
  const { toasts } = Base.useToastManager();
  return toasts.map((toast) => <Item key={toast.id} toast={toast} />);
}

export type ToastProviderProps = {
  children: ReactNode;
  /** How many show at once; older ones leave as new ones come. 3 by default. */
  limit?: number;
  /** Milliseconds before a toast closes by itself; 0 keeps it until it's dismissed. 5000 by default. */
  timeout?: number;
  /** A manager from createToastManager(), to add toasts from outside React. */
  toastManager?: ToastManager;
  className?: string;
};

/** Once around the app. Renders the toasts in the bottom right corner; F6 moves focus to them. */
function Provider({ children, limit, timeout, toastManager, className }: ToastProviderProps) {
  return (
    <Base.Provider limit={limit} timeout={timeout} toastManager={toastManager}>
      {children}
      <Base.Portal>
        <Base.Viewport data-slot="toast-viewport" className={toastStyles().viewport({ className })}>
          <List />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
}

/** Adds a toast when its child is clicked, after the child's own onClick. Inside Toast.Provider. */
function Trigger({ toast, children }: { toast: ToastOptions; children: ReactElement<{ onClick?: (event: MouseEvent) => void }> }) {
  const { add } = useToast();
  return cloneElement(children, {
    onClick: (event: MouseEvent) => {
      children.props.onClick?.(event);
      add(toast);
    },
  });
}

/** Toasts, as compound parts: the provider that shows them, and a trigger that adds one. */
export const Toast = { Provider, Trigger };
