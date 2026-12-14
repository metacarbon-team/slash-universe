// A brand kit section's placeholder: its page header, and an empty state that
// says this part of the kit is coming.

import { EmptyState, PageHeader } from "@slash-universe/internal-app";
import type { Section } from "./sections";

export function SectionPage({ section }: { section: Section }) {
  const Icon = section.icon;
  return (
    <>
      <PageHeader title={section.name} />
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto">
        <EmptyState icon={<Icon />} title="Nothing here yet" description="This part of the brand kit is coming." />
      </div>
    </>
  );
}
