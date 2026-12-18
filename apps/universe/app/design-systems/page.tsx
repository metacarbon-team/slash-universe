// The design systems space has no page of its own: it opens on the Slash app system.

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function DesignSystems() {
  await requireUser();
  redirect("/design-systems/slash-app");
}
