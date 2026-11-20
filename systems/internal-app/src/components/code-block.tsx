"use client";

// CodeBlock: code people read or copy, like a DSDS entry in YAML, a component
// in TSX, or a command to connect Claude. Gray highlighting, a copy button,
// and an optional title.
//
// Highlighting is Sugar High (sugar-high): it splits the code into typed
// tokens, and we color each one with the system's code colors (Geist's code
// block palette, as text-code-* utilities), so code flips with the theme.

import { Check, Copy } from "@phosphor-icons/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { parse, type ParseOptions, type ParsedToken, type TokenType } from "sugar-high/core";
import * as typescript from "sugar-high/lang/typescript";
import * as yaml from "sugar-high/lang/yaml";
import { cn } from "../lib/tv";
import { IconButton } from "./icon-button";

export type CodeBlockProps = {
  code: string;
  /** tsx and yaml get gray highlighting; shell gets a $ before each command; text stays plain. */
  language?: "tsx" | "yaml" | "shell" | "text";
  /** A header row, like a file name or "React". */
  title?: ReactNode;
  /** Show a copy button. On by default. */
  copy?: boolean;
  /** Its own surface. Off when it sits in a surface that already has one, like a playground's footer. */
  frame?: boolean;
  className?: string;
};

// Sugar High's settings for the two languages we highlight, built the way it
// builds them itself (lib/presets/configs.js), so its other languages stay
// out of the bundle.
const SYNTAX: Record<"tsx" | "yaml", ParseOptions> = {
  tsx: { ...typescript },
  yaml: { ...yaml, jsx: false, regex: false, templateStrings: false },
};

// Keywords pink, strings and components green, props red; names, punctuation
// and JSX text keep the code's own text-primary; comments are secondary.
const TONE: Record<TokenType, string> = {
  keyword: "text-code-keyword",
  string: "text-code-string",
  class: "text-code-component",
  entity: "text-code-component",
  property: "text-code-property",
  comment: "text-secondary",
  identifier: "",
  jsxliterals: "",
  sign: "",
  break: "",
  space: "",
};

// Sugar High doesn't tell YAML keys from values, so: on a line with a colon,
// what comes before the first one is the key (a property), what comes after
// is the value (a string, unless it's a keyword like true).
function yamlTones(tokens: readonly ParsedToken[]) {
  const colon = tokens.findIndex((t) => t.type === "sign" && t.value === ":");
  return tokens.map((t, i) => {
    if (t.type === "sign" || t.type === "comment" || t.type === "space" || t.type === "break" || t.type === "keyword") return TONE[t.type];
    return colon !== -1 && i < colon ? TONE.property : TONE.string;
  });
}

type Line = Array<{ value: string; tone: string }>;

function toLines(code: string, language: NonNullable<CodeBlockProps["language"]>): Line[] {
  if (language === "tsx" || language === "yaml") {
    return parse(code, SYNTAX[language]).lines.map((line) => {
      const tokens = line.tokens.filter((t) => t.type !== "break");
      const tones = language === "yaml" ? yamlTones(tokens) : tokens.map((t) => TONE[t.type]);
      return tokens.map((t, i) => ({ value: t.value, tone: tones[i] }));
    });
  }
  return code.split("\n").map((value) => [{ value, tone: "" }]);
}

export function CodeBlock({ code, language = "text", title, copy = true, frame = true, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const source = code.replace(/\n$/, "");
  const lines = useMemo(() => toLines(source, language), [source, language]);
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
            oneLine ? "text-mono-label-14 [scrollbar-width:none]" : "px-3 py-2.5 text-mono-body-14 [scrollbar-width:thin]",
          )}
        >
          <code className="flex flex-col">
            {lines.map((line, i) => (
              <span key={i}>
                {language === "shell" ? (
                  <span aria-hidden className="text-tertiary select-none">
                    ${" "}
                  </span>
                ) : null}
                {line.some((t) => t.value) ? (
                  line.map((t, j) =>
                    t.tone ? (
                      <span key={j} className={t.tone}>
                        {t.value}
                      </span>
                    ) : (
                      t.value
                    ),
                  )
                ) : (
                  " "
                )}
              </span>
            ))}
          </code>
        </pre>
        {!title && !oneLine && copyButton ? <div className="pt-1 pr-1">{copyButton}</div> : null}
        {oneLine ? copyButton : null}
      </div>
    </div>
  );
}
