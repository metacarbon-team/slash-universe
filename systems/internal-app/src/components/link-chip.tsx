"use client";

// LinkChip: a link to work that lives somewhere else, like a Linear issue or a Notion spec. An
// outlined chip with the app's logo and its name, worked out from the URL; it opens in a new tab.
// LinkChips is a row of them: the first few, then +N, which opens the whole list. Where people can
// change the links, a plus at the end adds one, and each chip shows a dots button over its right edge
// on hover, which opens a menu for that link, like edit and remove.
//
//   <LinkChip href="https://linear.app/slash/issue/DES-865" />
//   <LinkChips links={[{ url: "https://linear.app/…" }, { url: "https://www.notion.so/…", label: "Card policy spec" }]} />
//   <LinkChips links={links} onAdd={add} menu={(link) => <><MenuItem onClick={…}>Edit link</MenuItem>…</>} />

import { DotsThree, LinkSimple, Plus } from "@phosphor-icons/react";
import { Figma, GitHubDark, GitHubLight, GoogleDrive, Linear, Loom, Notion, Paper, Slack, YouTube } from "@ridemountainpig/svgl-react";
import type { ComponentProps, ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { IconButton } from "./icon-button";
import { Menu, MenuPopup, MenuTrigger } from "./menu";
import { Popover, PopoverPopup, PopoverTrigger } from "./popover";

export const linkChipStyles = tv({
  slots: {
    row: "flex min-w-0 flex-wrap items-center gap-1.5",
    chip: [
      "inline-flex h-6 max-w-full min-w-0 shrink-0 items-center gap-1.5 rounded-sm border border-tertiary bg-primary px-1.5",
      "text-label-12 whitespace-nowrap text-primary transition outline-none hover:border-secondary hover:bg-muted",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
    ],
    logo: "flex size-icon-sm shrink-0 items-center justify-center [&>svg]:size-full",
    name: "min-w-0 truncate",
    more: "cursor-pointer px-2 tabular-nums",
    // A chip with a menu: on hover, keyboard focus or while its menu is open, the dots sit over its
    // right edge, inside its ring, on the chip's own fill. The name fades out under them, so no gray
    // wash goes over text. Keyboard focus only: a click elsewhere, or the menu closing, clears it.
    group: "group/chip relative inline-flex max-w-full min-w-0 shrink-0",
    menuChip: [
      "group-hover/chip:border-secondary group-hover/chip:bg-muted group-has-[[data-popup-open]]/chip:border-secondary group-has-[[data-popup-open]]/chip:bg-muted",
      "group-hover/chip:[&_[data-slot=name]]:[mask-image:var(--chip-fade)] group-has-[:focus-visible]/chip:[&_[data-slot=name]]:[mask-image:var(--chip-fade)] group-has-[[data-popup-open]]/chip:[&_[data-slot=name]]:[mask-image:var(--chip-fade)]",
      "[--chip-fade:linear-gradient(to_right,#000_calc(100%_-_1.75rem),transparent_calc(100%_-_0.875rem))]",
    ],
    dots: [
      "pointer-events-none absolute inset-y-px right-px flex items-center pr-0.5 opacity-0 transition",
      // Hidden, it lets a tap through to the link; it takes the pointer only once it shows.
      "group-hover/chip:pointer-events-auto group-hover/chip:opacity-100 group-has-[:focus-visible]/chip:pointer-events-auto group-has-[:focus-visible]/chip:opacity-100 has-[[data-popup-open]]:pointer-events-auto has-[[data-popup-open]]:opacity-100",
    ],
    dotsButton: [
      "flex size-5 items-center justify-center rounded-xs text-primary outline-none hover:bg-selected data-popup-open:bg-selected",
      "focus-visible:outline-2 focus-visible:outline-focus [&>svg]:size-icon-sm",
    ],
    item: "flex min-w-0 flex-1 items-center gap-2 rounded-sm px-2 py-1.5 text-label-14 text-primary transition outline-none hover:bg-muted focus-visible:bg-muted",
    // A row in the list with a menu: the same dots at its end, in place of the app's name, on hover,
    // keyboard focus or while the menu is open. The row keeps its fill meanwhile.
    itemGroup: "group/item relative flex min-w-0",
    itemWithMenu: "group-hover/item:bg-muted group-has-[[data-popup-open]]/item:bg-muted pr-8",
    itemDots: [
      "pointer-events-none absolute inset-y-0 right-1.5 flex items-center opacity-0 transition",
      "group-hover/item:pointer-events-auto group-hover/item:opacity-100 group-has-[:focus-visible]/item:pointer-events-auto group-has-[:focus-visible]/item:opacity-100 has-[[data-popup-open]]:pointer-events-auto has-[[data-popup-open]]:opacity-100",
    ],
    itemAppHides: "transition group-hover/item:opacity-0 group-has-[:focus-visible]/item:opacity-0 group-has-[[data-popup-open]]/item:opacity-0",
    itemLogo: "flex size-icon-md shrink-0 items-center justify-center [&>svg]:size-full",
    itemName: "min-w-0 flex-1 truncate",
    itemApp: "shrink-0 text-label-12 text-tertiary",
  },
});

// The apps' own logos, from svgl (svgl.app), in their own colors. GitHub has one for each theme.
const GitHub = () => (
  <>
    <GitHubLight className="dark:hidden" />
    <GitHubDark className="hidden dark:block" />
  </>
);

type App = { name: string; logo: ReactNode };

const APPS: { hosts: string[]; app: App }[] = [
  { hosts: ["linear.app"], app: { name: "Linear", logo: <Linear /> } },
  { hosts: ["notion.so", "notion.site"], app: { name: "Notion", logo: <Notion /> } },
  { hosts: ["loom.com"], app: { name: "Loom", logo: <Loom /> } },
  { hosts: ["figma.com"], app: { name: "Figma", logo: <Figma /> } },
  { hosts: ["paper.design"], app: { name: "Paper", logo: <Paper /> } },
  { hosts: ["github.com"], app: { name: "GitHub", logo: <GitHub /> } },
  { hosts: ["slack.com"], app: { name: "Slack", logo: <Slack /> } },
  { hosts: ["drive.google.com", "docs.google.com"], app: { name: "Google Drive", logo: <GoogleDrive /> } },
  { hosts: ["youtube.com", "youtu.be"], app: { name: "YouTube", logo: <YouTube /> } },
];

/** The app a link goes to, from its host: Linear, Notion, Loom and so on, or the site's own name. */
export function linkApp(url: string): App {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return { name: url, logo: <LinkSimple /> };
  }
  const known = APPS.find(({ hosts }) => hosts.some((h) => host === h || host.endsWith(`.${h}`)));
  return known?.app ?? { name: host, logo: <LinkSimple /> };
}

export type LinkChipProps = Omit<ComponentProps<"a">, "children"> & {
  href: string;
  /** What the link is, like Card policy spec. Without one, the chip shows the app's name. */
  label?: string;
};

/** One link: the app's logo and the label, or the app's name. Opens in a new tab. */
export function LinkChip({ href, label, className, ...props }: LinkChipProps) {
  const s = linkChipStyles();
  const app = linkApp(href);
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={label ? `${label}, in ${app.name}` : href} className={s.chip({ className })} {...props}>
      <span className={s.logo()}>{app.logo}</span>
      <span data-slot="name" className={s.name()}>
        {label ?? app.name}
      </span>
    </a>
  );
}

export type ChipLink = { url: string; label?: string };

export type LinkChipsProps = Omit<ComponentProps<"div">, "children"> & {
  links: ChipLink[];
  /** How many show as chips; the rest go behind +N. 3 unless set. */
  max?: number;
  /** Adds a link: a plus at the end of the row, shown even when there are none. Leave it out for people who can't. */
  onAdd?: () => void;
  /** The items of a chip's menu, like edit and remove. Each chip then shows a dots button on hover. */
  menu?: (link: ChipLink, index: number) => ReactNode;
};

/** A row of links: the first few as chips, then +N, which opens all of them in a list. */
export function LinkChips({ links, max = 3, onAdd, menu, className, ...props }: LinkChipsProps) {
  const s = linkChipStyles();
  if (!links.length && !onAdd) return null;
  const shown = links.length > max ? links.slice(0, max) : links;
  const rest = links.length - shown.length;
  return (
    <div className={s.row({ className })} {...props}>
      {shown.map((l, i) =>
        menu ? (
          <span key={l.url} className={s.group()}>
            <LinkChip href={l.url} label={l.label} className={s.menuChip()} />
            <span className={s.dots()}>
              <Menu>
                <MenuTrigger className={s.dotsButton()} aria-label={`More for ${l.label ?? linkApp(l.url).name}`}>
                  <DotsThree weight="bold" />
                </MenuTrigger>
                <MenuPopup align="end">{menu(l, i)}</MenuPopup>
              </Menu>
            </span>
          </span>
        ) : (
          <LinkChip key={l.url} href={l.url} label={l.label} />
        ),
      )}
      {rest > 0 ? (
        <Popover>
          <PopoverTrigger className={cn(s.chip(), s.more())} aria-label={`All ${links.length} links`}>
            +{rest}
          </PopoverTrigger>
          <PopoverPopup title="Links" meta={links.length}>
            {links.map((l, i) => {
              const app = linkApp(l.url);
              const row = (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={cn(s.item(), menu && s.itemWithMenu())}>
                  <span className={s.itemLogo()}>{app.logo}</span>
                  <span className={s.itemName()}>{l.label ?? app.name}</span>
                  {l.label ? <span className={cn(s.itemApp(), menu && s.itemAppHides())}>{app.name}</span> : null}
                </a>
              );
              if (!menu) return row;
              return (
                <div key={l.url} className={s.itemGroup()}>
                  {row}
                  <span className={s.itemDots()}>
                    <Menu>
                      <MenuTrigger className={s.dotsButton()} aria-label={`More for ${l.label ?? app.name}`}>
                        <DotsThree weight="bold" />
                      </MenuTrigger>
                      <MenuPopup align="end">{menu(l, i)}</MenuPopup>
                    </Menu>
                  </span>
                </div>
              );
            })}
          </PopoverPopup>
        </Popover>
      ) : null}
      {onAdd ? <IconButton size="xs" variant="secondary" icon={<Plus />} label="Add a link" onClick={onAdd} /> : null}
    </div>
  );
}
