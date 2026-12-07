"use client";

// The account box at the foot of every space's sidebar: who is signed in, their
// role, Members for an Admin, and sign out. The layout looks the person up on
// the server and passes them in; sign-in itself is Clerk's hosted page.

import { useClerk } from "@clerk/nextjs";
import { SignOut, Users } from "@phosphor-icons/react";
import { AccountBox, MenuItem, MenuSeparator } from "@slash-universe/internal-app";
import { useRouter } from "next/navigation";
import type { Person } from "@/lib/people";
import { ROLE_NAMES, type Role } from "@/lib/roles";

export function AccountMenu({ person, role }: { person: Pick<Person, "name" | "email" | "imageUrl">; role: Role }) {
  const { signOut } = useClerk();
  const router = useRouter();
  return (
    <AccountBox
      name={person.name}
      detail={person.email ?? undefined}
      src={person.imageUrl ?? undefined}
      summary={
        <dl className="grid grid-cols-[64px_1fr] gap-y-1 text-label-13">
          <dt className="text-tertiary">Role</dt>
          <dd>{ROLE_NAMES[role]}</dd>
        </dl>
      }
    >
      {/* Only an Admin can open settings; the page checks the role again on the server. */}
      {role === "admin" ? (
        <>
          <MenuItem icon={<Users />} meta="Settings" onClick={() => router.push("/settings/members")}>
            Members
          </MenuItem>
          <MenuSeparator />
        </>
      ) : null}
      <MenuItem icon={<SignOut />} onClick={() => signOut({ redirectUrl: "/" })}>
        Sign out
      </MenuItem>
    </AccountBox>
  );
}
