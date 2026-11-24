"use client";

// Breadcrumbs: where a page sits, as links back up. The last crumb is the page
// you're on. A crumb can carry a switcher for its siblings, and past four
// crumbs the ones in the middle fold into a menu.
//
//   <Breadcrumbs>
//     <Breadcrumb
//       render={<Link href="/design-systems/internal-app" />}
//       switcher={{ label: "Design systems", items: systems, value: "internal-app", onValueChange: go }}
//     >
//       Internal app
//     </Breadcrumb>
//     <Breadcrumb>Components</Breadcrumb>
//     <Breadcrumb>Button</Breadcrumb>
//   </Breadcrumbs>

import { mergeProps } from "@base-ui/react/merge-props";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { useRender } from "@base-ui/react/use-render";
import { CaretUpDown, DotsThree } from "@phosphor-icons/react";
import { Children, createContext, Fragment, isValidElement, useContext, useRef, type ReactElement, type ReactNode, type RefObject } from "react";
import { floating, listItem, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Menu, MenuGroupLabel, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "./menu";

const styles = tv({
  slots: {
    // Crumbs are padded, so the trail sits 4px left to line its text up with what's beside it.
    nav: "-ml-1 flex min-w-0",
    list: "flex min-w-0 items-center text-tertiary",
    item: "flex min-w-0 items-center",
    separator: "shrink-0 select-none",
    // Keyboard focus: the system's ring from styles.css, 2px out, around the padded crumb.
    crumb: "min-w-0 truncate rounded-sm px-1 py-0.5 transition [&[href]]:hover:bg-muted [&[href]]:hover:text-primary",
    // A crumb and its switcher, with no gap between them.
    group: "flex min-w-0 items-center",
    button:
      "flex h-6 shrink-0 items-center justify-center rounded-sm text-tertiary transition hover:bg-muted hover:text-primary data-popup-open:bg-muted data-popup-open:text-primary",
    fold: "[&_svg]:size-icon-md",
    caret: "w-5 [&_svg]:size-icon-sm",
  },
  variants: {
    // Every crumb is medium; only the color sets the current one apart.
    // The gaps are the 6px (8px) between text and slash, less the crumb's 4px padding.
    size: {
      md: { list: "gap-0.5 text-label-14-medium", item: "gap-0.5", fold: "w-6" },
      lg: { list: "gap-1 text-label-16-medium", item: "gap-1", fold: "w-7" },
    },
    // Earlier crumbs stop at 192px even when there's room, and give up their room long before the
    // current one does, down to a letter or two and the "…". Then the current one truncates.
    current: {
      false: { item: "shrink-100", crumb: "max-w-48" },
      true: { crumb: "text-primary" },
    },
    first: { true: {}, false: {} },
  },
  compoundVariants: [
    // The floor of an earlier crumb, its separator included.
    { size: "md", current: false, first: true, class: { item: "min-w-6" } },
    { size: "md", current: false, first: false, class: { item: "min-w-9" } },
    { size: "lg", current: false, first: true, class: { item: "min-w-7" } },
    { size: "lg", current: false, first: false, class: { item: "min-w-10" } },
  ],
  defaultVariants: { size: "md", current: false, first: false },
});

type Size = "md" | "lg";

const CrumbContext = createContext<{ size: Size; current: boolean }>({ size: "md", current: false });

export type BreadcrumbsProps = {
  /** The crumbs, from the top down. The last one is the page you're on. */
  children: ReactNode;
  /** md: label-14-medium, the default. lg: label-16-medium, beside a page's title. */
  size?: Size;
  /** The most slots to show, the fold included. Past it, the first crumb and the last few stay; the ones between fold into a menu. */
  maxItems?: number;
  /** The navigation landmark's name. */
  label?: string;
  className?: string;
};

/** The crumbs as elements, with fragments opened up, so a trail can be built in pieces. */
function crumbsOf(children: ReactNode): ReactElement<BreadcrumbProps>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<BreadcrumbProps>(child)) return [];
    return child.type === Fragment ? crumbsOf(child.props.children) : [child];
  });
}

export function Breadcrumbs({ children, size = "md", maxItems = 4, label = "Breadcrumb", className }: BreadcrumbsProps) {
  const crumbs = crumbsOf(children);
  const s = styles({ size });
  // The first crumb, the fold, then as many from the end as fit: at least one.
  const max = Math.max(maxItems, 3);
  const folds = crumbs.length > max;
  const tail = max - 2;
  const folded = folds ? crumbs.slice(1, crumbs.length - tail) : [];
  const shown = folds ? [crumbs[0], ...crumbs.slice(crumbs.length - tail)] : crumbs;
  const last = shown.length - 1;

  const separator = (
    <span aria-hidden className={s.separator()}>
      /
    </span>
  );

  return (
    <nav aria-label={label} className={s.nav({ className })}>
      <ol className={s.list()}>
        {shown.map((crumb, i) => (
          <Fragment key={crumb.key ?? i}>
            <li className={s.item({ current: i === last, first: i === 0 })}>
              {i > 0 ? separator : null}
              <CrumbContext.Provider value={{ size, current: i === last }}>{crumb}</CrumbContext.Provider>
            </li>
            {folds && i === 0 ? (
              <li className={s.item({ className: "shrink-0" })}>
                {separator}
                <Fold crumbs={folded} className={s.button({ className: s.fold() })} />
              </li>
            ) : null}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/** The folded crumbs: a "…" button, and a menu of their links. */
function Fold({ crumbs, className }: { crumbs: ReactElement<BreadcrumbProps>[]; className: string }) {
  return (
    <Menu>
      <MenuTrigger aria-label={`Show ${crumbs.length} more`} className={className}>
        <DotsThree />
      </MenuTrigger>
      <MenuPopup>
        {crumbs.map((crumb, i) => {
          const { href, render, children } = crumb.props;
          const link = isValidElement(render) ? render : undefined;
          const label = <span className="min-w-0 flex-1 truncate">{children}</span>;
          return href || link ? (
            <BaseMenu.LinkItem key={crumb.key ?? i} href={href} render={link} className={listItem}>
              {label}
            </BaseMenu.LinkItem>
          ) : (
            <BaseMenu.Item key={crumb.key ?? i} disabled className={listItem}>
              {label}
            </BaseMenu.Item>
          );
        })}
      </MenuPopup>
    </Menu>
  );
}

/** A crumb's siblings, like the other design systems, to switch to without going up a level. */
export type BreadcrumbSwitcher = {
  /** What the siblings are, like "Design systems". The menu's label and the caret's name. */
  label: string;
  /** Every sibling, this crumb's own included. */
  items: Array<{
    value: string;
    name: ReactNode;
    /** Quiet text at the end, like a version. */
    meta?: ReactNode;
    /** Shown but can't be picked, like one that isn't built yet. */
    disabled?: boolean;
  }>;
  /** The sibling this crumb is. It has the check. */
  value: string;
  /** Called with the sibling picked. Go there. */
  onValueChange: (value: string) => void;
};

/** The caret after a switcher crumb, and its menu: aligned with the crumb's start, 4px below. */
function Switcher({ switcher, anchor, className }: { switcher: BreadcrumbSwitcher; anchor: RefObject<HTMLSpanElement | null>; className: string }) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger aria-label={switcher.label} className={className}>
        <CaretUpDown />
      </BaseMenu.Trigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner anchor={anchor} side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
          <BaseMenu.Popup className={cn(floating, popupMotion, "flex max-h-(--available-height) w-50 flex-col overflow-y-auto p-1")}>
            <MenuRadioGroup value={switcher.value} onValueChange={(v: string) => switcher.onValueChange(v)}>
              <MenuGroupLabel>{switcher.label}</MenuGroupLabel>
              {switcher.items.map((item) => (
                <MenuRadioItem key={item.value} value={item.value} disabled={item.disabled} meta={item.meta}>
                  {item.name}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

export type BreadcrumbProps = useRender.ComponentProps<"a"> & {
  /** A caret after the name that lists this crumb's siblings. The name still links; only the caret switches. */
  switcher?: BreadcrumbSwitcher;
};

/**
 * One crumb. A link with an `href`, or pass render={<Link href="…" />} for Next links; plain text
 * without either. The last crumb is the current page: not a link, and render={<h1 />} makes it
 * the page's heading.
 */
export function Breadcrumb({ render, href, switcher, className, children, ...props }: BreadcrumbProps) {
  const { size, current } = useContext(CrumbContext);
  const anchor = useRef<HTMLSpanElement>(null);
  const s = styles({ size, current });
  const crumb = useRender({
    defaultTagName: href && !current ? "a" : "span",
    render,
    props: mergeProps<"a">(
      {
        href: current ? undefined : href,
        "aria-current": current ? "page" : undefined,
        className: s.crumb({ className }),
        children,
      },
      props,
    ),
  });
  if (!switcher) return crumb;
  return (
    <span ref={anchor} className={s.group()}>
      {crumb}
      <Switcher switcher={switcher} anchor={anchor} className={s.button({ className: s.caret() })} />
    </span>
  );
}
