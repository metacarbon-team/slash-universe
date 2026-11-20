import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Slash Universe", template: "%s · Slash Universe" },
  description: "Where the team reviews running prototypes, one canvas per piece of work.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
