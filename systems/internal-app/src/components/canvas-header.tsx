"use client";

// Canvas header: what a canvas is, at the top of its left sidebar. The way back and the version
// picker share the first row; the title gets the full width under them and wraps, so a long ticket
// name never cuts off. Then what it's for, its links, a notice like archived, and the design system
// version it renders on.
//
//   CanvasHeader      the parts, in a fixed order; each but the title can be left out
//   CanvasHeaderBack  the way back to the list, with a caret; renders as a Next Link through render
//
//   <CanvasHeader
//     back={<CanvasHeaderBack render={<Link href="/app-design" />}>App design</CanvasHeaderBack>}
//     version={<VersionPicker />}
//     title="Stripe Atlas co-branded auth via fe-state and partner handoff UI"
//     description="Partners land on a co-branded sign-in, then hand off to onboarding."
//     links={<LinkChips links={links} onAdd={add} />}
//     meta="slash-app@0.1.0"
//   />

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CaretLeft } from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";
import { tv } from "../lib/tv";

export const canvasHeaderStyles = tv({
  slots: {
    base: "flex min-w-0 flex-col gap-2.5",
    top: "flex h-control-xs items-center justify-between gap-2",
    back: [
      "-ml-1 inline-flex h-control-xs min-w-0 items-center gap-1 rounded-sm px-1 text-label-13 text-tertiary transition outline-none",
      "hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus [&>svg]:size-icon-sm [&>svg]:shrink-0",
    ],
    backLabel: "truncate",
    version: "ml-auto flex shrink-0 items-center",
    title: "text-label-16-medium break-words text-primary",
    description: "line-clamp-3 text-body-13 text-secondary",
    notice: "text-body-13 text-tertiary",
    meta: "truncate text-mono-label-12 text-tertiary",
  },
});
const s = canvasHeaderStyles();

export type CanvasHeaderProps = Omit<ComponentProps<"header">, "title"> & {
  /** The way back to the list. A CanvasHeaderBack. */
  back?: ReactNode;
  /** Which version the board shows, as a picker. At the end of the first row. */
  version?: ReactNode;
  /** The canvas's name, usually its ticket's. Wraps; never truncates. An h1. */
  title: ReactNode;
  /** What it's for. Three lines at most. */
  description?: ReactNode;
  /** Where the work comes from, like its Linear issue. LinkChips. */
  links?: ReactNode;
  /** A sentence about its state, like that it's archived. */
  notice?: ReactNode;
  /** The design system version it renders on, like slash-app@0.1.0. Last, quiet, in mono. */
  meta?: ReactNode;
};

export function CanvasHeader({ back, version, title, description, links, notice, meta, className, ...props }: CanvasHeaderProps) {
  return (
    <header className={s.base({ className })} {...props}>
      {back || version ? (
        <div className={s.top()}>
          {back}
          {version ? <div className={s.version()}>{version}</div> : null}
        </div>
      ) : null}
      <h1 className={s.title()}>{title}</h1>
      {description ? <p className={s.description()}>{description}</p> : null}
      {links ? <div>{links}</div> : null}
      {notice ? <p className={s.notice()}>{notice}</p> : null}
      {meta ? <span className={s.meta()}>{meta}</span> : null}
    </header>
  );
}

export type CanvasHeaderBackProps = useRender.ComponentProps<"a">;

/** The way back: a caret and where it goes, like App design. Pass `render={<Link href="…" />}` for a Next Link. */
export function CanvasHeaderBack({ render, className, children, ...props }: CanvasHeaderBackProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: s.back({ className }),
        children: (
          <>
            <CaretLeft weight="bold" />
            <span className={s.backLabel()}>{children}</span>
          </>
        ),
      },
      props,
    ),
  });
}
