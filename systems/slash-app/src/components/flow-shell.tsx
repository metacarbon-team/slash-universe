"use client";

// FlowShell: the full-window frame of a task you finish in steps or in one long form, like send
// money, a new invoice or a new bill. A sheet over the subtle surface: a header with the title or
// a switcher between flows and a close button; the steps at the left, the form in the middle, a
// gray side panel at the right for a summary or a preview; and a footer with the actions.
//
//   <FlowShell.Root>
//     <FlowShell.Header onClose={close}>
//       <FlowShell.Switcher aria-label="Move money" value="send" onValueChange={setFlow}>
//         <FlowShell.SwitcherItem value="send" icon={PaperPlaneTilt}>Send money</FlowShell.SwitcherItem>
//         <FlowShell.SwitcherItem value="add" icon={PlusCircle}>Add funds</FlowShell.SwitcherItem>
//       </FlowShell.Switcher>
//     </FlowShell.Header>
//     <FlowShell.Body>
//       <FlowShell.Steps>
//         <Tabs.Root orientation="vertical" value={step} onValueChange={setStep}>
//           <Tabs.List><Tabs.Tab value="recipient" icon={IdentificationCard}>Recipient</Tabs.Tab>…</Tabs.List>
//         </Tabs.Root>
//       </FlowShell.Steps>
//       <FlowShell.Main>
//         <FlowShell.Heading>Choose recipient</FlowShell.Heading>
//         …
//       </FlowShell.Main>
//       <FlowShell.Aside><Card.Root variant="raised" padding="sm">…</Card.Root></FlowShell.Aside>
//     </FlowShell.Body>
//     <FlowShell.Footer>
//       <Button variant="ghost-neutral">Cancel payment</Button>
//       <Button variant="solid-cta">Select recipient</Button>
//     </FlowShell.Footer>
//   </FlowShell.Root>
//
// A new invoice puts a title in place of the switcher (FlowShell.Title, with actions beside the
// close button); a new bill has Breadcrumbs for a title, no steps, and a footer with a note at the left.

import { X, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export const flowShellStyles = tv({
  slots: {
    // The subtle surface, and the sheet 8px in from the top and sides, as tall as the window.
    root: "flex h-dvh min-h-0 flex-col bg-surface-subtle px-2 pt-2",
    // A container, so the steps and the side panel show by the sheet's width, not the window's.
    sheet: "@container/flow flex min-h-0 flex-1 flex-col overflow-clip rounded-t-xl border border-b-0 border-neutral-normal-default bg-surface-neutral shadow-sm",
    // Three columns, so the switcher stays centred whatever the sides hold.
    header: "grid h-16 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-neutral-normal-default px-4",
    start: "flex min-w-0 items-center gap-2",
    center: "flex items-center justify-center",
    end: "flex min-w-0 items-center justify-end gap-2",
    title: "flex min-w-0 items-center gap-2 truncate typography-body-medium text-neutral-prominent-default",
    titleIcon: [
      "flex size-6 shrink-0 items-center justify-center rounded-xs border border-neutral-normal-default bg-neutral-subtle-default text-neutral-normal-default shadow-sm",
      "[&_svg]:size-icons-md",
    ],
    switcher: "flex items-center gap-2",
    // The form and the side panel share the width by --flow-main and --flow-aside; see ratio.
    body: "flex min-h-0 flex-1 flex-row [--flow-main:2] [--flow-aside:3]",
    // The steps: 16px from the left, 20px from the top. Hidden in a sheet under 768px.
    steps: "hidden w-52 shrink-0 py-5 ps-4 @3xl/flow:block",
    // The form: its own scroll, a centred column up to 560px.
    main: "flex min-w-0 flex-(--flow-main) justify-center overflow-y-auto py-5",
    mainInner: "flex w-full max-w-140 flex-col gap-4 px-4",
    heading: "typography-h2-medium text-neutral-prominent-default",
    // The side panel: gray, a rule at its left; its own scroll; 16px in. Hidden in a sheet under 1024px.
    aside: "hidden min-h-0 flex-(--flow-aside) justify-center overflow-y-auto border-l border-neutral-normal-default bg-surface-subtle @5xl/flow:flex",
    asideInner: "flex w-full max-w-2xl flex-col gap-4 p-4",
    footer: "flex shrink-0 items-center gap-4 border-t border-neutral-normal-default p-3",
    note: "typography-caption-regular text-neutral-normal-default",
  },
  variants: {
    // Centred, like send money's and an invoice's; or between, a note at the left and the actions at the right, like a bill's.
    align: {
      center: { footer: "justify-center" },
      between: { footer: "justify-between" },
    },
    // A long form with no steps, like a bill's, fills the space beside the side panel.
    width: {
      narrow: {},
      wide: { mainInner: "max-w-none px-6" },
    },
    // How the form and the side panel share the width beside the steps: the form's part first.
    ratio: {
      "40-60": {},
      "50-50": { body: "[--flow-main:1] [--flow-aside:1]" },
      "60-40": { body: "[--flow-main:3] [--flow-aside:2]" },
    },
  },
  defaultVariants: { align: "center", width: "narrow", ratio: "40-60" },
});

/** The frame: the subtle surface and the white sheet on it, as tall as the window. */
function Root({ className, children, ...props }: ComponentPropsWithoutRef<"div">) {
  const s = flowShellStyles();
  return (
    <div className={s.root({ className })} {...props}>
      <div className={s.sheet()}>{children}</div>
    </div>
  );
}

export type FlowShellHeaderProps = {
  /** At the left: a FlowShell.Title, or Breadcrumbs. */
  start?: ReactNode;
  /** At the right, before the close button: small buttons, like Branding settings. */
  end?: ReactNode;
  /** Shows the close button at the right; leaving the flow is the page's to do. */
  onClose?: () => void;
  /** The close button's name. "Close" by default. */
  closeLabel?: string;
  /** In the middle: a FlowShell.Switcher, between flows of one kind. */
  children?: ReactNode;
  className?: string;
};

/** The top bar: a title at the left, a switcher in the middle, actions and the close button at the right. */
function Header({ start, end, onClose, closeLabel = "Close", className, children }: FlowShellHeaderProps) {
  const s = flowShellStyles();
  return (
    <header className={s.header({ className })}>
      <div className={s.start()}>{start}</div>
      <div className={s.center()}>{children}</div>
      <div className={s.end()}>
        {end}
        {onClose ? <IconButton icon={X} label={closeLabel} onClick={onClose} tooltipSide="bottom" /> : null}
      </div>
    </header>
  );
}

export type FlowShellTitleProps = {
  /** A Phosphor icon in a small box before the title, for the kind of thing it makes. */
  icon?: PhosphorIcon;
  className?: string;
  children: ReactNode;
};

/** The flow's name, like New invoice, in the header's start. */
function Title({ icon: Icon, className, children }: FlowShellTitleProps) {
  const s = flowShellStyles();
  return (
    <h1 className={s.title({ className })}>
      {Icon ? (
        <span className={s.titleIcon()}>
          <Icon aria-hidden />
        </span>
      ) : null}
      {children}
    </h1>
  );
}

export type FlowShellSwitcherProps = {
  /** Names the group, like "Move money". */
  "aria-label": string;
  /** The current flow. */
  value: string;
  onValueChange?: (value: string) => void;
  className?: string;
  /** FlowShell.SwitcherItem elements. */
  children: ReactNode;
};

type SwitcherItemElement = { props: FlowShellSwitcherItemProps };

/** Buttons between flows of one kind, like Send money, Add funds and Internal transfer. The current one is gold. */
function Switcher({ "aria-label": ariaLabel, value, onValueChange, className, children }: FlowShellSwitcherProps) {
  const s = flowShellStyles();
  const items = Children.toArray(children).filter(isValidElement) as SwitcherItemElement[];
  return (
    <nav aria-label={ariaLabel} className={s.switcher({ className })}>
      {items.map(({ props }) => {
        const Icon = props.icon;
        const current = props.value === value;
        return (
          <Button
            key={props.value}
            variant="solid-neutral"
            size="md"
            isSelected={current}
            aria-current={current ? "page" : undefined}
            disabled={props.disabled}
            onClick={() => onValueChange?.(props.value)}
          >
            {Icon ? <Button.Icon icon={Icon} /> : null}
            {props.children}
          </Button>
        );
      })}
    </nav>
  );
}

export type FlowShellSwitcherItemProps = {
  value: string;
  /** A Phosphor icon before the label. */
  icon?: PhosphorIcon;
  disabled?: boolean;
  children: ReactNode;
};

/** One flow in the switcher. FlowShell.Switcher renders it as a button. */
function SwitcherItem(_props: FlowShellSwitcherItemProps): null {
  return null;
}

export type FlowShellBodyProps = ComponentPropsWithoutRef<"div"> & Pick<VariantProps<typeof flowShellStyles>, "ratio">;

/** Everything between the header and the footer: steps, the form and the side panel, side by side. */
function Body({ ratio, className, ...props }: FlowShellBodyProps) {
  return <div className={flowShellStyles({ ratio }).body({ className })} {...props} />;
}

/** The steps' column at the left, for vertical Tabs. Hidden in a narrow window. */
function Steps({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={flowShellStyles().steps({ className })} {...props} />;
}

export type FlowShellMainProps = ComponentPropsWithoutRef<"main"> & Pick<VariantProps<typeof flowShellStyles>, "width">;

/** The form: a centred column up to 560px that scrolls on its own; wide fills the space, for a form with no steps. */
function Main({ width, className, children, ...props }: FlowShellMainProps) {
  const s = flowShellStyles({ width });
  return (
    <main className={s.main()} {...props}>
      <div className={s.mainInner({ className })}>{children}</div>
    </main>
  );
}

/** The step's title, at the top of the form: Choose recipient. */
function Heading({ className, ...props }: ComponentPropsWithoutRef<"h2">) {
  return <h2 className={flowShellStyles().heading({ className })} {...props} />;
}

/** The gray side panel at the right, for a summary or a preview. Shown in a wide window only. */
function Aside({ className, children, ...props }: ComponentPropsWithoutRef<"aside">) {
  const s = flowShellStyles();
  return (
    <aside className={s.aside()} {...props}>
      <div className={s.asideInner({ className })}>{children}</div>
    </aside>
  );
}

export type FlowShellFooterProps = ComponentPropsWithoutRef<"footer"> & Pick<VariantProps<typeof flowShellStyles>, "align">;

/** The actions, under a rule: centred, the main one last; or between, with a FlowShell.Note at the left. */
function Footer({ align, className, ...props }: FlowShellFooterProps) {
  return <footer className={flowShellStyles({ align }).footer({ className })} {...props} />;
}

/** A line at the footer's left, like Bills are saved as a draft. */
function Note({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={flowShellStyles().note({ className })} {...props} />;
}

/** The flow's frame, as compound parts. */
export const FlowShell = { Root, Header, Title, Switcher, SwitcherItem, Body, Steps, Main, Heading, Aside, Footer, Note };
