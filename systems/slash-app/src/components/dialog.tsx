"use client";

// Dialog: a short task in the middle of the page, like confirming a delete or naming a card. A
// white card in a soft frame over a blurred blanket, with a header and its close button, a body that scrolls, and a
// footer of actions. The page behind is inert until it closes. For a record's details
// beside a list, use Drawer.
//
//   <Dialog.Root>
//     <Dialog.Trigger><Button>Rename</Button></Dialog.Trigger>
//     <Dialog.Popup>
//       <Dialog.Header>
//         <Dialog.Title>Rename card</Dialog.Title>
//       </Dialog.Header>
//       <Dialog.Body>…</Dialog.Body>
//       <Dialog.Footer>
//         <Dialog.Close><Button variant="ghost-neutral">Cancel</Button></Dialog.Close>
//         <Button variant="solid-cta">Save</Button>
//       </Dialog.Footer>
//     </Dialog.Popup>
//   </Dialog.Root>
//
// Top-level tabs go in the header, under the title: Dialog.Tabs holds the value for the whole
// dialog, the header's `tabs` takes the Tabs.List, and the body shows the current Tabs.Panel. The
// header's rule is the tabs' rail, so the underline sits on it; the tabs stay put while the body
// scrolls, they scroll sideways when they don't fit, and the footer serves every tab.
//
//   <Dialog.Popup height="md">
//     <Dialog.Tabs defaultValue="global">
//       <Dialog.Header tabs={<Tabs.List><Tabs.Tab value="global">Global</Tabs.Tab>…</Tabs.List>}>
//         <Dialog.Title>Edit limit rule</Dialog.Title>
//       </Dialog.Header>
//       <Dialog.Body><Tabs.Panel value="global">…</Tabs.Panel>…</Dialog.Body>
//       <Dialog.Footer>…</Dialog.Footer>
//     </Dialog.Tabs>
//   </Dialog.Popup>
//
// An alert dialog confirms something that can't be undone: no close button, and a click outside
// doesn't close it, so the answer comes from its buttons or Escape. `<Dialog.Root alert>`, with
// `<Dialog.Popup color="danger">` when the action destroys something.

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as Base } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import { Children, createContext, isValidElement, useContext, useRef, type ComponentProps, type ReactElement, type ReactNode, type SyntheticEvent, type WheelEvent } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { IconButton } from "./icon-button";
import { ScrollArea } from "./scroll-area";
import { PageTabsContext, Tabs as SlashTabs, type TabsRootProps } from "./tabs";

export const dialogStyles = tv({
  slots: {
    backdrop: [
      "fixed inset-0 z-50 bg-blanket backdrop-blur-xs",
      "transition-opacity duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0",
    ],
    viewport: "fixed inset-0 z-50 flex items-center justify-center p-4",
    // A frame around the card: 4px of a soft gradient, 12px corners, the large shadow.
    popup: [
      "group/dialog flex max-h-full max-w-full flex-col rounded-xl p-1 shadow-lg outline-none",
      "transition-[opacity,scale] duration-200 ease-in-out data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-opacity",
    ],
    card: "flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-md border border-neutral-normal-default bg-surface-neutral shadow-md",
    // 56px with a title alone; a description under it makes it taller.
    header: "flex min-h-14 shrink-0 items-start gap-5 border-b border-neutral-subtle-default px-5 py-4 group-data-[dividers=false]/dialog:border-b-0 group-data-[dividers=false]/dialog:pb-0",
    // With tabs the header is two rows: the title's, then the tabs on the header's rule, which they
    // need with or without dividers. The tabs' own 8px padding puts the first label in line with the title.
    tabbedHeader: "flex-col items-stretch gap-0 px-0 pb-0 group-data-[dividers=false]/dialog:border-b group-data-[dividers=false]/dialog:pb-0",
    headerRow: "flex items-start gap-5 px-5",
    tabsRow: "-mb-px shrink-0",
    tabsContent: "px-3",
    heading: "flex min-w-0 flex-1 flex-col gap-0.5",
    // On the title's line: a 24px avatar beside its 24px line, 8px before it.
    avatar: "-me-3 flex shrink-0",
    // A medium ghost button on the title's line, pulled in so it doesn't make the header taller.
    close: "-my-1 -me-1 shrink-0",
    title: "typography-title-medium text-neutral-prominent-default",
    description: "typography-body-regular text-neutral-normal-default",
    // Without dividers the parts sit 16px apart: the header and footer drop their inner padding.
    // Its side padding is --inset-x, which what bleeds to the edges reads.
    body: "min-h-0 flex-1 overflow-y-auto px-(--inset-x) [--bleed-x:var(--inset-x)] py-5 [--inset-x:1.25rem] group-data-[dividers=false]/dialog:py-4",
    // The main action last; with more than one button, the first, like Cancel, sits at the start.
    // Straight after the header, with no body between, the header's rule is enough.
    footer:
      "flex shrink-0 items-center justify-end gap-3 border-t border-neutral-normal-default px-5 py-4 group-data-[dividers=false]/dialog:border-t-0 group-data-[dividers=false]/dialog:pt-0 group-data-[dividers=false]/dialog:[[data-dialog-header]+&]:pt-4 [&>:first-child:not(:only-child)]:me-auto [[data-dialog-header]+&]:border-t-0",
    // With a Dialog.Left or Dialog.Right: the header sits in the frame over both columns, the card
    // holds the body and footer, and the side column, 280, 380 or 480px, is on the frame beside it.
    // Under 640px the column stacks over the card, as tall as its content up to 192px or 30% of the
    // screen, whichever is less, so a short phone keeps room for the card's footer; it scrolls past that.
    columns: "flex min-h-0 flex-1 max-sm:flex-col max-sm:gap-1",
    // Beside a column the card keeps its width; in a narrow window the column gives way first, and
    // the card only below 320px.
    framedCard: "min-w-80 max-sm:min-w-0",
    // In the frame the card's edge parts it from the body, so it keeps its padding without dividers too.
    framedHeader: "border-b-0 px-4 group-data-[dividers=false]/dialog:pb-4",
    // Tabs in the frame sit straight on the card's edge.
    framedTabbedHeader: "px-0 pb-0 group-data-[dividers=false]/dialog:border-b-0 group-data-[dividers=false]/dialog:pb-0",
    framedHeaderRow: "px-4",
    framedTabsContent: "px-2",
    // Right: 16px from the card, 8px from the frame's edge. Left: 8px from the frame's edge and 12px
    // from the card, so an inset List item's fill, 8px past its text, sits 4px from both, the frame's
    // own width, and its text lines up with the header's.
    side: "flex w-(--dialog-side) min-w-60 shrink flex-col overflow-y-auto pb-3 max-sm:max-h-[min(12rem,30dvh)] max-sm:w-full max-sm:min-w-0 max-sm:shrink-0",
    left: "ps-2 pe-3",
    right: "ps-4 pe-2",
  },
  variants: {
    size: {
      sm: { popup: "w-88" },
      md: { popup: "w-128" },
      lg: { popup: "w-200" },
    },
    // Two columns: the card's width for the size, plus the side column's, plus the frame's 8px.
    previewed: { true: { popup: "w-[calc(var(--dialog-card)+var(--dialog-side)+0.5rem)]" } },
    // The side column's width: sm for a plain nav list, md for a list with values or most previews,
    // lg for a wide preview, like a document.
    side: {
      sm: { popup: "[--dialog-side:17.5rem]" },
      md: { popup: "[--dialog-side:23.75rem]" },
      lg: { popup: "[--dialog-side:30rem]" },
    },
    // Auto fits the content. A fixed height keeps the dialog still while its content changes, like
    // tabs over a form: the body scrolls and the footer stays put. Never taller than the window.
    height: {
      auto: {},
      sm: { popup: "h-120" },
      md: { popup: "h-160" },
      lg: { popup: "h-200" },
    },
    color: {
      default: { popup: "bg-[linear-gradient(to_bottom,var(--background-color-neutral-subtle-default),var(--background-color-neutral-muted-default))]" },
      danger: { popup: "bg-[linear-gradient(to_bottom,var(--background-color-danger-subtle-default),var(--background-color-danger-prominent-default))]" },
    },
  },
  compoundVariants: [
    // The card beside a column: 412, 572 or 636px, so with an md column the dialog is 800, 960 or 1024px.
    { previewed: true, size: "sm", class: { popup: "[--dialog-card:25.75rem]" } },
    { previewed: true, size: "md", class: { popup: "[--dialog-card:35.75rem]" } },
    { previewed: true, size: "lg", class: { popup: "[--dialog-card:39.75rem]" } },
  ],
  defaultVariants: { size: "md", color: "default", height: "auto" },
});

const AlertContext = createContext(false);
// Whether the header sits in the frame, over a card and a preview.
const FramedContext = createContext(false);

export type DialogRootProps = ComponentProps<typeof Base.Root> & {
  /** Confirms something that can't be undone: role="alertdialog", no close button, and a click outside doesn't close it. */
  alert?: boolean;
};

function Root({ alert = false, children, ...props }: DialogRootProps) {
  return (
    <AlertContext.Provider value={alert}>
      {alert ? <AlertDialog.Root {...(props as ComponentProps<typeof AlertDialog.Root>)}>{children}</AlertDialog.Root> : <Base.Root {...props}>{children}</Base.Root>}
    </AlertContext.Provider>
  );
}

/** Opens the dialog. Pass the control as its child: `<Dialog.Trigger><Button>Rename</Button></Dialog.Trigger>`. */
function Trigger({ children }: { children: ReactElement }) {
  return <Base.Trigger render={children} />;
}

export type DialogPopupProps = {
  /** Its width: 512px; 352px for a confirmation; 800px for a wide form or a preview. Never wider than the window. */
  size?: NonNullable<VariantProps<typeof dialogStyles>["size"]>;
  /** Auto, the default, fits the content; with Dialog.Left or Dialog.Right the default is lg. sm 480px, md 640px or lg 800px keeps it still while its content changes, like tabs over a form. */
  height?: NonNullable<VariantProps<typeof dialogStyles>["height"]>;
  /** The rules under the header and over the footer. Leave them off for a short dialog whose parts read apart without them. */
  dividers?: boolean;
  /** Danger tints its frame red, for something that can't be undone; its main button is solid-danger. */
  color?: NonNullable<VariantProps<typeof dialogStyles>["color"]>;
  /** Dialog.Header, then Dialog.Body if there's more to say, then Dialog.Footer; and a Dialog.Left or Dialog.Right for two columns. */
  children: ReactNode;
  /** Focuses the dialog itself by default, so the close button's tooltip doesn't open with it; pass a field's ref to focus it instead. */
  initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"];
  className?: string;
};

/** The portal, the blanket and the card, in the middle of the window. */
function Popup({ size, height, color, dividers = true, children, initialFocus, className }: DialogPopupProps) {
  const s = dialogStyles({ size, color });
  const popup = useRef<HTMLDivElement>(null);
  // A Dialog.Left or Dialog.Right among the parts makes two columns: the header comes out of the card.
  // Dialog.Tabs wraps the parts; look inside it, and put it back around them.
  const only = Children.toArray(children);
  const tabs = only.length === 1 && isValidElement<DialogTabsProps>(only[0]) && only[0].type === DialogTabs ? only[0] : undefined;
  const parts = tabs ? Children.toArray(tabs.props.children) : only;
  const wrap = (node: ReactNode) => (tabs ? <DialogTabs {...tabs.props}>{node}</DialogTabs> : node);
  // One side column per dialog: with both, the left one wins.
  const left = parts.find((part) => isValidElement(part) && part.type === Left);
  const right = left ? undefined : parts.find((part) => isValidElement(part) && part.type === Right);
  const preview = left ?? right;
  const side = isValidElement<DialogSideProps>(preview) ? (preview.props.size ?? "md") : undefined;
  // A two-column dialog is lg tall unless it says otherwise; auto would leave one column with a gap.
  const heightOrDefault = height ?? (preview ? "lg" : undefined);
  const header = preview ? parts.find((part) => isValidElement(part) && part.type === Header) : undefined;
  const rest = preview ? parts.filter((part) => !(isValidElement(part) && (part.type === Left || part.type === Right)) && part !== header) : parts;
  return (
    <Base.Portal>
      {/* data-overlay: a page showing this in a frame can cover the window while it's open. */}
      <Base.Backdrop data-overlay="" className={s.backdrop()} />
      <Base.Viewport className={s.viewport()}>
        <Base.Popup ref={popup} initialFocus={initialFocus ?? popup} data-dividers={dividers} className={dialogStyles({ size, height: heightOrDefault, color, previewed: Boolean(preview), side }).popup({ className })}>
          {preview ? (
            <FramedContext.Provider value={true}>
              {wrap(
                <>
                  {header}
                  <div className={s.columns()}>
                    {left}
                    <div className={s.card({ className: s.framedCard() })}>{rest}</div>
                    {right}
                  </div>
                </>,
              )}
            </FramedContext.Provider>
          ) : (
            <div className={s.card()}>{children}</div>
          )}
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  );
}

export type DialogHeaderProps = {
  /** A small Avatar before the title: what the dialog makes or is about. */
  avatar?: ReactNode;
  /** The dialog's top-level tabs, a Tabs.List, in a row under the title on the header's rule. Wrap the popup's parts in Dialog.Tabs. They scroll sideways when they don't fit. */
  tabs?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** The title, a description under it, and the close button at the end; an alert has no close button. With tabs, a row of them under it. */
function Header({ avatar, tabs, className, children }: DialogHeaderProps) {
  const alert = useContext(AlertContext);
  const framed = useContext(FramedContext);
  const s = dialogStyles();
  const title = (
    <>
      {avatar ? <div className={s.avatar()}>{avatar}</div> : null}
      <div className={s.heading()}>{children}</div>
      {alert ? null : <Base.Close render={<IconButton icon={X} label="Close" size="md" tooltipSide="left" className={s.close()} />} />}
    </>
  );
  if (!tabs) {
    return (
      <div data-dialog-header="" className={s.header({ className: [framed && s.framedHeader(), className] })}>
        {title}
      </div>
    );
  }
  return (
    <div data-dialog-header="" data-tabs="" className={s.header({ className: [s.tabbedHeader(), framed && [s.framedHeader(), s.framedTabbedHeader()], className] })}>
      <div className={s.headerRow({ className: framed && s.framedHeaderRow() })}>{title}</div>
      {/* No scrollbar, which would cover the rule: the faded edges say there's more, a mouse wheel scrolls
          the row sideways, and the tab picked or focused scrolls into view. */}
      <ScrollArea
        orientation="horizontal"
        fade
        scrollbar={false}
        onWheel={scrollSideways}
        onFocus={revealTab}
        onClick={revealTab}
        className={s.tabsRow()}
        contentClassName={s.tabsContent({ className: framed && s.framedTabsContent() })}
      >
        {tabs}
      </ScrollArea>
    </div>
  );
}

// A wheel that only scrolls up and down moves the tabs' row sideways, when it's wider than the dialog.
function scrollSideways(event: WheelEvent<HTMLDivElement>) {
  const viewport = event.currentTarget.firstElementChild;
  if (!viewport || event.deltaX !== 0 || viewport.scrollWidth <= viewport.clientWidth) return;
  viewport.scrollLeft += event.deltaY;
}

function revealTab(event: SyntheticEvent<HTMLDivElement>) {
  (event.target as Element).closest?.('[role="tab"]')?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
}

export type DialogTabsProps = Omit<TabsRootProps, "orientation" | "divider" | "className">;

/** The dialog's top-level tabs: a Tabs.Root around the popup's parts that lays them out as if it weren't there. Its Tabs.List goes in Dialog.Header's `tabs`, its Tabs.Panels in Dialog.Body. */
function DialogTabs({ children, ...props }: DialogTabsProps) {
  return (
    // Underline tabs on the header's rule, like a page's; tabs inside the body are their own.
    <PageTabsContext.Provider value>
      <SlashTabs.Root className="contents" {...props}>
        <PageTabsContext.Provider value={false}>{children}</PageTabsContext.Provider>
      </SlashTabs.Root>
    </PageTabsContext.Provider>
  );
}

/** The dialog's name, for people and screen readers. A question for an alert: "Delete this card?" */
function Title({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Title className={dialogStyles().title({ className })}>{children}</Base.Title>;
}

/** A line or two under the title: what happens, and whether it can be undone. */
function Description({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Description className={dialogStyles().description({ className })}>{children}</Base.Description>;
}

/** The task: a few fields, or a summary. Scrolls when the dialog is taller than the window. */
function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={dialogStyles().body({ className })}>{children}</div>;
}

/** The dialog's actions, at the end, the main one last. */
function Footer({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={dialogStyles().footer({ className })}>{children}</div>;
}

export type DialogSideProps = {
  /** The column's width: sm, 280px, for a plain nav list; md, 380px, the default, for a list with values or most previews; lg, 480px, for a wide preview, like a document. The card keeps its width; the dialog grows or shrinks with the column. */
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
};

/** A column on the frame left of the card, 380px by default, scrolling on its own: a list or nav that picks what the card shows. */
function Left({ className, children }: DialogSideProps) {
  const s = dialogStyles();
  return <div className={s.side({ className: [s.left(), className] })}>{children}</div>;
}

/** A column on the frame right of the card, 380px by default, scrolling on its own: a preview of what the form makes, like a card or a document. */
function Right({ className, children }: DialogSideProps) {
  const s = dialogStyles();
  return <div className={s.side({ className: [s.right(), className] })}>{children}</div>;
}

/** Closes the dialog. Pass the control as its child: `<Dialog.Close><Button>Cancel</Button></Dialog.Close>`. */
function Close({ children }: { children: ReactElement }) {
  return <Base.Close render={children} />;
}

/** The centered modal, as compound parts. */
export const Dialog = { Root, Trigger, Popup, Tabs: DialogTabs, Header, Title, Description, Body, Footer, Left, Right, Close };
