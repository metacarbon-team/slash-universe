"use client";

// The design system space's sidebar: the space switcher, the system switcher,
// the system's entries by group, and the account box the layout passes in.
// Every system's route tree uses it.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { NavItem, NavSection, Sidebar } from "@slash-universe/internal-app";
import { SpaceMenu } from "@/components/space-menu";
import { SystemSwitcher } from "../../_review/system-switcher";
import type { NavGroup } from "./entry";

export function DesignSystemSidebar({ nav, account }: { nav: NavGroup[]; account: ReactNode }) {
  const pathname = usePathname();

  // Bring the current page into view in a long nav, on load and on each move.
  useEffect(() => {
    document.querySelector('nav[aria-label="Design system"] [aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  return (
    <Sidebar label="Design system" header={<SpaceMenu value="design-systems" />} footer={account}>
      <NavSection label="System">
        <SystemSwitcher />
      </NavSection>
      {nav.map((group) => (
        <NavSection key={group.label} label={group.label}>
          {group.items.map((item) => (
            <NavItem key={item.href} render={<Link href={item.href} />} active={pathname === item.href}>
              {item.name}
            </NavItem>
          ))}
        </NavSection>
      ))}
    </Sidebar>
  );
}
