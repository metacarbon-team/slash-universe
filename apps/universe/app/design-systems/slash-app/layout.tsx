// Slash app in the design system space, in the same shell as Internal app: the sidebar lists Slash
// app's foundations, components and patterns, and each opens on its own page. The pages are
// Internal app; Slash app shows as data. Only its fonts load here, for the type samples.

import "@slash-universe/slash-app/fonts.css";
import { AppShell, TooltipProvider } from "@slash-universe/internal-app";
import { InlineScript } from "@/components/inline-script";
import { DesignSystemSidebar } from "../internal-app/_review/sidebar";
import { applySavedTheme } from "../internal-app/_review/theme";
import { NAV } from "./_review/entry";

export default function SlashAppLayout({ children }: LayoutProps<"/design-systems/slash-app">) {
  return (
    <>
      <InlineScript html={applySavedTheme} />
      <TooltipProvider>
        <AppShell sidebar={<DesignSystemSidebar nav={NAV} />}>{children}</AppShell>
      </TooltipProvider>
    </>
  );
}
