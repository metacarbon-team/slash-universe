import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { AppRouterProvider } from "@/components/app-router-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Slash Universe", template: "%s · Slash Universe" },
  description: "Where the team reviews running prototypes, one canvas per piece of work.",
};

// The document only: no data, so no role check here. Each space's layout and
// page checks the role (lib/auth.ts). Sign-in is Clerk's hosted page.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the review pages' theme script sets data-theme here before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <body>
        <ClerkProvider>
          <AppRouterProvider>{children}</AppRouterProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
