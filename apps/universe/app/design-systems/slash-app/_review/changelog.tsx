// Slash app's changelog, from the shared changelog of the design system space.

import { changelog } from "@slash-universe/slash-app/data";
import { makeChangelog } from "../../_review/changelog";
import { review } from "./entry";

export const { RELEASES, historyFor, ReleaseSection, History } = makeChangelog(review, changelog);
