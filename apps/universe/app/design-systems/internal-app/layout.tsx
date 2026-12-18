// The design system space, in the app shell: the sidebar lists the Internal
// app's foundations, components and patterns; each opens on its own page.

import { AppShell, TooltipProvider } from "@slash-universe/internal-app";
import { AccountMenu } from "@/components/account-menu";
import { InlineScript } from "@/components/inline-script";
import { requireUser } from "@/lib/auth";
import { getPerson } from "@/lib/people";
import { SYSTEM_PAGES } from "../_review/system-pages";
import { SystemPagesProvider } from "../_review/system-switcher";
import { NAV } from "./_review/entry";
import { DesignSystemSidebar } from "./_review/sidebar";
import { applySavedTheme } from "./_review/theme";

export default async function InternalAppLayout({ children }: LayoutProps<"/design-systems/internal-app">) {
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
