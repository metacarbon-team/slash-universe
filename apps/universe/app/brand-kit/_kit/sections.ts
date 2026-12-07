// The brand kit's sections, in sidebar order. Overview is the space's first
// page, at /brand-kit; every other section has its own page at
// /brand-kit/<slug>. All of them are placeholders for now.

import type { Icon } from "@phosphor-icons/react";
import { ChartBar, Hexagon, House, Palette, Presentation, Shapes, ShareNetwork, Smiley, TextAa } from "@phosphor-icons/react/dist/ssr";

export const BASE = "/brand-kit";

export type Section = { slug: string; name: string; icon: Icon; href: string };

const section = (slug: string, name: string, icon: Icon): Section => ({ slug, name, icon, href: `${BASE}/${slug}` });

export const OVERVIEW: Section = { slug: "overview", name: "Overview", icon: House, href: BASE };

export const SECTIONS: Section[] = [
  OVERVIEW,
  section("logo", "Logo", Hexagon),
  section("color", "Color", Palette),
  section("typography", "Typography", TextAa),
  section("motifs", "Motifs", Shapes),
  section("social", "Social", ShareNetwork),
  section("icons", "Icons", Smiley),
  section("data", "Data", ChartBar),
  section("pitch-deck", "Pitch deck", Presentation),
];
