import { redirect } from "next/navigation";
import { GROUPS, hrefFor } from "../_review/entry";

// Patterns have no page of their own yet: open the first one.
export default function Patterns() {
  redirect(hrefFor("patterns", GROUPS.patterns[0].id));
}
