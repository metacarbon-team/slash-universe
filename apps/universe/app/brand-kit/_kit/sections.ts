// The brand kit's sections, in sidebar order. Overview is the space's first
// page, at /brand-kit; every other section has its own page at
// /brand-kit/<slug>. Overview, Logo, Color and Typography are built from Slash's brand guidelines,
// Cards from the card lab, Twin from the Twin Figma files;
// the rest are placeholders for now. Under them, the
// showcase's labs, each at /brand-kit/showcase/<slug>, running in a frame.

import type { Icon } from "@phosphor-icons/react";
import {
  Aperture,
  Cards,
  ChartBar,
  CreditCard,
  Hexagon,
  House,
  Palette,
  Presentation,
  Shapes,
  ShareNetwork,
  Smiley,
  Sparkle,
  TextAa,
} from "@phosphor-icons/react/dist/ssr";

export const BASE = "/brand-kit";

export type Section = { slug: string; name: string; icon: Icon; href: string };

const section = (slug: string, name: string, icon: Icon): Section => ({ slug, name, icon, href: `${BASE}/${slug}` });

export const OVERVIEW: Section = { slug: "overview", name: "Overview", icon: House, href: BASE };

export const SECTIONS: Section[] = [
  OVERVIEW,
  section("logo", "Logo", Hexagon),
  section("color", "Color", Palette),
  section("typography", "Typography", TextAa),
  section("cards", "Cards", Cards),
  section("twin", "Twin", Sparkle),
  section("motifs", "Motifs", Shapes),
  section("social", "Social", ShareNetwork),
  section("icons", "Icons", Smiley),
  section("data", "Data", ChartBar),
  section("pitch-deck", "Pitch deck", Presentation),
];

/** A showcase lab: `file` is its page in apps/universe/showcase. */
export type Lab = Section & { file: string };

const lab = (slug: string, name: string, icon: Icon, file: string): Lab => ({ slug, name, icon, href: `${BASE}/showcase/${slug}`, file });

export const LABS: Lab[] = [
  lab("focus-lab", "Focus lab", Aperture, "frames/20-focus-lab.html"),
  lab("card-lab", "Card lab", CreditCard, "frames/21-card-lab.html"),
];
