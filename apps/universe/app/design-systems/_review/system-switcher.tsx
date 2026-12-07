"use client";

// Switches the design system space between systems, at the top of the sidebar's nav. The current
// system is the one in the path, /design-systems/<system>/…; picking another opens its overview.

import { usePathname, useRouter } from "next/navigation";
import { AppWindow, CreditCard } from "@phosphor-icons/react";
import { SpaceSwitcher, type Space } from "@slash-universe/internal-app";

/** Every system in the monorepo, by its folder in systems/. */
const SYSTEMS: Space[] = [
  { value: "internal-app", name: "Internal app", icon: <AppWindow />, meta: "This app" },
  { value: "slash-app", name: "Slash app", icon: <CreditCard />, meta: "Prototypes" },
];

export const SYSTEM_COUNT = SYSTEMS.length;

export function SystemSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const current = SYSTEMS.find((s) => pathname.startsWith(`/design-systems/${s.value}`))?.value ?? SYSTEMS[0].value;
  return <SpaceSwitcher label="System" spaces={SYSTEMS} value={current} onValueChange={(v) => router.push(`/design-systems/${v}`)} />;
}
