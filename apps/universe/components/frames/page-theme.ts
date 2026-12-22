"use client";

// The page's theme, for frames that follow it: data-theme on <html>.

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const read = (): "light" | "dark" => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

export const usePageTheme = () => useSyncExternalStore(subscribe, read, () => "light" as const);
