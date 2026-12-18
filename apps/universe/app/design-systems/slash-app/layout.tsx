// Slash app in the design system space, in the same shell as Internal app: the sidebar lists Slash
// app's foundations, components and patterns, and each opens on its own page. The pages are
// Internal app; Slash app shows as data. Only its fonts load here, for the type samples.

import "@slash-universe/slash-app/fonts.css";
import { AppShell, TooltipProvider } from "@slash-universe/internal-app";
import { AccountMenu } from "@/components/account-menu";
import { InlineScript } from "@/components/inline-script";
import { requireUser } from "@/lib/auth";
import { getPerson } from "@/lib/people";
import { SYSTEM_PAGES } from "../_review/system-pages";
import { SystemPagesProvider } from "../_review/system-switcher";
import { DesignSystemSidebar } from "../internal-app/_review/sidebar";
import { applySavedTheme } from "../internal-app/_review/theme";
import { NAV } from "./_review/entry";

export default async function SlashAppLayout({ children }: LayoutProps<"/design-systems/slash-app">) {
  const viewer = await requireUser();
  const person = await getPerson(viewer.userId);
  return (
    <>
      <InlineScript html={applySavedTheme} />
      <SystemPagesProvider pages={SYSTEM_PAGES}>
        <TooltipProvider>
          <AppShell
            sidebar={
              <DesignSystemSidebar
                nav={NAV}
                account={<AccountMenu person={person ?? { name: "Signed in", email: null, imageUrl: null }} role={viewer.role} />}
              />
            }
          >
            {children}
          </AppShell>
        </TooltipProvider>
      </SystemPagesProvider>
    </>
  );
}
