// Internal app's changelog, from the shared changelog of the design system space
// (../../_review/changelog.tsx), made for this system.

import { changelog } from "@slash-universe/internal-app";
import { makeChangelog } from "../../_review/changelog";
import { review } from "./entry";

export type { ReleaseView } from "../../_review/changelog";

export const { RELEASES, historyFor, ReleaseSection, History } = makeChangelog(review, changelog);
