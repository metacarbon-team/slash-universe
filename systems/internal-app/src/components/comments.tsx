"use client";

// Comments: threads pinned to a spot on something people review, like a frame on a canvas.
//
//   CommentPin     a thread's place: its author's initials in a speech bubble whose corner sits
//                  on the spot. Place it with its bottom-left corner on the point.
//   CommentPopup   the floating card a pin opens: where it is and the thread's actions on top,
//                  the comments, then a reply field; or a new comment's composer
//   Comment        one comment in a thread: who, when, what they wrote
//   CommentRow     a thread in a list, like a comments panel: who started it, the first comment
//                  and where it is
//
//   <CommentPin name="Jonah Park" label="Jonah Park's comment" open onClick={…} />
//   <CommentPopup title="Ready to submit" actions={…} footer={<Textarea … />}>
//     <Comment name="Jonah Park" time="2h" lead>Should Submit stay disabled?</Comment>
//   </CommentPopup>

import type { ComponentProps, ReactNode } from "react";
import { Avatar, initials } from "./avatar";
import { cn, tv, type VariantProps } from "../lib/tv";

// ---- Pin ------------------------------------------------------------------------------

export const commentPinStyles = tv({
  // Round but for the bottom-left corner, the bubble's tail, which marks the spot.
  base: "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full rounded-bl-xs text-label-10-medium transition select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
  variants: {
    state: {
      // A thread that's waiting: white, with a ring.
      default: "size-6 bg-primary text-primary material-small hover:bg-tertiary",
      // A thread with a comment the viewer hasn't read: dark, so it stands out on a busy frame.
      unread: "size-6 bg-inverse-primary text-inverse-primary material-small hover:bg-inverse-secondary",
      // The thread that's open, or a new one being written: dark, and raised.
      open: "size-6 bg-inverse-primary text-inverse-primary material-medium",
      // A resolved thread, when they're shown: quiet.
      resolved: "size-6 bg-secondary text-tertiary material-small material-thin hover:text-secondary",
    },
  },
  defaultVariants: { state: "default" },
});

export type CommentPinProps = Omit<ComponentProps<"button">, "children" | "aria-label"> &
  VariantProps<typeof commentPinStyles> & {
    /** Who started the thread: their initials show on the pin. */
    name: string;
    /** What a screen reader says, like "Jonah Park's comment on Ready to submit". */
    label: string;
  };

export function CommentPin({ name, label, state, className, type = "button", ...props }: CommentPinProps) {
  return (
    <button type={type} aria-label={label} className={commentPinStyles({ state, className })} {...props}>
      {initials(name) || "?"}
    </button>
  );
}

// ---- Popup ----------------------------------------------------------------------------

export type CommentPopupProps = Omit<ComponentProps<"div">, "title"> & {
  /** Where the thread is, like the frame's name. Quiet, at the top. */
  title: ReactNode;
  /** Icon buttons at the end of the top row: resolve, close. */
  actions?: ReactNode;
  /** The reply field, or a new comment's footer. */
  footer?: ReactNode;
};

/** A thread or a new comment, floating by its pin. Comments go in its children. */
export function CommentPopup({ title, actions, footer, children, className, ...props }: CommentPopupProps) {
  return (
    <div role="dialog" className={cn("flex w-popover flex-col rounded-md bg-primary text-primary material-popover", className)} {...props}>
      <div className={cn("flex h-9 shrink-0 items-center gap-0.5 pr-1.5 pl-3", children ? "border-b border-divider-secondary" : "")}>
        <p className="min-w-0 flex-1 truncate text-label-12-medium text-tertiary">{title}</p>
        {actions}
      </div>
      {children ? <div className="flex max-h-80 flex-col gap-3 overflow-y-auto p-3">{children}</div> : null}
      {footer ? <div className={cn("px-3 pb-3", children ? "" : "pt-0")}>{footer}</div> : null}
    </div>
  );
}

// ---- Comment --------------------------------------------------------------------------

export type CommentProps = {
  /** Who wrote it. */
  name: string;
  /** Their photo, if they have one. */
  src?: string;
  /** When, short: "2h", "Yesterday", "Nov 8". */
  time: ReactNode;
  /** Quiet words after the time, like "via Claude". */
  meta?: ReactNode;
  /** The thread's first comment: its avatar is dark, like the open pin. */
  lead?: boolean;
  children: ReactNode;
  className?: string;
};

export function Comment({ name, src, time, meta, lead, children, className }: CommentProps) {
  return (
    <article className={cn("flex gap-2.5", className)}>
      <Avatar name={name} src={src} size="sm" inverse={lead} className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex min-w-0 items-baseline gap-1.5">
          <span className="truncate text-label-14-medium text-primary">{name}</span>
          <span className="shrink-0 text-label-12 text-tertiary">{time}</span>
          {meta ? <span className="min-w-0 truncate text-label-12 text-tertiary">{meta}</span> : null}
        </p>
        <div className="text-body-14 break-words whitespace-pre-wrap text-primary">{children}</div>
      </div>
    </article>
  );
}

// ---- Row ------------------------------------------------------------------------------

export type CommentRowProps = Omit<ComponentProps<"button">, "children"> & {
  /** Who started the thread. */
  name: string;
  src?: string;
  /** When it started, short. */
  time: ReactNode;
  /** The thread's first comment. Cut to three lines. */
  body: ReactNode;
  /** Where it is and how many replies, like "Ready to submit · 1 reply". */
  meta?: ReactNode;
  /** The row whose thread is open. */
  selected?: boolean;
};

/** A thread in a list. A button: it opens the thread. */
export function CommentRow({ name, src, time, body, meta, selected, className, type = "button", ...props }: CommentRowProps) {
  return (
    <button
      type={type}
      aria-current={selected || undefined}
      className={cn(
        "flex w-full gap-2.5 rounded-sm px-1.5 py-2.5 text-left transition outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current=true]:bg-selected",
        className,
      )}
      {...props}
    >
      <Avatar name={name} src={src} size="sm" inverse={selected} className="mt-0.5" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-label-14-medium text-primary">{name}</span>
          <span className="shrink-0 text-label-12 text-tertiary">{time}</span>
        </span>
        <span className="line-clamp-3 text-body-14 break-words text-secondary">{body}</span>
        {meta ? <span className="truncate pt-0.5 text-label-12 text-tertiary">{meta}</span> : null}
      </span>
    </button>
  );
}
