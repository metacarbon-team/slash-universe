// The Internal app's changelog: pending changes on top, then each release, newest first.

import type { Metadata } from "next";
import { ReleaseSection, RELEASES } from "../_review/changelog";
import { ReviewPage, system, VersionMeta } from "../_review/entry";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Changelog · Internal app" };

export default async function ChangelogPage() {
  await requireUser();
  return (
    <ReviewPage title="Changelog" meta={<VersionMeta />}>
      <div className="flex flex-col gap-4">
        <h2 className="text-heading-28-semibold">Changelog</h2>
        <p className="max-w-170 text-body-16 text-secondary">
          Every change to {system.name}, newest first. Each line names the entries it changed, and a major release lists what breaks first.
        </p>
      </div>
      {RELEASES.length ? (
        RELEASES.map((release) => <ReleaseSection key={release.id} release={release} />)
      ) : (
        <p className="text-body-14 text-secondary">Nothing has changed yet.</p>
      )}
    </ReviewPage>
  );
}
