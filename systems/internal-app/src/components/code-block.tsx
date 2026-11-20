"use client";

// CodeBlock: code people read or copy, like a DSDS entry in YAML or a command
// to connect Claude. Gray highlighting, a copy button, and an optional title.

import { Check, Copy } from "@phosphor-icons/react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../lib/tv";
import { IconButton } from "./icon-button";

export type CodeBlockProps = {
  code: string;
  /** yaml gets gray highlighting; shell gets a $ before each command. */
  language?: "yaml" | "shell" | "text";
  /** A header row, like a file name or "React". */
  title?: ReactNode;
  /** Show a copy button. On by default. */
  copy?: boolean;
  /** Its own surface. Off when it sits in a surface that already has one, like a playground's footer. */
  frame?: boolean;
  className?: string;
};

// YAML, in grays: keys strongest, values quieter, comments and punctuation quietest.
function yamlLine(line: string, i: number) {
  const comment = line.match(/^(\s*)(#.*)$/);
  if (comment) {
    return (
      <span key={i}>
        {comment[1]}
        <span className="text-tertiary">{comment[2]}</span>
      </span>
    );
  }
  const m = line.match(/^(\s*)(- )?([^\s:#][^:#]*?|"[^"]*")(:)(\s.*)?$/);
  if (!m) {
    const item = line.match(/^(\s*)(- )(.*)$/);
    if (item) {
      return (
        <span key={i}>
          {item[1]}
          <span className="text-tertiary">{item[2]}</span>
          <span className="text-secondary">{item[3]}</span>
        </span>
      );
    }
    return (
      <span key={i} className="text-secondary">
        {line}
      </span>
    );
  }
  const [, indent, dash, key, colon, rest = ""] = m;
  return (
    <span key={i}>
      {indent}
      {dash ? <span className="text-tertiary">{dash}</span> : null}
      <span className="text-primary">{key}</span>
      <span className="text-tertiary">{colon}</span>
      <span className="text-secondary">{rest}</span>
    </span>
  );
}

function shellLine(line: string, i: number) {
  return (
    <span key={i}>
      <span aria-hidden className="text-tertiary select-none">
        ${" "}
      </span>
      {line}
    </span>
  );
}

export function CodeBlock({ code, language = "text", title, copy = true, frame = true, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const lines = code.replace(/\n$/, "").split("\n");
  const oneLine = lines.length === 1 && !title;
  const copyButton = copy ? (
    <IconButton
      icon={copied ? <Check /> : <Copy />}
      label={copied ? "Copied" : "Copy"}
      size="sm"
      onClick={() => navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {})}
    />
  ) : null;

  return (
    <div className={cn("flex min-w-0 flex-col", frame && "rounded-md bg-secondary material-small", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-2 border-b border-divider-secondary py-1 pr-1 pl-3">
          <span className="text-label-12 text-secondary">{title}</span>
          {copyButton}
        </div>
      ) : null}
      <div className={cn("flex min-w-0 gap-2", oneLine ? "items-center py-1 pr-1 pl-3" : "items-start")}>
        <pre
          className={cn(
            "min-w-0 flex-1 overflow-x-auto text-primary",
            // One line scrolls without a bar (the copy button gets all of it); more lines get a thin one.
            oneLine ? "text-mono-label-13 [scrollbar-width:none]" : "px-3 py-2.5 text-mono-body-13 [scrollbar-width:thin]",
          )}
        >
          <code className="flex flex-col">
            {lines.map((line, i) =>
              language === "yaml" ? yamlLine(line, i) : language === "shell" ? shellLine(line, i) : <span key={i}>{line || " "}</span>,
            )}
          </code>
        </pre>
        {!title && !oneLine && copyButton ? <div className="pt-1 pr-1">{copyButton}</div> : null}
        {oneLine ? copyButton : null}
      </div>
    </div>
  );
}
