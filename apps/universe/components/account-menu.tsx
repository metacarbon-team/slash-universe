// The account box at the foot of every space's sidebar: who is signed in, their
// role, whether their Claude is active, Connect Claude, Members for an Admin,
// and sign out. The layout looks the person up on the server and passes them
// in; this adds their Claude status. Sign-in itself is Clerk's hosted page.

import "server-only";
import { requireUser } from "@/lib/auth";
import { getClaudeStatus, type ClaudeStatus } from "@/lib/claude-status";
import type { Person } from "@/lib/people";
import type { Role } from "@/lib/roles";
import { AccountBoxMenu } from "./account-box-menu";

export async function AccountMenu({ person, role }: { person: Pick<Person, "name" | "email" | "imageUrl">; role: Role }) {
  const viewer = await requireUser();
  let claude: ClaudeStatus | null = null;
  try {
    claude = await getClaudeStatus(viewer.userId);
  } catch (error) {
    // The sidebar is on every page: a status that can't be read is left off, not an error.
    console.error("Couldn't read the Claude status", error);
  }
  return <AccountBoxMenu person={person} role={role} claude={claude} />;
}
