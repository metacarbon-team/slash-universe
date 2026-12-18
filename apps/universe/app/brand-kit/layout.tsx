// The Brand kit space, in the app shell: the space switcher, the kit's
// sections, and the account box. Inter loads for the Typography page's samples.

import "@slash-universe/slash-app/fonts.css";
import { AppShell, TooltipProvider } from "@slash-universe/internal-app";
import { AccountMenu } from "@/components/account-menu";
import { requireUser } from "@/lib/auth";
import { getPerson } from "@/lib/people";
import { BrandKitSidebar } from "./_kit/sidebar";

export default async function BrandKitLayout({ children }: LayoutProps<"/brand-kit">) {
  const viewer = await requireUser();
  const person = await getPerson(viewer.userId);
  return (
    <TooltipProvider>
      <AppShell
        sidebar={
          <BrandKitSidebar
            account={<AccountMenu person={person ?? { name: "Signed in", email: null, imageUrl: null }} role={viewer.role} />}
          />
        }
      >
        {children}
      </AppShell>
    </TooltipProvider>
  );
}
