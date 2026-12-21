// Slash app's review: its nav, page frame and entry parts, from the shared review of the design
// system space (../../_review/review.tsx), made for this system's entries. The pages read Slash app
// as data, from "@slash-universe/slash-app/data": its styles and components never load here.

import { manifest } from "@slash-universe/slash-app/data";
import { makeReview } from "../../_review/review";

/** Foundations in reading order; components and patterns alphabetically. */
const FOUNDATIONS = ["color", "border", "typography", "space", "inset", "size", "radius", "shadow", "motion", "icons"];

export const review = makeReview({ manifest, base: "/design-systems/slash-app", foundations: FOUNDATIONS });
export const { entries, byId, system, BASE, GROUPS, NAV, hrefFor, CHANGELOG_HREF, StatusMeta, VersionMeta, ReviewPage } = review;
