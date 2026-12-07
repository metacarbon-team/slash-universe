// Settings opens on Members, its only page so far.

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";

export default async function SettingsPage() {
  await requireRole("admin");
  redirect("/settings/members");
}
