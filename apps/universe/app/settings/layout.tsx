// Settings, in the app shell: a back arrow to the app and settings' own nav in
// the sidebar, the account box at its foot. Admins only for now: Members is
// all there is. Opened from the account menu.

import { AppShell, NavItem, NavSection, Sidebar, ToastProvider, TooltipProvider } from "@slash-universe/internal-app";
import { ArrowLeft, Users } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";
import { requireRole } from "@/lib/auth";
import { listMembers } from "@/lib/members";
import { getPerson } from "@/lib/people";

export default async function SettingsLayout({ children }: LayoutProps<"/settings">) {
  const viewer = await requireRole("admin");
  const [person, members] = await Promise.all([getPerson(viewer.userId), listMembers()]);
  return (
    <TooltipProvider>
      <ToastProvider>
        <AppShell
          sidebar={
            <Sidebar
              label="Settings"
              header={
                <NavItem render={<Link href="/app-design" />} icon={<ArrowLeft />} aria-label="Leave settings" className="flex-1">
                  Settings
                </NavItem>
              }
              footer={<AccountMenu person={person ?? { name: "Signed in", email: null, imageUrl: null }} role={viewer.role} />}
            >
              <NavSection label="Workspace">
                <NavItem icon={<Users />} render={<Link href="/settings/members" />} count={members.length} active>
                  Members
                </NavItem>
              </NavSection>
            </Sidebar>
          }
        >
          {children}
        </AppShell>
      </ToastProvider>
    </TooltipProvider>
  );
}
