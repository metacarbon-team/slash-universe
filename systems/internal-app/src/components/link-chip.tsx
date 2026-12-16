"use client";

// LinkChip: a link to work that lives somewhere else, like a Linear issue or a Notion spec. An
// outlined chip with the app's logo and its name, worked out from the URL; it opens in a new tab.
// LinkChips is a row of them: the first few, then +N, which opens the whole list.
//
//   <LinkChip href="https://linear.app/slash/issue/DES-865" />
//   <LinkChips links={[{ url: "https://linear.app/…" }, { url: "https://www.notion.so/…", label: "Card policy spec" }]} />

import { LinkSimple } from "@phosphor-icons/react";
import { Figma, GitHubDark, GitHubLight, GoogleDrive, Linear, Loom, Notion, Paper, Slack, YouTube } from "@ridemountainpig/svgl-react";
import type { ComponentProps, ReactNode } from "react";
import { cn, tv } from "../lib/tv";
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
    item: "flex items-center gap-2 rounded-sm px-2 py-1.5 text-label-14 text-primary transition outline-none hover:bg-muted focus-visible:bg-muted",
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
      <span className={s.name()}>{label ?? app.name}</span>
    </a>
  );
}

export type ChipLink = { url: string; label?: string };

export type LinkChipsProps = Omit<ComponentProps<"div">, "children"> & {
  links: ChipLink[];
  /** How many show as chips; the rest go behind +N. 3 unless set. */
  max?: number;
};

/** A row of links: the first few as chips, then +N, which opens all of them in a list. */
export function LinkChips({ links, max = 3, className, ...props }: LinkChipsProps) {
  const s = linkChipStyles();
  if (!links.length) return null;
  const shown = links.length > max ? links.slice(0, max) : links;
  const rest = links.length - shown.length;
  return (
    <div className={s.row({ className })} {...props}>
      {shown.map((l) => (
        <LinkChip key={l.url} href={l.url} label={l.label} />
      ))}
      {rest > 0 ? (
        <Popover>
          <PopoverTrigger className={cn(s.chip(), s.more())} aria-label={`All ${links.length} links`}>
            +{rest}
          </PopoverTrigger>
          <PopoverPopup title="Links" meta={links.length}>
            {links.map((l) => {
              const app = linkApp(l.url);
              return (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={s.item()}>
                  <span className={s.itemLogo()}>{app.logo}</span>
                  <span className={s.itemName()}>{l.label ?? app.name}</span>
                  {l.label ? <span className={s.itemApp()}>{app.name}</span> : null}
                </a>
              );
            })}
          </PopoverPopup>
        </Popover>
      ) : null}
    </div>
  );
}
