"use client";

// Links the design system draws through React Aria, like a table row with an
// href, go through Next's router, so the page doesn't reload. ⌘ or Ctrl and a
// click still open a new tab.

import { RouterProvider } from "@slash-universe/internal-app";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function AppRouterProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  return <RouterProvider navigate={(href) => router.push(href)}>{children}</RouterProvider>;
}
