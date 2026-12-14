"use client";

// The design system space's sidebar: the space switcher, a search that filters the nav, the
// system switcher, the system's entries by group, and the account box the layout passes in.
// Every system's route tree uses it.

import { MagnifyingGlass, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { IconButton, Input, NavItem, NavSection, Sidebar } from "@slash-universe/internal-app";
import { SpaceMenu } from "@/components/space-menu";
import { SystemSwitcher } from "../../_review/system-switcher";
import type { NavGroup } from "./entry";

export function DesignSystemSidebar({ nav, account }: { nav: NavGroup[]; account: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  // Bring the current page into view in a long nav, on load and on each move.
  useEffect(() => {
    document.querySelector('nav[aria-label="Design system"] [aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  const q = query.trim().toLowerCase();
  const groups = q
    ? nav.map((group) => ({ ...group, items: group.items.filter((item) => item.name.toLowerCase().includes(q)) })).filter((group) => group.items.length)
    : nav;

  return (
    <Sidebar
      label="Design system"
      header={<SpaceMenu value="design-systems" />}
      search={
        <Input
          size="sm"
          role="searchbox"
          icon={<MagnifyingGlass />}
          placeholder="Search"
          aria-label="Search this system"
          end={query ? <IconButton icon={<X />} label="Clear search" size="xs" variant="ghost" tooltip={false} onClick={() => setQuery("")} /> : null}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter opens the first match; Escape clears the search.
            if (e.key === "Enter" && q && groups[0]) router.push(groups[0].items[0].href);
            if (e.key === "Escape") setQuery("");
          }}
        />
      }
      footer={account}
    >
      <NavSection label="System">
        <SystemSwitcher />
      </NavSection>
      {groups.map((group) => (
        <NavSection key={group.label} label={group.label}>
          {group.items.map((item) => (
            <NavItem key={item.href} render={<Link href={item.href} />} active={pathname === item.href}>
              {item.name}
            </NavItem>
          ))}
        </NavSection>
      ))}
      {q && !groups.length ? <p className="px-2 py-1.5 text-body-13 text-tertiary">No pages match “{query.trim()}”</p> : null}
    </Sidebar>
  );
}
