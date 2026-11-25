"use server";

// Signed links for a system's frame in the design system space: React, the system's latest
// published runtime and styles, and the icons the page's examples name.

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { systemFrameSource } from "@/lib/prototypes/frame";

export async function loadSystemFrame(system: string, icons: string[]) {
  await requireUser();
  return systemFrameSource(z.enum(["slash-app"]).parse(system), z.array(z.string().max(60)).max(200).parse(icons));
}
