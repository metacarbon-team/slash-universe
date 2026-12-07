"use client";

// The Brand kit space's sidebar: the space switcher, the kit's sections, and
// the account box the layout passes in. The current section is marked active.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NavItem, NavSection, Sidebar } from "@slash-universe/internal-app";
import { SpaceMenu } from "@/components/space-menu";
import { LABS, SECTIONS, type Section } from "./sections";

export function BrandKitSidebar({ account }: { account: ReactNode }) {
  const pathname = usePathname();
  const item = ({ slug, name, icon: Icon, href }: Section) => (
    <NavItem key={slug} icon={<Icon />} render={<Link href={href} />} active={pathname === href}>
      {name}
    </NavItem>
  );
  return (
    <Sidebar label="Brand kit" header={<SpaceMenu value="brand-kit" />} footer={account}>
      <NavSection>{SECTIONS.map(item)}</NavSection>
      <NavSection label="Showcase">{LABS.map(item)}</NavSection>
    </Sidebar>
  );
}
