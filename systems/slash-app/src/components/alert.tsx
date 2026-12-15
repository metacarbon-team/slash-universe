"use client";

// Alert: Slash's Info card. A message in the page about the page or a part of it, like a card
// that's frozen or a sync that failed. It stays until what it's about changes. Neutral, or a color
// when the message is a state; the icon follows the color unless you pass one.
//
//   <Alert.Root color="warning">
//     <Alert.Icon />
//     <Alert.Title>Receipts are missing</Alert.Title>
//     <Alert.Description>3 transactions over $75 need a receipt by Friday.</Alert.Description>
//     <Alert.Actions><Alert.Action>Upload receipts</Alert.Action></Alert.Actions>
//     <Alert.Dismiss />
//   </Alert.Root>

import { CheckCircle, Info, Warning, X, XCircle, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { focusRing } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";

// A grid, so the parts place themselves: the icon in the first column, the title and description
// in the second, and the end column for the dismiss button and, in a row, the actions. Empty
// columns take no room, and the two in the end column never push each other.
export const alertStyles = tv({
  slots: {
    root: "group/alert grid grid-cols-[auto_minmax(0,1fr)_auto] items-start rounded-md border p-3 shadow-sm",
    // As tall as a line of text, so the icon lines up with the first line.
    icon: "col-start-1 row-start-1 mr-2 flex h-5 items-center [&_svg]:size-icons-md [&_svg]:shrink-0",
    title: "col-start-2 typography-body-medium",
    description: "col-start-2 typography-body-regular [[data-slot=alert-title]+&]:mt-1",
    actions: "flex flex-wrap items-center gap-2",
    // A medium button in the alert's color: one step stronger than the card, the title's text.
    action: [
      "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-sm border px-2 whitespace-nowrap select-none typography-button-medium",
      "transition-all duration-100 ease-out hover:transition-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-icons-md",
      focusRing,
    ],
    // A 24px X in the alert's color, on the title's line at the end, pulled in to the line's 20px.
    dismiss: [
      "col-start-3 row-start-1 -my-0.5 ml-2 flex size-6 cursor-pointer items-center justify-center justify-self-end rounded-sm transition-colors [&_svg]:size-icons-md",
      focusRing,
    ],
  },
  variants: {
    color: {
      neutral: {
        root: "border-neutral-subtle-default bg-neutral-subtle-default",
        icon: "text-neutral-prominent-default",
        title: "text-neutral-prominent-default",
        description: "text-neutral-normal-default",
        dismiss: "text-neutral-normal-default hover:bg-interactive-neutral-normal-hover hover:text-neutral-normal-hover active:bg-interactive-neutral-prominent-hover",
        action: "border-neutral-subtle-default bg-neutral-subtle-default text-neutral-normal-default shadow-sm hover:border-neutral-subtle-hover hover:bg-neutral-subtle-hover active:shadow-md",
      },
      info: {
        root: "border-info-subtle-default bg-info-subtle-default",
        icon: "text-info-prominent-default",
        title: "text-info-prominent-default",
        description: "text-info-normal-default",
        dismiss: "text-info-prominent-default hover:bg-info-normal-default active:bg-info-normal-hover",
        action: "border-info-normal-default bg-info-normal-default text-info-prominent-default hover:border-info-normal-hover hover:bg-info-normal-hover active:bg-info-normal-active",
      },
      success: {
        root: "border-success-subtle-default bg-success-subtle-default",
        icon: "text-success-prominent-default",
        title: "text-success-prominent-default",
        description: "text-success-normal-default",
        dismiss: "text-success-prominent-default hover:bg-success-normal-default active:bg-success-normal-hover",
        action: "border-success-normal-default bg-success-normal-default text-success-prominent-default hover:border-success-normal-hover hover:bg-success-normal-hover active:bg-success-normal-active",
      },
      warning: {
        root: "border-warning-subtle-default bg-warning-subtle-default",
        icon: "text-warning-prominent-default",
        title: "text-warning-prominent-default",
        description: "text-warning-normal-default",
        dismiss: "text-warning-prominent-default hover:bg-warning-normal-default active:bg-warning-normal-hover",
        action: "border-warning-normal-default bg-warning-normal-default text-warning-prominent-default hover:border-warning-normal-hover hover:bg-warning-normal-hover active:bg-warning-normal-active",
      },
      danger: {
        root: "border-danger-subtle-default bg-danger-subtle-default",
        icon: "text-danger-prominent-default",
        title: "text-danger-prominent-default",
        description: "text-danger-normal-default",
        dismiss: "text-danger-prominent-default hover:bg-danger-normal-default active:bg-danger-normal-hover",
        action: "border-danger-normal-default bg-danger-normal-default text-danger-prominent-default hover:border-danger-normal-hover hover:bg-danger-normal-hover active:bg-danger-normal-active",
      },
    },
    layout: {
      // Actions at the end, centred down the side. The 32px buttons and the 24px dismiss button are
      // pulled in to a line's 20px, so a one-line alert keeps its height. The dismiss button stays on
      // the title's line, with the icon.
      // With a dismiss button, the actions keep the end and sit under it, level with the description.
      row: {
        actions: [
          "col-start-3 row-span-2 row-start-1 -my-1.5 ml-3 self-center justify-self-end",
          "group-has-[[data-slot=alert-dismiss]]/alert:row-span-1 group-has-[[data-slot=alert-dismiss]]/alert:row-start-2 group-has-[[data-slot=alert-dismiss]]/alert:my-0 group-has-[[data-slot=alert-dismiss]]/alert:mt-2 group-has-[[data-slot=alert-dismiss]]/alert:self-end",
        ],
      },
      // Actions under the title and description, starting where the text does, not under the icon;
      // the dismiss button stays on the title's line.
      column: { actions: "col-start-2 mt-3" },
    },
  },
  defaultVariants: { color: "neutral", layout: "column" },
});

type AlertVariants = VariantProps<typeof alertStyles>;
type Color = NonNullable<AlertVariants["color"]>;
type Layout = NonNullable<AlertVariants["layout"]>;

/** The icon each color shows when Alert.Icon has none of its own. */
const COLOR_ICON: Record<Color, PhosphorIcon> = { neutral: Info, info: Info, success: CheckCircle, warning: Warning, danger: XCircle };

const AlertContext = createContext<{ color: Color; layout: Layout; dismiss: () => void }>({ color: "neutral", layout: "column", dismiss: () => {} });

export type AlertRootProps = Omit<ComponentPropsWithoutRef<"div">, "color"> & {
  /** Neutral, or a state: info to know, success done, warning may go wrong, danger went wrong. */
  color?: Color;
  /** column, the default: actions under the title and description, lined up with the text. row: actions at the end, for a short message. */
  layout?: Layout;
};

/** The card. Holds the icon, title, description, actions and dismiss button, in any order. */
function Root({ color = "neutral", layout = "column", className, children, ...props }: AlertRootProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <AlertContext.Provider value={{ color, layout, dismiss: () => setDismissed(true) }}>
      <div className={alertStyles({ color, layout }).root({ className })} {...props}>
        {children}
      </div>
    </AlertContext.Provider>
  );
}

export type AlertIconProps = {
  /** A Phosphor icon, by its component. Defaults to the color's: Info, CheckCircle, Warning or XCircle. */
  icon?: PhosphorIcon;
  className?: string;
};

/** A 16px icon that says the same as the color. */
function Icon({ icon, className }: AlertIconProps) {
  const { color } = useContext(AlertContext);
  const Shown = icon ?? COLOR_ICON[color];
  return (
    <span className={alertStyles({ color }).icon({ className })}>
      <Shown aria-hidden />
    </span>
  );
}

/** A few words in medium: what it's about. Every alert has one, and it can stand alone. */
function Title({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  const { color } = useContext(AlertContext);
  return <p data-slot="alert-title" className={alertStyles({ color }).title({ className })} {...props} />;
}

/** The message under the title: what happened and what to do, in one or two sentences. Never without a title. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { color } = useContext(AlertContext);
  return <div data-slot="alert-description" className={alertStyles({ color }).description({ className })} {...props} />;
}

/** Where the actions go: one or two Alert.Action buttons that fix or explain it, like Upload receipts. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { layout } = useContext(AlertContext);
  return <div className={alertStyles({ layout }).actions({ className })} {...props} />;
}

export type AlertActionProps = ComponentPropsWithoutRef<"button"> & {
  /** A Phosphor icon before the label, by its component. */
  icon?: PhosphorIcon;
};

/** A medium button in the alert's color. The first is what fixes it; a second explains it. */
function Action({ icon: ActionIcon, type = "button", className, children, ...props }: AlertActionProps) {
  const { color } = useContext(AlertContext);
  return (
    <button type={type} className={alertStyles({ color }).action({ className })} {...props}>
      {ActionIcon ? <ActionIcon aria-hidden /> : null}
      {children}
    </button>
  );
}

export type AlertDismissProps = {
  /** Called when it's clicked, after the alert hides itself. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The button's name. Defaults to "Dismiss". */
  label?: string;
  className?: string;
};

/** An X that hides the alert. Leave it out when the alert has to stay until its cause is fixed. */
function Dismiss({ onClick, label = "Dismiss", className }: AlertDismissProps) {
  const { color, dismiss } = useContext(AlertContext);
  return (
    <button
      type="button"
      aria-label={label}
      data-slot="alert-dismiss"
      onClick={(event) => {
        dismiss();
        onClick?.(event);
      }}
      className={alertStyles({ color }).dismiss({ className })}
    >
      <X aria-hidden />
    </button>
  );
}

/** Slash's Info card, as compound parts. */
export const Alert = { Root, Icon, Title, Description, Actions, Action, Dismiss };
