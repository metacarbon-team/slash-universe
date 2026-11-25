"use client";

// The design system space's sidebar: the space switcher, the system switcher,
// the system's entries by group, and the account box. Mock person and spaces
// until sign-in lands. Every system's route tree uses it.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BookOpen, Browser, GearSix, SignOut, Sparkle, SquaresFour } from "@phosphor-icons/react";
import { AccountBox, MenuItem, MenuSeparator, NavItem, NavSection, Sidebar, SpaceSwitcher, type Space } from "@slash-universe/internal-app";
import { SYSTEM_COUNT, SystemSwitcher } from "../../_review/system-switcher";
import type { NavGroup } from "./entry";

const SPACES: Space[] = [
  { value: "app", name: "App design", icon: <Browser />, meta: "Next", disabled: true },
  { value: "systems", name: "Design systems", icon: <SquaresFour />, meta: `${SYSTEM_COUNT} systems` },
  { value: "marketing", name: "Marketing website", icon: <BookOpen />, meta: "Later", disabled: true },
];

export function DesignSystemSidebar({ nav }: { nav: NavGroup[] }) {
  const pathname = usePathname();

  // Bring the current page into view in a long nav, on load and on each move.
  useEffect(() => {
    document.querySelector('nav[aria-label="Design system"] [aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  return (
    <Sidebar
      label="Design system"
      header={<SpaceSwitcher spaces={SPACES} value="systems" />}
      footer={
        <AccountBox
          name="Maya Chen"
          detail="maya@slash.com · via Google"
          status={{ label: "Claude", on: true }}
          summary={
            <dl className="grid grid-cols-[64px_1fr] gap-y-1 text-label-13">
              <dt className="text-tertiary">Role</dt>
              <dd>Builder</dd>
              <dt className="text-tertiary">Areas</dt>
              <dd>Expenses, Cards</dd>
            </dl>
          }
        >
          <MenuItem icon={<Sparkle />} meta="2 sessions">
            Connect Claude
          </MenuItem>
          <MenuItem icon={<GearSix />} meta="Settings">
            Members
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<SignOut />}>Sign out</MenuItem>
        </AccountBox>
      }
    >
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
