// A canvas's layout, read the same way everywhere: pages, each with its topics, each topic with its
// sections. A version saved before pages had topics only; it reads as one page of screens.
//
// Topic keys are unique across the whole canvas, not just their page, so a frame's key
// (<topic>/<section>[/<step>]) doesn't change when its topic moves to another page, and comments
// keep their frames.

import type { Structure, StructurePage, StructureTopic } from "@/db/schema";

export type PageKind = StructurePage["kind"];
/** A component's window in px. With fill, the component fills it edge to edge, like a whole page. */
export type FrameSize = { width: number; height: number; fill?: boolean };

/** The page a canvas from before pages reads as, and the one topics_set fills when none is named. */
export const DEFAULT_PAGE = { key: "screens", title: "Screens", kind: "screens" as const };

/** A component's frame unless its section sets one: a window with room around a mid-sized component. */
export const COMPONENT_FRAME: FrameSize = { width: 480, height: 320 };
/** What a component's frame can be, in px. */
export const COMPONENT_FRAME_LIMITS = { min: { width: 160, height: 96 }, max: { width: 1440, height: 1200 } } as const;

/** The canvas's pages, in order. A layout from before pages is one page of screens. */
export function pagesOf(structure: Structure): StructurePage[] {
  if (structure.pages?.length) return structure.pages;
  if (structure.topics?.length) return [{ ...DEFAULT_PAGE, topics: structure.topics }];
  return [];
}

/** What a page's comments are saved with: the same through renames, and never another page's. */
export const pageId = (page: Pick<StructurePage, "key" | "id">) => page.id ?? page.key;

/** Every topic on every page, with its page. */
export function topicsOf(structure: Structure): { page: StructurePage; topic: StructureTopic }[] {
  return pagesOf(structure).flatMap((page) => page.topics.map((topic) => ({ page, topic })));
}

/** Whether the layout has anything on it yet. */
export function hasLayout(structure: Structure): boolean {
  return topicsOf(structure).length > 0;
}

/** The same layout, written with pages: what every write saves. */
export function withPages(structure: Structure, pages: StructurePage[]): Structure {
  const rest = { ...structure };
  delete rest.topics;
  return { ...rest, pages };
}

/** A component's frame size, kept inside its limits. */
export function componentFrame(size: FrameSize | undefined): FrameSize {
  const { min, max } = COMPONENT_FRAME_LIMITS;
  const s = size ?? COMPONENT_FRAME;
  return {
    width: Math.round(Math.min(max.width, Math.max(min.width, s.width))),
    height: Math.round(Math.min(max.height, Math.max(min.height, s.height))),
    ...(s.fill ? { fill: true } : {}),
  };
}
