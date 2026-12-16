import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaygroundHeadings } from "@slash-universe/internal-app";
import { History } from "../../_review/changelog";
import { Files, GROUPS, Guidelines, KindLine, Part, ReviewPage, StatusMeta, system, Text } from "../../_review/entry";
import { FoundationExamples } from "../examples";
import { FoundationSpecimen, hasExamples, hasTokens, tokensAreSections } from "../specimen";
import { requireUser } from "@/lib/auth";

export const dynamicParams = false;

export function generateStaticParams() {
  return GROUPS.foundations.map((e) => ({ id: e.id }));
}

const find = (id: string) => GROUPS.foundations.find((e) => e.id === id);

export async function generateMetadata({ params }: PageProps<"/design-systems/internal-app/foundations/[id]">): Promise<Metadata> {
  const entry = find((await params).id);
  return { title: entry ? `${entry.name} · ${system.name}` : system.name };
}

export default async function FoundationPage({ params }: PageProps<"/design-systems/internal-app/foundations/[id]">) {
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
      {/* What's in it first, then what it looks like in use, then how to use it. */}
      {!hasTokens(entry.id) ? null : tokensAreSections(entry.id) ? (
        <FoundationSpecimen id={entry.id} />
      ) : (
        <Part id="tokens" title="Tokens">
          <FoundationSpecimen id={entry.id} />
        </Part>
      )}
      {/* Each example canvas is a section of its own, like a component page's (see PlaygroundHeadings). */}
      {hasExamples(entry.id) ? (
        <PlaygroundHeadings>
          <div className="contents [&>div.flex-col.gap-6]:contents">
            <FoundationExamples id={entry.id} />
          </div>
        </PlaygroundHeadings>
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
