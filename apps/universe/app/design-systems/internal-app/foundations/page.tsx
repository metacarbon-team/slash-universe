import { redirect } from "next/navigation";
import { GROUPS, hrefFor } from "../_review/entry";
import { requireUser } from "@/lib/auth";

// Foundations have no page of their own yet: open the first one.
export default async function Foundations() {
  await requireUser();
  redirect(hrefFor("foundations", GROUPS.foundations[0].id));
}
