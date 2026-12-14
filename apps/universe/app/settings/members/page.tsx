// Members: everyone with access to Slash Universe, and the invitations nobody
// has accepted yet. An Admin changes roles, invites people and removes access
// here; the actions check the role again before each change.

import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { listInvitations, listMembers, type Member, type PendingInvitation } from "@/lib/members";
import { MembersView, type MemberRow } from "./members-view";

export const metadata: Metadata = { title: "Members · Settings" };

const DAY = 86_400_000;
const thisYear = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const otherYear = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Clerk keeps activity to the day, so the label is too: "Today", "Yesterday", "Dec 4". */
function day(at: number, now: number) {
  const ago = Math.floor(now / DAY) - Math.floor(at / DAY);
  const label =
    ago <= 0
      ? "Today"
      : ago === 1
        ? "Yesterday"
        : (new Date(at).getUTCFullYear() === new Date(now).getUTCFullYear() ? thisYear : otherYear).format(at);
  return { at, iso: new Date(at).toISOString(), label };
}

export default async function MembersPage() {
  const viewer = await requireRole("admin");
  const [members, invitations] = await Promise.all([listMembers(), listInvitations()]);
  return <MembersView rows={toRows(viewer.userId, members, invitations)} />;
}

/** Plain rows for the table, with dates said from the time of this request. */
function toRows(viewerId: string, members: Member[], invitations: PendingInvitation[]): MemberRow[] {
  const now = Date.now();
  return [
    ...members.map((member) => ({
      kind: "member" as const,
      id: member.id,
      name: member.name,
      email: member.email,
      imageUrl: member.imageUrl,
      role: member.role,
      date: member.lastActiveAt ? day(member.lastActiveAt, now) : null,
      you: member.id === viewerId,
    })),
    ...invitations.map((invitation) => ({
      kind: "invitation" as const,
      id: invitation.id,
      name: invitation.email,
      email: invitation.email,
      imageUrl: null,
      role: invitation.role,
      date: day(invitation.createdAt, now),
      you: false,
    })),
  ];
}
