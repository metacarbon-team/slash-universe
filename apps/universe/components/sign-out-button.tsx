"use client";

import { useClerk } from "@clerk/nextjs";
import { SignOut } from "@phosphor-icons/react";
import { Button } from "@slash-universe/internal-app";

export function SignOutButton() {
  const { signOut } = useClerk();
  return (
    <Button icon={<SignOut />} onClick={() => signOut({ redirectUrl: "/" })}>
      Sign out
    </Button>
  );
}
