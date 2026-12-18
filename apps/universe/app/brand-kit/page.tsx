// The brand kit's overview, the space's first page: what the brand stands for, and its sections.

import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { OverviewPage } from "./_kit/overview-page";

export const metadata: Metadata = { title: "Overview · Brand kit" };

export default async function BrandKitOverview() {
  await requireUser();
  return <OverviewPage />;
}
