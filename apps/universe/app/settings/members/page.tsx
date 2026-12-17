// Members: everyone with access to Slash Universe, the people who signed up and
// are waiting for it, and the invitations nobody has accepted yet. An Admin
// changes roles, approves or declines people, invites them and removes access
// here; the actions check the role again before each change.

import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { listInvitations, listMembers, listWaiting, type Member, type PendingInvitation, type WaitingPerson } from "@/lib/members";
import { MembersView, type MemberRow } from "./members-view";

export const metadata: Metadata = { title: "Members · Settings" };

/** The moment, for sorting and for the browser to say; Clerk keeps activity to the day. */
function day(at: number) {
  return { at, iso: new Date(at).toISOString() };
}

export default async function MembersPage() {
  const viewer = await requireRole("admin");
  const [members, waiting, invitations] = await Promise.all([listMembers(), listWaiting(), listInvitations()]);
  return <MembersView rows={toRows(viewer.userId, members, waiting, invitations)} />;
}

/** Plain rows for the table; the browser says the dates. */
function toRows(viewerId: string, members: Member[], waiting: WaitingPerson[], invitations: PendingInvitation[]): MemberRow[] {
  return [
    ...members.map((member) => ({
      kind: "member" as const,
      id: member.id,
      name: member.name,
      email: member.email,
      imageUrl: member.imageUrl,
      role: member.role,
      date: member.lastActiveAt ? day(member.lastActiveAt) : null,
      you: member.id === viewerId,
    })),
    ...waiting.map((person) => ({
      kind: "waiting" as const,
      id: person.id,
      name: person.name,
      email: person.email,
      imageUrl: person.imageUrl,
      role: null,
      date: day(person.signedUpAt),
      you: false,
    })),
    ...invitations.map((invitation) => ({
      kind: "invitation" as const,
      id: invitation.id,
      name: invitation.email,
      email: invitation.email,
      imageUrl: null,
      role: invitation.role,
      date: day(invitation.createdAt),
      you: false,
    })),
  ];
}
