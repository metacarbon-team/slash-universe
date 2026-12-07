"use client";

// CommandMenu: a search field over every place and action in the app, opened
// with ⌘K. People type a few letters, the list narrows, and Enter runs the
// highlighted command. Commands are grouped, like canvases and actions.
//
//   <CommandMenu groups={[
//     { label: "Canvases", items: [{ value: "billing", label: "Billing settings", icon: <Browsers />, onSelect: () => open("billing") }] },
//     { label: "Actions", items: [{ value: "new", label: "New canvas", icon: <Plus />, meta: "⌘N", onSelect: create }] },
//   ]}>
//     <CommandMenuTrigger render={<Button variant="ghost" icon={<MagnifyingGlass />}>Search</Button>} />
//   </CommandMenu>

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as Base } from "@base-ui/react/dialog";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useEffectEvent, useId, useState, type ReactNode } from "react";
import { listIcon, listItem, listLabel, popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";
import { Kbd } from "./kbd";
import { ScrollArea } from "./scroll-area";

export type CommandItem = {
  /** Unique in the menu. */
  value: string;
  /** What it opens or does: "Billing settings", "New canvas". */
  label: string;
  /** A 16px icon before the label. */
  icon?: ReactNode;
  /** Quiet text at the end: where it lives, or its shortcut as plain text, like "⌘N". */
  meta?: ReactNode;
  /** Other words that find it, like "theme" for "Dark mode". */
  keywords?: string[];
  disabled?: boolean;
  /** Runs when it's picked. The menu closes first. */
  onSelect: () => void;
};

export type CommandGroup = {
  /** Names the group, like "Canvases" or "Actions". */
  label: string;
  items: CommandItem[];
};

export type CommandMenuProps = {
  groups: CommandGroup[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens and closes it with ⌘K, or Ctrl+K. On by default; keep it on for one menu per page. */
  hotkey?: boolean;
  /** Says what can be found: "Search canvases and actions". Also the field's accessible name. */
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: ReactNode;
  /** A CommandMenuTrigger, if the page shows one. */
  children?: ReactNode;
};

/** A button that opens the menu. Render your own with `render`, like a ghost Button. */
export const CommandMenuTrigger = Base.Trigger;

export function CommandMenu({
  groups,
  open,
  defaultOpen = false,
  onOpenChange,
  hotkey = true,
  placeholder = "Search",
  empty = "No results",
  children,
}: CommandMenuProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const setOpen = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };

  const toggle = useEffectEvent(() => setOpen(!isOpen));
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey]);

  // Matches anywhere in the label or a keyword, ignoring case and accents.
  const { contains } = Autocomplete.useFilter({ sensitivity: "base" });
  const filter = (item: CommandItem, query: string) =>
    contains(item.label, query) || (item.keywords ?? []).some((k) => contains(k, query));

  const hintId = useId();

  return (
    <Base.Root open={isOpen} onOpenChange={setOpen}>
      {children}
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-50 bg-overlay transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        {/* Near the top, not centred, so the field stays put as the list grows and shrinks. */}
        <Base.Viewport className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]">
          <Base.Popup
            aria-label="Command menu"
            className={cn("flex max-h-full w-dialog max-w-full flex-col overflow-hidden rounded-lg bg-primary material-modal outline-none", popupMotion)}
          >
            <Autocomplete.Root open inline items={groups} filter={filter} autoHighlight="always" keepHighlight>
              <Autocomplete.InputGroup className="flex h-12 shrink-0 items-center gap-2 border-b border-divider-secondary px-4">
                <MagnifyingGlass aria-hidden className="size-icon-md shrink-0 text-tertiary" />
                <Autocomplete.Input
                  aria-label={placeholder}
                  aria-describedby={hintId}
                  placeholder={placeholder}
                  className="h-full min-w-0 flex-1 bg-transparent text-label-16 text-primary outline-none placeholder:text-tertiary"
                />
              </Autocomplete.InputGroup>
              <Base.Close className="sr-only">Close</Base.Close>

              <ScrollArea className="max-h-[min(24rem,60dvh)]" contentClassName="flex flex-col p-1">
                {/* Always mounted, so screen readers hear it; it has a size only while it says something. */}
                <Autocomplete.Empty className="text-center text-label-14 text-tertiary not-empty:px-3 not-empty:py-8">{empty}</Autocomplete.Empty>
                <Autocomplete.List className="flex flex-col gap-1">
                  {(group: CommandGroup) => (
                    <Autocomplete.Group key={group.label} items={group.items} className="flex flex-col">
                      <Autocomplete.GroupLabel className={listLabel}>{group.label}</Autocomplete.GroupLabel>
                      <Autocomplete.Collection>
                        {(item: CommandItem) => (
                          <Autocomplete.Item
                            key={item.value}
                            value={item}
                            disabled={item.disabled}
                            onClick={() => {
                              setOpen(false);
                              item.onSelect();
                            }}
                            className={cn(listItem, "scroll-my-1")}
                          >
                            {item.icon ? <span className={cn(listIcon, "in-data-disabled:text-disabled")}>{item.icon}</span> : null}
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.meta ? <span className="shrink-0 text-label-12 text-tertiary">{item.meta}</span> : null}
                          </Autocomplete.Item>
                        )}
                      </Autocomplete.Collection>
                    </Autocomplete.Group>
                  )}
                </Autocomplete.List>
              </ScrollArea>

              <div className="flex shrink-0 items-center gap-4 border-t border-divider-secondary px-4 py-2.5 text-label-12 text-tertiary">
                <span id={hintId} className="sr-only">
                  Arrow keys move through the list. Enter runs the highlighted command.
                </span>
                <span aria-hidden className="flex items-center gap-1.5">
                  <Kbd size="sm">↑</Kbd>
                  <Kbd size="sm">↓</Kbd>
                  to move
                </span>
                <span aria-hidden className="flex items-center gap-1.5">
                  <Kbd size="sm">Enter</Kbd>
                  to run
                </span>
                <span aria-hidden className="flex items-center gap-1.5">
                  <Kbd size="sm">Esc</Kbd>
                  to close
                </span>
              </div>
            </Autocomplete.Root>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}
