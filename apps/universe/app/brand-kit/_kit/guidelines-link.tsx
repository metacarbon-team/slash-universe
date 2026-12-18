"use client";

// A link out to the brand guidelines in Figma, styled as a small button. A client component, since
// buttonStyles comes from a client module and can't be called while rendering on the server.

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { buttonStyles } from "@slash-universe/internal-app";

export function GuidelinesLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} target="_blank" rel="noreferrer" className={buttonStyles({ size: "sm" })}>
      {children}
      <ArrowUpRight />
    </Link>
  );
}
