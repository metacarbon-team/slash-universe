import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GROUPS, system } from "../../_review/entry";
import { EntryPage } from "../../_review/entry-page";
import { requireUser } from "@/lib/auth";

export const dynamicParams = false;

export function generateStaticParams() {
  return GROUPS.patterns.map((e) => ({ id: e.id }));
}

const find = (id: string) => GROUPS.patterns.find((e) => e.id === id);

export async function generateMetadata({ params }: PageProps<"/design-systems/internal-app/patterns/[id]">): Promise<Metadata> {
  const entry = find((await params).id);
  return { title: entry ? `${entry.name} · ${system.name}` : system.name };
}

export default async function PatternPage({ params }: PageProps<"/design-systems/internal-app/patterns/[id]">) {
  await requireUser();
  const entry = find((await params).id);
  if (!entry) notFound();
  return <EntryPage entry={entry} group="patterns" />;
}
