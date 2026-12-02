// The App design space, in the app shell: the space switcher, the space's
// views, and the account box.

import { AppShell, NavItem, NavSection, Sidebar, TooltipProvider } from "@slash-universe/internal-app";
import { ListBullets } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";
import { SpaceMenu } from "@/components/space-menu";
import { requireUser } from "@/lib/auth";
import { getPerson } from "@/lib/people";

export default async function AppDesignLayout({ children }: LayoutProps<"/app-design">) {
  const viewer = await requireUser();
  const person = await getPerson(viewer.userId);
  return (
    <TooltipProvider>
      <AppShell
        sidebar={
          <Sidebar
            label="App design"
            header={<SpaceMenu value="app-design" />}
            footer={<AccountMenu person={person ?? { name: "Signed in", email: null, imageUrl: null }} role={viewer.role} />}
          >
            <NavSection>
              <NavItem icon={<ListBullets />} render={<Link href="/app-design" />} active>
                All canvases
              </NavItem>
            </NavSection>
          </Sidebar>
        }
      >
        {children}
      </AppShell>
    </TooltipProvider>
  );
}
