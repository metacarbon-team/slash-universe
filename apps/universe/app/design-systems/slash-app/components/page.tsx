import { redirect } from "next/navigation";
import { GROUPS, hrefFor } from "../_review/entry";

// Components have no page of their own yet: open the first one.
export default function Components() {
  redirect(hrefFor("components", GROUPS.components[0].id));
}
