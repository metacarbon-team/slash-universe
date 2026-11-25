"use client";

// The account box at the foot of every space's sidebar: who is signed in, their
// role, and sign out. The layout looks the person up on the server and passes
// them in; sign-in itself is Clerk's hosted page.

import { useClerk } from "@clerk/nextjs";
import { SignOut } from "@phosphor-icons/react";
import { AccountBox, MenuItem } from "@slash-universe/internal-app";
import type { Person } from "@/lib/people";
import { ROLE_NAMES, type Role } from "@/lib/roles";

export function AccountMenu({ person, role }: { person: Pick<Person, "name" | "email" | "imageUrl">; role: Role }) {
  const { signOut } = useClerk();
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
      <MenuItem icon={<SignOut />} onClick={() => signOut({ redirectUrl: "/" })}>
        Sign out
      </MenuItem>
    </AccountBox>
  );
}
