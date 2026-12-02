// Slash app's overview: what the system is, its principles, and everything in it, by group.

import type { Metadata } from "next";
import Link from "next/link";
import { GROUP_NAME, Guidelines, KindLine, Part, Text, type Group } from "../_review/review";
import { GROUPS, hrefFor, ReviewPage, StatusMeta, system } from "./_review/entry";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Overview · Slash app" };

export default async function Overview() {
  await requireUser();
  const groups = (Object.keys(GROUPS) as Group[]).filter((g) => GROUPS[g].length);
  return (
    <ReviewPage title={system.name} meta={<StatusMeta entry={system} />}>
      <div className="flex flex-col gap-4">
        <KindLine entry={system} />
        <h2 className="text-heading-28-semibold">{system.name}</h2>
        <p className="max-w-170 text-body-16 text-secondary">
          <Text>{system.description}</Text>
        </p>
      </div>
      <Part id="principles" title="Principles">
        <Guidelines entry={system} />
      </Part>
      <Part id="contents" title="What's in it">
        <div className="grid grid-cols-3 gap-8">
          {groups.map((g) => (
            <div key={g} className="flex flex-col gap-1">
              <span className="pb-1 text-label-13-medium text-tertiary">
                {GROUP_NAME[g]} <span className="text-label-13">{GROUPS[g].length}</span>
              </span>
              {GROUPS[g].map((e) => (
                <Link key={e.id} href={hrefFor(g, e.id)} className="self-start text-label-14 text-secondary transition hover:text-primary">
                  {e.name}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </Part>
    </ReviewPage>
  );
}
