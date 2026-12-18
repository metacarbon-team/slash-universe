// A brand kit page: its header, then content that scrolls under it, kept to a reading width.

import type { ReactNode } from "react";
import { PageHeader } from "@slash-universe/internal-app";

export function KitPage({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <>
      <PageHeader title={title} className="border-b border-divider-primary" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-240 flex-col gap-12 px-8 pt-8 pb-24">
          {intro ? <div className="flex max-w-170 flex-col gap-2 text-body-14 text-secondary">{intro}</div> : null}
          {children}
        </div>
      </div>
    </>
  );
}

/** A titled part of a page, with a line or two under the title. */
export function KitSection({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading-18-semibold">{title}</h2>
        {description ? <p className="max-w-170 text-body-14 text-secondary">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
