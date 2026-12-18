// Every system's pages, for the system switchers: a switch keeps you on the same page when the
// other system has it. Read from each system's nav, on the server, so no manifest reaches the client.

import { NAV as INTERNAL_APP } from "../internal-app/_review/entry";
import { NAV as SLASH_APP } from "../slash-app/_review/entry";
import type { NavGroup } from "./review";

const hrefs = (nav: NavGroup[]) =>
  nav.flatMap((group) => group.items.map((item) => item.href));

export const SYSTEM_PAGES: Record<string, string[]> = {
  "internal-app": hrefs(INTERNAL_APP),
  "slash-app": hrefs(SLASH_APP),
};
