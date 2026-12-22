// Internal app's review: its nav, page frame and entry parts, from the shared review of the design
// system space (../../_review/review.tsx), made for this system's entries.

import { manifest } from "@slash-universe/internal-app";
import { makeReview } from "../../_review/review";

export {
  Anatomy,
  exampleAnchor,
  Files,
  GROUP_NAME,
  Guidelines,
  KindLine,
  Meta,
  Part,
  SPEC_LANES,
  specTreeFor,
  Text,
  type Entry,
  type Group,
  type NavGroup,
} from "../../_review/review";

/** Foundations in reading order; components and patterns alphabetically, like the drafts. */
const FOUNDATIONS = ["color", "typography", "space", "size", "radius", "material", "motion", "icons"];

/** Canvas components in the order you meet them: what's on the board, then the chrome around it. */
const CANVAS = ["canvas-frame", "canvas-spec", "comments", "canvas-toolbar", "canvas-sidebar", "canvas-header", "page-list", "layers"];

export const review = makeReview({ manifest, base: "/design-systems/internal-app", foundations: FOUNDATIONS, canvas: CANVAS });
export const { entries, byId, system, BASE, GROUPS, CANVAS: CANVAS_ENTRIES, NAV, hrefFor, CHANGELOG_HREF, StatusMeta, VersionMeta, ReviewPage } = review;
