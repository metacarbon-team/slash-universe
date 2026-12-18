"use client";

// A value to copy, like a color's hex: shown in mono, and copied on click.

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { Button } from "@slash-universe/internal-app";

export function CopyValue({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      iconEnd={copied ? <Check /> : <Copy />}
      aria-label={`Copy ${label ?? value}`}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      <span className="text-mono-label-12">{value}</span>
    </Button>
  );
}
