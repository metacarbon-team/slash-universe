"use client";

// Alert: Slash's Info card. A message in the page about the page or a part of it, like a card
// that's frozen or a sync that failed. It stays until what it's about changes. Neutral, or a tone
// when the message is a state; the icon follows the tone unless you pass one.
//
//   <Alert.Root tone="warning">
//     <Alert.Icon />
//     <Alert.Title>Receipts are missing</Alert.Title>
//     <Alert.Description>3 transactions over $75 need a receipt by Friday.</Alert.Description>
//     <Alert.Actions><Button size="sm">Upload receipts</Button></Alert.Actions>
//     <Alert.Dismiss />
//   </Alert.Root>

import { CheckCircle, Info, Warning, X, XCircle, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { IconButton } from "./icon-button";

// A grid, so the parts place themselves: the icon in the first column, the title and description
// in the second, the actions and the dismiss button after them. Empty columns take no room.
export const alertStyles = tv({
  slots: {
    root: "grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start rounded-md border p-3 shadow-sm",
    // As tall as a line of text, so the icon lines up with the first line.
    icon: "col-start-1 row-start-1 mr-2 flex h-5 items-center [&_svg]:size-icons-md [&_svg]:shrink-0",
    title: "col-start-2 typography-body-medium",
    description: "col-start-2 typography-body-regular [[data-slot=alert-title]+&]:mt-1",
    actions: "flex items-center gap-2",
    dismiss: "col-start-4 row-start-1 ml-2",
  },
  variants: {
    tone: {
      neutral: {
        root: "border-neutral-subtle-default bg-neutral-subtle-default",
        icon: "text-neutral-subtle-default",
        title: "text-neutral-prominent-default",
        description: "text-neutral-normal-default",
      },
      info: {
        root: "border-info-subtle-default bg-info-subtle-default",
        icon: "text-info-normal-default",
        title: "text-info-prominent-default",
        description: "text-info-normal-default",
      },
      success: {
        root: "border-success-subtle-default bg-success-subtle-default",
        icon: "text-success-normal-default",
        title: "text-success-prominent-default",
        description: "text-success-normal-default",
      },
      warning: {
        root: "border-warning-subtle-default bg-warning-subtle-default",
        icon: "text-warning-normal-default",
        title: "text-warning-prominent-default",
        description: "text-warning-normal-default",
      },
      danger: {
        root: "border-danger-subtle-default bg-danger-subtle-default",
        icon: "text-danger-normal-default",
        title: "text-danger-prominent-default",
        description: "text-danger-normal-default",
      },
    },
    layout: {
      // Actions at the end, centred down the side. Small buttons and the dismiss button are 24px,
      // pulled in to a line's 20px so a one-line alert keeps its height.
      row: { actions: "col-start-3 row-span-2 row-start-1 -my-0.5 ml-3 self-center", dismiss: "row-span-2 -my-0.5 self-center" },
      // Actions under the text, for a longer message; the dismiss button stays at the top.
      column: { actions: "col-start-2 mt-3", dismiss: "-my-0.5" },
    },
  },
  defaultVariants: { tone: "neutral", layout: "row" },
});

type AlertVariants = VariantProps<typeof alertStyles>;
type Tone = NonNullable<AlertVariants["tone"]>;
type Layout = NonNullable<AlertVariants["layout"]>;

/** The icon each tone shows when Alert.Icon has none of its own. */
const TONE_ICON: Record<Tone, PhosphorIcon> = { neutral: Info, info: Info, success: CheckCircle, warning: Warning, danger: XCircle };

const AlertContext = createContext<{ tone: Tone; layout: Layout; dismiss: () => void }>({ tone: "neutral", layout: "row", dismiss: () => {} });

export type AlertRootProps = ComponentPropsWithoutRef<"div"> & {
  /** Neutral, or a state: info to know, success done, warning may go wrong, danger went wrong. */
  tone?: Tone;
  /** row: actions at the end, the default. column: actions under the text, for a longer message. */
  layout?: Layout;
};

/** The card. Holds the icon, title, description, actions and dismiss button, in any order. */
function Root({ tone = "neutral", layout = "row", className, children, ...props }: AlertRootProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <AlertContext.Provider value={{ tone, layout, dismiss: () => setDismissed(true) }}>
      <div className={alertStyles({ tone, layout }).root({ className })} {...props}>
        {children}
      </div>
    </AlertContext.Provider>
  );
}

export type AlertIconProps = {
  /** A Phosphor icon, by its component. Defaults to the tone's: Info, CheckCircle, Warning or XCircle. */
  icon?: PhosphorIcon;
  className?: string;
};

/** A 16px icon that says the same as the tone. */
function Icon({ icon, className }: AlertIconProps) {
  const { tone } = useContext(AlertContext);
  const Shown = icon ?? TONE_ICON[tone];
  return (
    <span className={alertStyles({ tone }).icon({ className })}>
      <Shown aria-hidden />
    </span>
  );
}

/** A few words in medium: what it's about. */
function Title({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  const { tone } = useContext(AlertContext);
  return <p data-slot="alert-title" className={alertStyles({ tone }).title({ className })} {...props} />;
}

/** The message: what happened and what to do, in one or two sentences. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { tone } = useContext(AlertContext);
  return <div data-slot="alert-description" className={alertStyles({ tone }).description({ className })} {...props} />;
}

/** One or two small buttons that fix or explain it, like Upload receipts. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { layout } = useContext(AlertContext);
  return <div className={alertStyles({ layout }).actions({ className })} {...props} />;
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
  const { layout, dismiss } = useContext(AlertContext);
  return (
    <IconButton
      icon={X}
      label={label}
      size="sm"
      tooltip={false}
      onClick={(event) => {
        dismiss();
        onClick?.(event);
      }}
      className={alertStyles({ layout }).dismiss({ className })}
    />
  );
}

/** Slash's Info card, as compound parts. */
export const Alert = { Root, Icon, Title, Description, Actions, Dismiss };
