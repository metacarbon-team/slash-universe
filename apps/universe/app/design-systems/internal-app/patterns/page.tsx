import { redirect } from "next/navigation";
import { GROUPS, hrefFor } from "../_review/entry";
import { requireUser } from "@/lib/auth";

// Patterns have no page of their own yet: open the first one.
export default async function Patterns() {
  await requireUser();
  redirect(hrefFor("patterns", GROUPS.patterns[0].id));
}
