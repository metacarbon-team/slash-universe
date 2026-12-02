// Where someone signed in without a role lands: they see nothing of the app,
// only who to ask. No data here, so no role check; proxy.ts has made sure
// they're signed in, and anyone with a role goes home.

import { EmptyState } from "@slash-universe/internal-app";
import { LockSimple } from "@phosphor-icons/react/dist/ssr";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { lookUpRole } from "@/lib/auth";
import { parseRole, ROLE_NAMES, TEAM_DOMAINS, TEAM_ROLE } from "@/lib/roles";

export const metadata: Metadata = { title: "No access yet" };

export default async function NoAccessPage() {
  const { userId, sessionClaims, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();
  if (parseRole(sessionClaims?.role) ?? (await lookUpRole(userId))) redirect("/");
  return (
    <main className="flex h-dvh items-center justify-center bg-secondary text-primary">
      <EmptyState
        icon={<LockSimple />}
        title="You don't have a role yet"
        description={`People with a ${TEAM_DOMAINS.join(" or ")} email get in as a ${ROLE_NAMES[TEAM_ROLE]}. Sign in with your work email, or ask an Admin to give this account a role.`}
      >
        <SignOutButton />
      </EmptyState>
    </main>
  );
}
