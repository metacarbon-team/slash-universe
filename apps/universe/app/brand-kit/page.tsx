// The brand kit's overview, the space's first page. A placeholder for now.

import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { SectionPage } from "./_kit/section-page";
import { OVERVIEW } from "./_kit/sections";

export const metadata: Metadata = { title: "Overview · Brand kit" };

export default async function BrandKitOverview() {
  await requireUser();
  return <SectionPage section={OVERVIEW} />;
}
