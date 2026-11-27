"use client";

// Toolbar: a floating bar of tools and controls at the bottom of a canvas. Tools are icon toggles,
// one on at a time, each with its name and shortcut in a tooltip; separators group them. Arrow keys
// move between its controls, as in any toolbar.
//
//   <Toolbar label="Canvas tools">
//     <ToolbarTools label="Tool" value={tool} onValueChange={setTool}>
//       <ToolbarTool value="select" icon={<Cursor />} label="Select" shortcut="V" />
//       <ToolbarTool value="comment" icon={<ChatCircle />} label="Comment" shortcut="C" />
//     </ToolbarTools>
//     <ToolbarSeparator />
//   </Toolbar>

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toolbar as Base } from "@base-ui/react/toolbar";
import type { ReactElement, ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { Tooltip } from "./tooltip";

export const toolbarStyles = tv({
  slots: {
    base: "flex h-10 items-center gap-0.5 rounded-md bg-primary p-1 text-primary material-medium",
    tools: "flex items-center gap-0.5",
    // Always square, like an icon button; a tool that's on sits on a muted fill.
    tool: "inline-flex size-control-md shrink-0 items-center justify-center rounded-sm text-secondary transition select-none hover:bg-muted hover:text-primary data-disabled:text-disabled data-pressed:bg-muted data-pressed:text-primary [&_svg]:size-icon-md [&_svg]:shrink-0",
    separator: "mx-1 h-5 w-0 shrink-0 border-l border-divider-secondary",
  },
});

const s = toolbarStyles();

export type ToolbarProps = {
  /** Names the toolbar for screen readers, like "Canvas tools". */
  label: string;
  children: ReactNode;
  className?: string;
};

export function Toolbar({ label, children, className }: ToolbarProps) {
  return (
    <Base.Root aria-label={label} className={s.base({ className })}>
      {children}
    </Base.Root>
  );
}

export type ToolbarToolsProps<V extends string = string> = {
  /** Names the group, like "Tool". */
  label: string;
  /** The tool that's on. One always is. */
  value: V;
  onValueChange: (value: V) => void;
  children: ReactNode;
  className?: string;
};

/** Tools of which one is on at a time, like select, hand and comment. */
export function ToolbarTools<V extends string = string>({ label, value, onValueChange, children, className }: ToolbarToolsProps<V>) {
  return (
    <ToggleGroup<V>
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        // One tool is always on: a click on the one that's on leaves it on.
        if (next[0] !== undefined) onValueChange(next[0]);
      }}
      className={cn(s.tools(), className)}
    >
      {children}
    </ToggleGroup>
  );
}

export type ToolbarToolProps = {
  value: string;
  /** Pass it unsized: it's 16px. */
  icon: ReactElement;
  /** What the tool does, in a word or two. Its accessible name and tooltip. */
  label: string;
  /** The key that picks it, shown in the tooltip. The page listens for it. */
  shortcut?: string;
  disabled?: boolean;
};

export function ToolbarTool({ value, icon, label, shortcut, disabled }: ToolbarToolProps) {
  return (
    <Tooltip
      content={
        <span className="flex items-center gap-2">
          {label}
          {shortcut ? <kbd className="text-mono-label-11 text-inverse-tertiary">{shortcut}</kbd> : null}
        </span>
      }
    >
      <Base.Button render={<Toggle value={value} />} disabled={disabled} aria-label={label} aria-keyshortcuts={shortcut} className={s.tool()}>
        {icon}
      </Base.Button>
    </Tooltip>
  );
}

/** A thin line between groups of tools. */
export function ToolbarSeparator() {
  return <Base.Separator className={s.separator()} />;
}
