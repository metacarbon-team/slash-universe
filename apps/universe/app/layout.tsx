import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Slash Universe", template: "%s · Slash Universe" },
  description: "Where the team reviews running prototypes, one canvas per piece of work.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the review pages' theme script sets data-theme here before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
