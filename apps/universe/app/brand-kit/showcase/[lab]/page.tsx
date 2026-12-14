// A showcase lab, like the Card lab: the showcase's own page, running in a sandboxed frame under
// the page header. Its files come through a signed link this page makes once it has checked the role.

import { PageHeader } from "@slash-universe/internal-app";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { LABS } from "../../_kit/sections";
import { showcaseLink } from "../../_kit/showcase";

export const dynamicParams = false;

export function generateStaticParams() {
  return LABS.map((l) => ({ lab: l.slug }));
}

const find = (slug: string) => LABS.find((l) => l.slug === slug);

export async function generateMetadata({ params }: PageProps<"/brand-kit/showcase/[lab]">): Promise<Metadata> {
  const lab = find((await params).lab);
  return { title: lab ? `${lab.name} · Brand kit` : "Brand kit" };
}

export default async function ShowcaseLab({ params }: PageProps<"/brand-kit/showcase/[lab]">) {
  await requireUser();
  const lab = find((await params).lab);
  if (!lab) notFound();
  return (
    <>
      <PageHeader title={lab.name} />
      <iframe title={lab.name} src={showcaseLink(lab.file)} sandbox="allow-scripts" className="block min-h-0 w-full flex-1" />
    </>
  );
}
