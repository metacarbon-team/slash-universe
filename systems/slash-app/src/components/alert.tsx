"use client";

// Alert: Slash's Info card. A message in the page about the page or a part of it, like a card
// that's frozen or a sync that failed. It stays until what it's about changes. Neutral, or a tone
// when the message is a state; the icon follows the tone unless you pass one.
//
//   <Alert.Root tone="warning">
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
    actions: "flex flex-wrap items-center gap-2",
    // A medium button in the alert's tone: one step stronger than the card, the title's text.
    action: [
      "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-sm border px-2 whitespace-nowrap select-none typography-button-medium",
      "transition-all duration-100 ease-out hover:transition-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-icons-md",
      focusRing,
    ],
    dismiss: "col-start-4 row-start-1 ml-2",
  },
  variants: {
    tone: {
      neutral: {
        root: "border-neutral-subtle-default bg-neutral-subtle-default",
        icon: "text-neutral-prominent-default",
        title: "text-neutral-prominent-default",
        description: "text-neutral-subtle-default",
        action: "border-neutral-subtle-default bg-neutral-subtle-default text-neutral-normal-default shadow-sm hover:border-neutral-subtle-hover hover:bg-neutral-subtle-hover active:shadow-md",
      },
      info: {
        root: "border-info-subtle-default bg-info-subtle-default",
        icon: "text-info-prominent-default",
        title: "text-info-prominent-default",
        description: "text-info-subtle-default",
        action: "border-info-normal-default bg-info-normal-default text-info-prominent-default hover:border-info-normal-hover hover:bg-info-normal-hover active:bg-info-normal-active",
      },
      success: {
        root: "border-success-subtle-default bg-success-subtle-default",
        icon: "text-success-prominent-default",
        title: "text-success-prominent-default",
        description: "text-success-subtle-default",
        action: "border-success-normal-default bg-success-normal-default text-success-prominent-default hover:border-success-normal-hover hover:bg-success-normal-hover active:bg-success-normal-active",
      },
      warning: {
        root: "border-warning-subtle-default bg-warning-subtle-default",
        icon: "text-warning-prominent-default",
        title: "text-warning-prominent-default",
        description: "text-warning-subtle-default",
        action: "border-warning-normal-default bg-warning-normal-default text-warning-prominent-default hover:border-warning-normal-hover hover:bg-warning-normal-hover active:bg-warning-normal-active",
      },
      danger: {
        root: "border-danger-subtle-default bg-danger-subtle-default",
        icon: "text-danger-prominent-default",
        title: "text-danger-prominent-default",
        description: "text-danger-subtle-default",
        action: "border-danger-normal-default bg-danger-normal-default text-danger-prominent-default hover:border-danger-normal-hover hover:bg-danger-normal-hover active:bg-danger-normal-active",
      },
    },
    layout: {
      // Actions at the end, centred down the side. The 32px buttons and the 24px dismiss button are
      // pulled in to a line's 20px, so a one-line alert keeps its height. The dismiss button stays on
      // the title's line, with the icon.
      row: { actions: "col-start-3 row-span-2 row-start-1 -my-1.5 ml-3 self-center", dismiss: "-my-0.5" },
      // Actions under the title and description, starting where the text does, not under the icon;
      // the dismiss button stays on the title's line.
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
  /** row: actions at the end, the default. column: actions under the title and description, lined up with the text. */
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

/** Where the actions go: one or two Alert.Action buttons that fix or explain it, like Upload receipts. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { layout } = useContext(AlertContext);
  return <div className={alertStyles({ layout }).actions({ className })} {...props} />;
}

export type AlertActionProps = ComponentPropsWithoutRef<"button"> & {
  /** A Phosphor icon before the label, by its component. */
  icon?: PhosphorIcon;
};

/** A medium button in the alert's tone. The first is what fixes it; a second explains it. */
function Action({ icon: ActionIcon, type = "button", className, children, ...props }: AlertActionProps) {
  const { tone } = useContext(AlertContext);
  return (
    <button type={type} className={alertStyles({ tone }).action({ className })} {...props}>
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
export const Alert = { Root, Icon, Title, Description, Actions, Action, Dismiss };
