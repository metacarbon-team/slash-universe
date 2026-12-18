// The brand kit's overview: for now, the way to Slash's brand guidelines in Figma, while the kit's
// own sections are built from them. Logo is the first.

import Link from "next/link";
import { ArrowUpRight, BookOpen } from "@phosphor-icons/react/dist/ssr";
import { Avatar, buttonStyles, PageHeader } from "@slash-universe/internal-app";
import { GUIDELINES, GUIDELINES_NOTE } from "./guidelines";

const TOPICS = ["Logo", "Typography", "Colors", "Illustrations", "Bank cards", "Media"];

export function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" className="border-b border-divider-primary" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-240 flex-col gap-10 px-8 pt-8 pb-24">
          <section className="flex items-start gap-4 rounded-lg bg-primary p-5 material-small">
            <Avatar icon={<BookOpen />} shape="square" size="lg" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 className="text-heading-16-medium">Brand guidelines</h2>
              <p className="text-body-14 text-secondary">{TOPICS.join(", ")}. A deck in Figma, on the Branding page of Slash Landing Page.</p>
              <p className="text-body-14 text-tertiary">{GUIDELINES_NOTE}</p>
            </div>
            <Link href={GUIDELINES.href} target="_blank" rel="noreferrer" className={buttonStyles({ size: "sm" })}>
              Open in Figma
              <ArrowUpRight />
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
