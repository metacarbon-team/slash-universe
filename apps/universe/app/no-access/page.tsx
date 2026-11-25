// Where someone signed in without a role lands: they see nothing of the app,
// only who to ask. No data here, so no role check; proxy.ts has made sure
// they're signed in, and anyone with a role goes home.

import { EmptyState } from "@slash-universe/internal-app";
import { LockSimple } from "@phosphor-icons/react/dist/ssr";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { parseRole } from "@/lib/roles";

export const metadata: Metadata = { title: "No access yet" };

export default async function NoAccessPage() {
  const { userId, sessionClaims, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();
  if (parseRole(sessionClaims?.role)) redirect("/");
  return (
    <main className="flex h-dvh items-center justify-center bg-secondary text-primary">
      <EmptyState
        icon={<LockSimple />}
        title="You don't have a role yet"
        description="Slash Universe is invite-only, and each person gets a role: Reviewer, Builder or Admin. Ask an Admin to give you one, then sign in again."
      >
        <SignOutButton />
      </EmptyState>
    </main>
  );
}
