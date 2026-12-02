"use client";

// An inline script that runs during HTML parsing on a full page load, before
// paint. On the client it renders as text/plain, so React doesn't warn about a
// <script> in the tree and nothing runs twice. From the Next.js guide
// "Preventing flash before hydration".

export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
