// A brand kit section, like Logo or Color. Logo, Color, Typography, Cards and Twin have their pages; the rest are
// placeholders for now. Overview
// lives at /brand-kit, so /brand-kit/overview goes there.

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { CardsPage } from "../_kit/cards-page";
import { ColorPage } from "../_kit/color-page";
import { LogoPage } from "../_kit/logo-page";
import { SectionPage } from "../_kit/section-page";
import { TwinPage } from "../_kit/twin-page";
import { TypographyPage } from "../_kit/typography-page";
import { BASE, OVERVIEW, SECTIONS } from "../_kit/sections";

export const dynamicParams = false;

export function generateStaticParams() {
  return SECTIONS.map((s) => ({ section: s.slug }));
}

const find = (slug: string) => SECTIONS.find((s) => s.slug === slug);

export async function generateMetadata({ params }: PageProps<"/brand-kit/[section]">): Promise<Metadata> {
  const section = find((await params).section);
  return { title: section ? `${section.name} · Brand kit` : "Brand kit" };
}

export default async function BrandKitSection({ params }: PageProps<"/brand-kit/[section]">) {
  await requireUser();
  const { section: slug } = await params;
  if (slug === OVERVIEW.slug) redirect(BASE);
  const section = find(slug);
  if (!section) notFound();
  if (section.slug === "logo") return <LogoPage />;
  if (section.slug === "color") return <ColorPage />;
  if (section.slug === "typography") return <TypographyPage />;
  if (section.slug === "cards") return <CardsPage />;
  if (section.slug === "twin") return <TwinPage />;
  return <SectionPage section={section} />;
}
