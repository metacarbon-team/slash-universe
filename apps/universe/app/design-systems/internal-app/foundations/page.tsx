import { redirect } from "next/navigation";
import { GROUPS, hrefFor } from "../_review/entry";

// Foundations have no page of their own yet: open the first one.
export default function Foundations() {
  redirect(hrefFor("foundations", GROUPS.foundations[0].id));
}
