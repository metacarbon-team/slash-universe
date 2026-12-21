import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Definitions, Files, Guidelines, KindLine, Part, Text } from "../../../_review/review";
import { History } from "../../_review/changelog";
import { GROUPS, ReviewPage, StatusMeta, system } from "../../_review/entry";
import { SlashExamples } from "../../_review/examples";
import { FoundationTokens } from "../specimens";
import { requireUser } from "@/lib/auth";

export const dynamicParams = false;

export function generateStaticParams() {
  return GROUPS.foundations.map((e) => ({ id: e.id }));
}

// Foundations shown in live frames, like how content sits in a container.
const EXAMPLES = new Set(["inset"]);
/** The version the frames load: the one these entries are. */
const VERSION = system.metadata?.version ?? "0.1.0";

const find = (id: string) => GROUPS.foundations.find((e) => e.id === id);

export async function generateMetadata({ params }: PageProps<"/design-systems/slash-app/foundations/[id]">): Promise<Metadata> {
  const entry = find((await params).id);
  return { title: entry ? `${entry.name} · ${system.name}` : system.name };
}

export default async function FoundationPage({ params }: PageProps<"/design-systems/slash-app/foundations/[id]">) {
  await requireUser();
  const entry = find((await params).id);
  if (!entry) notFound();
  return (
    <ReviewPage title={entry.name} group="foundations" meta={<StatusMeta entry={entry} />}>
      <div className="flex flex-col gap-4">
        <KindLine entry={entry} />
        <h2 className="text-heading-28-semibold">{entry.name}</h2>
        <p className="max-w-170 text-body-16 text-secondary">
          <Text>{entry.description}</Text>
        </p>
      </div>
      {/* How it's built, then what's in it, then how to use it. */}
      <Definitions entry={entry} />
      <FoundationTokens id={entry.id} />
      {EXAMPLES.has(entry.id) ? (
        <Part id="examples" title="Examples">
          <SlashExamples id={entry.id} version={VERSION} />
        </Part>
      ) : null}
      <Part id="guidelines" title="Guidelines">
        <Guidelines entry={entry} />
      </Part>
      <Part id="changelog" title="Changelog">
        <History entry={entry} />
      </Part>
      <Files entry={entry} />
    </ReviewPage>
  );
}
