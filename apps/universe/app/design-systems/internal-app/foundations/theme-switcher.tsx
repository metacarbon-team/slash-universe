"use client";

// Light / dark / system switch for the foundations page. It sets
// data-theme="dark" on the page root, so every token on the page flips.
// The inline script below applies the saved choice before first paint.

import { useEffect, useSyncExternalStore } from "react";
import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { ROOT_ID, THEME_KEY as KEY } from "./theme";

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
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const dark = choice === "dark" || (choice === "system" && darkQuery().matches);
  if (dark) root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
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
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
  { value: "system", label: "Match system", Icon: Desktop },
] as const;

export function ThemeSwitcher() {
  const current = useSyncExternalStore(subscribe, read, () => "light" as Choice);
  // A full page load is covered by the inline script; this covers arriving by client-side navigation.
  useEffect(() => apply(read()), []);
  return (
    <div role="radiogroup" aria-label="Theme" className="flex h-control-md items-center gap-0.5 rounded-sm bg-muted p-0.5">
      {OPTIONS.map(({ value, label, Icon }) => {
        const on = current === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            title={label}
            onClick={() => choose(value)}
            className={`flex h-control-sm w-8 items-center justify-center rounded-xs transition ${
              on ? "bg-primary text-primary material-small" : "text-secondary hover:text-primary"
            }`}
          >
            <Icon className="size-icon-md" weight={on ? "fill" : "regular"} />
          </button>
        );
      })}
    </div>
  );
}
