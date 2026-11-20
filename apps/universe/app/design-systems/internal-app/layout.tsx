// The design system space, in the app shell: the sidebar lists the Internal
// app's foundations, components and patterns; each opens on its own page.

import { AppShell, TooltipProvider } from "@slash-universe/internal-app";
import { InlineScript } from "@/components/inline-script";
import { NAV } from "./_review/entry";
import { DesignSystemSidebar } from "./_review/sidebar";
import { applySavedTheme } from "./_review/theme";

export default function InternalAppLayout({ children }: LayoutProps<"/design-systems/internal-app">) {
  return (
    <>
      <InlineScript html={applySavedTheme} />
      <TooltipProvider>
        <AppShell sidebar={<DesignSystemSidebar nav={NAV} />}>{children}</AppShell>
      </TooltipProvider>
    </>
  );
}
