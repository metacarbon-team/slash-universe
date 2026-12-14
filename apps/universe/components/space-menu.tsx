"use client";

// The space switcher at the top of every space's sidebar. Picking a space goes
// to its first page.

import { useRouter } from "next/navigation";
import { BookOpen, Browser, PaintBrush, SquaresFour } from "@phosphor-icons/react";
import { SpaceSwitcher, type Space } from "@slash-universe/internal-app";

export type SpaceId = "app-design" | "design-systems" | "brand-kit";

const HOME: Record<SpaceId, string> = {
  "app-design": "/app-design",
  "design-systems": "/design-systems/internal-app",
  "brand-kit": "/brand-kit",
};

const SPACES: Space[] = [
  { value: "app-design", name: "App design", icon: <Browser /> },
  { value: "design-systems", name: "Design systems", icon: <SquaresFour />, meta: "2 systems" },
  { value: "brand-kit", name: "Brand kit", icon: <PaintBrush /> },
  { value: "marketing", name: "Marketing website", icon: <BookOpen />, meta: "Later", disabled: true },
];

export function SpaceMenu({ value }: { value: SpaceId }) {
  const router = useRouter();
  return (
    <SpaceSwitcher
      spaces={SPACES}
      value={value}
      onValueChange={(next) => {
        if (next in HOME && next !== value) router.push(HOME[next as SpaceId]);
      }}
    />
  );
}
