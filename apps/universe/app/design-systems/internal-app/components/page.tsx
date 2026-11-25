import { redirect } from "next/navigation";
import { GROUPS, hrefFor } from "../_review/entry";
import { requireUser } from "@/lib/auth";

// Components have no page of their own yet: open the first one.
export default async function Components() {
  await requireUser();
  redirect(hrefFor("components", GROUPS.components[0].id));
}
