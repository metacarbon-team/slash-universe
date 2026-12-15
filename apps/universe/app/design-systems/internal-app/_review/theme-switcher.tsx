"use client";

// Light / dark / system switch for the review pages. It sets data-theme="dark"
// on <html>, so every token on the page, and every popup, flips. The inline
// script in theme.ts applies the saved choice before first paint.

import { useEffect, useSyncExternalStore } from "react";
import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { SegmentedControl } from "@slash-universe/internal-app";
import { THEME_KEY as KEY } from "./theme";

type Choice = "light" | "dark" | "system";

const listeners = new Set<() => void>();
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function read(): Choice {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "dark" || saved === "system" ? saved : "light";
  } catch {
    return "light";
  }
}

function apply(choice: Choice) {
  const dark = choice === "dark" || (choice === "system" && darkQuery().matches);
  if (dark) document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
}

function subscribe(onChange: () => void) {
  const query = darkQuery();
  const onSystem = () => {
    apply(read());
    onChange();
  };
  query.addEventListener("change", onSystem);
  listeners.add(onChange);
  return () => {
    query.removeEventListener("change", onSystem);
    listeners.delete(onChange);
  };
}

function choose(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {}
  apply(choice);
  listeners.forEach((l) => l());
}

const OPTIONS = [
  { value: "light", label: "Light theme", icon: <Sun /> },
  { value: "dark", label: "Dark theme", icon: <Moon /> },
  { value: "system", label: "Match system", icon: <Desktop /> },
] satisfies { value: Choice; label: string; icon: React.ReactNode }[];

export function ThemeSwitcher() {
  const current = useSyncExternalStore(subscribe, read, () => "light" as Choice);
  // A full page load is covered by the inline script; this covers arriving by client-side navigation.
  useEffect(() => apply(read()), []);
  return <SegmentedControl label="Theme" size="sm" iconOnly options={OPTIONS} value={current} onValueChange={choose} />;
}

/**
 * For a page with no switcher, like a canvas, that follows the theme picked here. Pair it with the
 * inline script for a full page load; this covers client-side navigation, and the system's theme
 * changing while "Match system" is on.
 */
export function FollowSavedTheme() {
  useSyncExternalStore(subscribe, read, () => "light" as Choice);
  useEffect(() => apply(read()), []);
  return null;
}
