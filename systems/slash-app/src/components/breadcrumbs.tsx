"use client";

// Breadcrumbs: where a page sits, as links back up, with carets between. The last crumb is the
// page you're on: darker, medium, and not a link. The first can start with an icon box, as Slash's
// page titles do; a page title is a breadcrumb with one crumb. Five crumbs or more collapse: the
// first, an ellipsis that opens a menu of the ones between, and the last two.
//
//   <Breadcrumbs.Root>
//     <Breadcrumbs.Item href="/cards">
//       <Breadcrumbs.Icon icon={CreditCard} />
//       Cards
//     </Breadcrumbs.Item>
//     <Breadcrumbs.Item onClick={() => go("/cards/groups")}>Card groups</Breadcrumbs.Item>
//     <Breadcrumbs.Item>Marketing</Breadcrumbs.Item>
//   </Breadcrumbs.Root>

import { CaretRight, DotsThree, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Children, createContext, Fragment, isValidElement, useContext, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { focusRing, hoverMotion } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";
import { Menu } from "./menu";

export const breadcrumbsStyles = tv({
  slots: {
    list: "flex min-w-0 items-center gap-1.5",
    li: "flex min-w-0 items-center gap-1.5",
    separator: "shrink-0 text-neutral-subtle-default",
    item: ["flex min-w-0 items-center gap-1.5 rounded-xs text-left text-neutral-subtle-default", focusRing],
    label: "min-w-0 truncate",
    icon: "flex shrink-0 items-center justify-center rounded-sm text-neutral-subtle-default group-hover/crumb:text-neutral-subtle-hover",
    // The crumbs a long trail hides: a button the height of a line of crumbs, with a gray fill on hover and while open.
    ellipsis: [
      "flex shrink-0 cursor-pointer items-center justify-center rounded-xs text-neutral-subtle-default hover:bg-neutral-normal-default hover:text-neutral-subtle-hover data-popup-open:bg-neutral-normal-default",
      focusRing,
      hoverMotion,
    ],
  },
  variants: {
    size: {
      // In a row of text, like a panel's header.
      sm: { item: "typography-body-regular", separator: "size-icons-xs", icon: "size-6 [&_svg]:size-icons-md", ellipsis: "h-5 w-6 [&_svg]:size-icons-md" },
      // The default, and a page's title: 16px.
      md: { item: "typography-title-regular", separator: "size-icons-md", icon: "size-6 [&_svg]:size-icons-md", ellipsis: "h-6 w-7 [&_svg]:size-icons-md" },
      // A large page title.
      lg: { item: "gap-3 typography-h3-semibold", separator: "size-icons-md", icon: "size-7 [&_svg]:size-icons-lg", ellipsis: "h-7 w-8 [&_svg]:size-icons-lg" },
    },
    // Earlier crumbs stop at 240px, and give up their room long before the current one does.
    current: {
      false: { li: "max-w-60 shrink-100", item: "max-w-full" },
      true: { li: "shrink", item: "text-neutral-prominent-default", icon: "bg-neutral-prominent-hover text-neutral-prominent-default" },
    },
    // A link or a button: the hover color and an underline under the name.
    interactive: {
      true: { item: ["group/crumb cursor-pointer hover:text-neutral-subtle-hover hover:underline underline-offset-2", hoverMotion] },
    },
  },
  compoundVariants: [
    { size: "sm", current: true, class: { item: "typography-body-medium" } },
    { size: "md", current: true, class: { item: "typography-title-medium" } },
  ],
  defaultVariants: { size: "md", current: false, interactive: false },
});

type Size = NonNullable<VariantProps<typeof breadcrumbsStyles>["size"]>;
const CrumbContext = createContext<{ size: Size; current: boolean }>({ size: "md", current: false });

export type BreadcrumbsRootProps = {
  /** The crumbs, Breadcrumbs.Item, from the top down. The last is the page you're on. */
  children: ReactNode;
  /** sm: body text. md: 16px, the default and a page's title. lg: an h3. */
  size?: Size;
  /**
   * How many crumbs show before the trail collapses to the first, an ellipsis and the last two. 4 by default, so five
   * or more collapse; pass Infinity to never collapse.
   */
  maxItems?: number;
  /** The navigation landmark's name. Defaults to "Breadcrumb". */
  "aria-label"?: string;
  className?: string;
};

/** The crumbs as elements, with fragments opened up, so a trail can be built in pieces. */
function crumbsOf(children: ReactNode): ReactElement[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    return child.type === Fragment ? crumbsOf(child.props.children) : [child];
  });
}

/** A crumb's name as text, without its icon box, for the collapsed menu. */
function crumbLabel(children: ReactNode): ReactNode {
  return Children.toArray(children).filter((child) => !(isValidElement(child) && child.type === Icon));
}

/** The crumbs a long trail hides, in a menu under an ellipsis: links and buttons as they were. */
function Collapsed({ crumbs, size }: { crumbs: ReactElement<BreadcrumbsItemProps>[]; size: Size }) {
  const s = breadcrumbsStyles({ size });
  return (
    <Menu.Root>
      <Menu.Trigger>
        <button type="button" aria-label={`Show ${crumbs.length} more`} className={s.ellipsis()}>
          <DotsThree aria-hidden weight="bold" />
        </button>
      </Menu.Trigger>
      <Menu.Popup>
        {crumbs.map((crumb, i) => {
          const { href, onClick, children } = crumb.props;
          const label = crumbLabel(children);
          return href ? (
            <Menu.LinkItem key={crumb.key ?? i} href={href} onClick={onClick}>
              {label}
            </Menu.LinkItem>
          ) : (
            <Menu.Item key={crumb.key ?? i} onClick={onClick} disabled={!onClick}>
              {label}
            </Menu.Item>
          );
        })}
      </Menu.Popup>
    </Menu.Root>
  );
}

/** The trail: a navigation landmark with a list of crumbs and a caret between each two. */
function Root({ children, size = "md", maxItems = 4, "aria-label": label = "Breadcrumb", className }: BreadcrumbsRootProps) {
  const crumbs = crumbsOf(children) as ReactElement<BreadcrumbsItemProps>[];
  const last = crumbs.length - 1;
  // Five or more: the first, an ellipsis for the ones between, then the last two.
  const collapse = crumbs.length > Math.max(maxItems, 3);
  const shown: Array<ReactElement<BreadcrumbsItemProps> | "collapsed"> = collapse ? [crumbs[0], "collapsed", ...crumbs.slice(-2)] : crumbs;
  const hidden = collapse ? crumbs.slice(1, -2) : [];
  return (
    <nav aria-label={label} className={className}>
      <ol className={breadcrumbsStyles().list()}>
        {shown.map((crumb, i) => {
          const current = crumb !== "collapsed" && crumb === crumbs[last];
          const s = breadcrumbsStyles({ size, current });
          return (
            <li key={crumb === "collapsed" ? "collapsed" : (crumb.key ?? i)} className={crumb === "collapsed" ? "flex shrink-0 items-center gap-1.5" : s.li()}>
              {i > 0 ? <CaretRight aria-hidden className={s.separator()} /> : null}
              {crumb === "collapsed" ? (
                <Collapsed crumbs={hidden} size={size} />
              ) : (
                <CrumbContext.Provider value={{ size, current }}>{crumb}</CrumbContext.Provider>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export type BreadcrumbsItemProps = {
  /** Where it links. The current crumb never links. */
  href?: string;
  /** Goes there, for a crumb that navigates in code, like a prototype's router. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** The page's name, after a Breadcrumbs.Icon on the first crumb. */
  children: ReactNode;
  className?: string;
};

/** One crumb: a link with href, a button with onClick, text without either. The last is the current page. */
function Item({ href, onClick, className, children }: BreadcrumbsItemProps) {
  const { size, current } = useContext(CrumbContext);
  const interactive = !current && Boolean(href || onClick);
  const s = breadcrumbsStyles({ size, current, interactive });
  // A bare string gets its own span, so it can truncate beside the icon box.
  const content = Children.map(children, (child) => (typeof child === "string" ? <span className={s.label()}>{child}</span> : child));
  if (current) {
    return (
      <span aria-current="page" className={s.item({ className })}>
        {content}
      </span>
    );
  }
  if (href) {
    return (
      <a href={href} onClick={onClick} className={s.item({ className })}>
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={s.item({ className })}>
        {content}
      </button>
    );
  }
  return <span className={s.item({ className })}>{content}</span>;
}

export type BreadcrumbsIconProps = {
  /** A Phosphor icon for the section, by its component: `icon={CreditCard}`. */
  icon: PhosphorIcon;
  className?: string;
};

/** An icon in a 24px box before the first crumb's name, as Slash's page titles have. On a gray fill while current. */
function Icon({ icon: Shown, className }: BreadcrumbsIconProps) {
  const { size, current } = useContext(CrumbContext);
  return (
    <span className={breadcrumbsStyles({ size, current }).icon({ className })}>
      <Shown aria-hidden />
    </span>
  );
}

/** Breadcrumbs, as compound parts. */
export const Breadcrumbs = { Root, Item, Icon };
