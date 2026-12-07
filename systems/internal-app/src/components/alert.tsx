"use client";

// Alert: a message in the page, about the page or a part of it, that stays until
// what it's about changes. Neutral, or a status tone when the message is a state.
// For a short confirmation after an action, use a toast; for a message inside a
// dialog, use DialogTray.
//
//   <Alert tone="warning" icon={<Warning />} title="Claude is still building a draft" actions={<Button size="sm">View draft</Button>}>
//     Reviews start when it's published.
//   </Alert>

import { X } from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";
import { ToneContext } from "../lib/tone";
import { tv } from "../lib/tv";
import { IconButton } from "./icon-button";

// The tones match DialogTray and Badge. A status tone recolors the ring too.
export const alertStyles = tv({
  slots: {
    base: "flex gap-2 rounded-md py-2.5 pr-2.5 pl-3 text-body-13 material-small",
    icon: "flex h-5 w-4 shrink-0 items-center justify-center [&_svg]:size-icon-md",
    title: "text-body-13-medium",
    actions: "flex shrink-0 items-center gap-1.5 self-center",
  },
  variants: {
    tone: {
      neutral: { base: "bg-tertiary text-secondary", title: "text-primary" },
      info: { base: "bg-info text-info material-info" },
      success: { base: "bg-success text-success material-success" },
      warning: { base: "bg-warning text-warning material-warning" },
      danger: { base: "bg-danger text-danger material-danger" },
    },
    // A title puts the text under it, so the icon lines up with the title; otherwise the row is centred.
    stacked: {
      true: { base: "items-start" },
      false: { base: "items-center" },
    },
  },
  defaultVariants: { tone: "neutral", stacked: false },
});

export type AlertProps = Omit<ComponentProps<"div">, "title"> & {
  /** Neutral, or a status color when the message is a state, like a warning. */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** A 16px icon before the message that says the same as its tone. */
  icon?: ReactNode;
  /** A few words in medium, with the message under it. */
  title?: ReactNode;
  /** The message: one or two sentences. */
  children?: ReactNode;
  /** One or two small buttons at the end, like Retry or View draft. They take the alert's tone. */
  actions?: ReactNode;
  /** Adds a close button. Leave it out when the alert has to stay until its cause is fixed. */
  onDismiss?: () => void;
};

export function Alert({ tone, icon, title, children, actions, onDismiss, className, ...props }: AlertProps) {
  const s = alertStyles({ tone, stacked: !!title && !!children });
  return (
    <div className={s.base({ className })} {...props}>
      {icon ? <span className={s.icon()}>{icon}</span> : null}
      <div className="flex min-w-0 flex-1 flex-col">
        {title ? <p className={s.title()}>{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
      {actions || onDismiss ? (
        // Buttons here take the alert's tone, so they match it without a prop.
        <ToneContext value={tone === "neutral" ? undefined : tone}>
          <div className={s.actions()}>
            {actions}
            {onDismiss ? <IconButton icon={<X />} label="Dismiss" size="sm" tooltip={false} onClick={onDismiss} /> : null}
          </div>
        </ToneContext>
      ) : null}
    </div>
  );
}
