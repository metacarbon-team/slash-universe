"use client";

// Switches the design system space between systems: at the top of the sidebar's nav, and as the
// caret after the system's crumb in a page's header. The current system is the one in the path,
// /design-systems/<system>/…; picking another opens the same page there when it has one, like
// Button's, else the same group's page, else its overview.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { AppWindow } from "@phosphor-icons/react";
import { Breadcrumb, SpaceSwitcher, type Space } from "@slash-universe/internal-app";
import { SlashLogo } from "@/components/slash-logo";

/** Every system in the monorepo, by its folder in systems/. The first is the space's default. */
const SYSTEMS: Space[] = [
  { value: "slash-app", name: "Slash app", icon: <SlashLogo />, meta: "Prototypes" },
  { value: "internal-app", name: "Internal app", icon: <AppWindow />, meta: "This app" },
];

export const SYSTEM_COUNT = SYSTEMS.length;

const ROOT = "/design-systems";

/** Every system's pages, by system: what a switch can keep you on. */
const SystemPages = createContext<Record<string, string[]>>({});

/** Gives the switchers under it every system's pages. The layouts pass SYSTEM_PAGES from ./system-pages. */
export function SystemPagesProvider({ pages, children }: { pages: Record<string, string[]>; children: ReactNode }) {
  return <SystemPages.Provider value={pages}>{children}</SystemPages.Provider>;
}

/** The system in the path, and a switch to another that keeps the page when it can. */
function useSystemSwitch() {
  const pathname = usePathname();
  const router = useRouter();
  const pages = useContext(SystemPages);
  const current = SYSTEMS.find((s) => pathname === `${ROOT}/${s.value}` || pathname.startsWith(`${ROOT}/${s.value}/`))?.value ?? SYSTEMS[0].value;
  const switchTo = (system: string) => {
    if (system === current) return;
    const base = `${ROOT}/${system}`;
    // The rest of the path, like /components/button, and its group, like /components.
    const rest = pathname.slice(`${ROOT}/${current}`.length);
    const group = rest.split("/").slice(0, 2).join("/");
    const has = pages[system] ?? [];
    router.push([base + rest, base + group].find((href) => href !== base && has.includes(href)) ?? base);
  };
  return { current, switchTo };
}

export function SystemSwitcher() {
  const { current, switchTo } = useSystemSwitch();
  return <SpaceSwitcher label="System" spaces={SYSTEMS} value={current} onValueChange={switchTo} />;
}

/** The system's crumb in a page header: the name opens its overview, the caret switches systems. */
export function SystemCrumb({ href, children }: { href: string; children: ReactNode }) {
  const { current, switchTo } = useSystemSwitch();
  return (
    <Breadcrumb
      render={<Link href={href} />}
      switcher={{ label: "Design systems", items: SYSTEMS.map(({ value, name }) => ({ value, name })), value: current, onValueChange: switchTo }}
    >
      {children}
    </Breadcrumb>
  );
}
