import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GROUPS, system } from "../../_review/entry";
import { EntryPage } from "../../_review/entry-page";
import { requireUser } from "@/lib/auth";

// A guide about building the system, like New component. Listed under Getting started.

export const dynamicParams = false;

export function generateStaticParams() {
  return GROUPS.guides.map((e) => ({ id: e.id }));
}

const find = (id: string) => GROUPS.guides.find((e) => e.id === id);

export async function generateMetadata({ params }: PageProps<"/design-systems/internal-app/guides/[id]">): Promise<Metadata> {
  const entry = find((await params).id);
  return { title: entry ? `${entry.name} · ${system.name}` : system.name };
}

export default async function GuidePage({ params }: PageProps<"/design-systems/internal-app/guides/[id]">) {
  await requireUser();
  const entry = find((await params).id);
  if (!entry) notFound();
  return <EntryPage entry={entry} group="guides" />;
}
