// What's on a version's board, by key: its pages, each page's topics, each topic's Prototype and
// Flow sections, and a frame per flow step. Worked out from the version's layout (lib/structure.ts)
// and the flows its frames found. The canvas lays out one page at a time
// (app/app-design/[canvasId]/board-layout.ts); comments use the whole model to find a thread's
// frame on any page, or to say it's gone from a version.
//
// On a page of screens a frame is a browser window. On a page of components a topic is one
// component, shown as one spec page: its Prototype is the component's playground, its Flow sections
// its states, one drawn at a time, and its spec says what it's made of, measures and does. Each
// frame is the size its section sets.

// A components page can be a tree: a topic that names a parent is a part of that topic's component.
// The topic carries its parent's key and the titles of the parts it sits in, outermost first; a
// parent that isn't on the page leaves the topic at the root.
//
// With directions, a topic is several ways of solving the same thing: a row each, lettered A, B, C,
// with its own Prototype and Flow sections. Without, it's one row. Section keys are unique across
// the topic either way, so frame keys don't name the direction.

import type { RenderReport, Structure, StructureTopic, TopicSpec } from "@/db/schema";
import { prototypeFrameKey, SPEC_PARTS, specFrameKey, stepFrameKey, type FrameKey, type SpecPartKey } from "./frame-keys";
import { componentFrame, DEFAULT_PAGE, pageId, pagesOf, type FrameSize, type PageKind } from "./structure";

export type Flows = RenderReport["flows"];
type Flow = Flows[number];

/** A component frame's size in px; null for a screen, which runs in a browser window. */
type Sized = { frame: FrameSize | null };

export type StepModel = { nodeId: string; frameKey: FrameKey; key: string; title: string; route: string; note?: string; index: number };
export type SectionModel = Sized & { nodeId: string; key: string; title: string; note?: string; file: string; flow: Flow | null; steps: StepModel[]; direction: string | null };
export type PrototypeModel = Sized & { nodeId: string; frameKey: FrameKey; key: string; title: string; flow: string; note?: string; direction: string | null };
/** One way of solving a topic, beside the others: its letter, A to F, and what's different about it. */
export type DirectionModel = { nodeId: string; key: string; title: string; note?: string; mark: string };
/** A row of a topic: a direction's, or the whole topic's when it has none. */
export type RowModel = { direction: DirectionModel | null; prototype: PrototypeModel | null; sections: SectionModel[] };
/** `prototypes` and `sections` are every row's, in order, for whatever looks across them. */
export type TopicModel = {
  nodeId: string;
  key: string;
  title: string;
  note?: string;
  page: string;
  kind: PageKind;
  /** On a components page's tree: the topic it's a part of, or null at the root. */
  parent: string | null;
  /** The titles of the topics it sits in, outermost first: empty at the root. */
  path: string[];
  /** On a components page, a whole component that's one of several variants: its letter, title and note. */
  variant: DirectionModel | null;
  /** On a components page: the component's blocks/ file, and the system component it's based on, if any. */
  block: string | null;
  base: string | null;
  /** On a components page: what its spec page says, empty until it's written. */
  spec: TopicSpec;
  rows: RowModel[];
  directions: DirectionModel[];
  prototypes: PrototypeModel[];
  sections: SectionModel[];
};
export type PageModel = { key: string; title: string; kind: PageKind; note?: string; id: string; topics: TopicModel[]; frames: number };
/** `topics` is every page's, in order, for whatever looks across pages. */
export type BoardModel = { pages: PageModel[]; topics: TopicModel[]; flowsKnown: boolean };

export const nodeIds = {
  topic: (topic: string) => `topic:${topic}`,
  prototype: (key: FrameKey) => `frame:${key}`,
  step: (key: FrameKey) => `frame:${key}`,
  section: (topic: string, section: string) => `section:${topic}/${section}`,
  direction: (topic: string, direction: string) => `direction:${topic}/${direction}`,
  variant: (topic: string) => `variant:${topic}`,
  /** A component's spec page: one node on the board, with its frames and sections inside. */
  spec: (topic: string) => `spec:${topic}`,
  specPart: (topic: string, part: SpecPartKey) => `frame:${specFrameKey(topic, part)}`,
  /** One direction's row in a spec page's playground or states. */
  specWay: (topic: string, part: "playground" | "states", direction: string) => `frame:${specFrameKey(topic, part)}/${direction}`,
  waiting: (topic: string, section: string) => `waiting:${topic}/${section}`,
};

/**
 * A components row's frames all take its tallest frame's height, keeping their own widths, so the
 * row lines up instead of stepping up and down. Each row keeps its own: a compact row isn't made as
 * tall as a big one beside it.
 */
function evenRow(row: RowModel): RowModel {
  const height = Math.max(0, ...[row.prototype?.frame, ...row.sections.map((s) => s.frame)].map((f) => f?.height ?? 0));
  if (!height) return row;
  const even = <T extends Sized>(item: T): T => (item.frame ? { ...item, frame: { ...item.frame, height } } : item);
  return { ...row, prototype: row.prototype ? even(row.prototype) : null, sections: row.sections.map(even) };
}

/** A direction's letter: A for the first. */
export const directionMark = (index: number) => String.fromCharCode(65 + index);

function topicModel(topic: StructureTopic, page: { key: string; kind: PageKind }, flows: Flows | null): TopicModel {
  const sized = (frame: FrameSize | undefined) => (page.kind === "components" ? componentFrame(frame) : null);
  const directions: DirectionModel[] = (topic.directions ?? []).map((d, i) => ({
    nodeId: nodeIds.direction(topic.key, d.key),
    key: d.key,
    title: d.title,
    note: d.note,
    mark: directionMark(i),
  }));
  const row = (direction: DirectionModel | null, sections: StructureTopic["sections"]): RowModel => {
    const proto = sections.find((s) => s.kind === "prototype");
    return {
      direction,
      prototype: proto
        ? {
            nodeId: nodeIds.prototype(prototypeFrameKey(topic.key, proto.key)),
            frameKey: prototypeFrameKey(topic.key, proto.key),
            key: proto.key,
            title: proto.title,
            flow: proto.flow,
            note: proto.note,
            frame: sized(proto.frame),
            direction: direction?.key ?? null,
          }
        : null,
      sections: sections
        .filter((s) => s.kind === "flow")
        .map((section) => {
          const flow = flows?.find((f) => f.file === section.flow) ?? null;
          return {
            nodeId: nodeIds.section(topic.key, section.key),
            key: section.key,
            title: section.title,
            note: section.note,
            file: section.flow,
            flow,
            frame: sized(section.frame),
            direction: direction?.key ?? null,
            steps: (flow?.steps ?? []).map((step, index) => {
              const frameKey = stepFrameKey(topic.key, section.key, step.key);
              return { nodeId: nodeIds.step(frameKey), frameKey, key: step.key, title: step.title, route: step.route, note: step.note, index };
            }),
          };
        }),
    };
  };
  const rows = (directions.length ? directions.map((d) => row(d, topic.sections.filter((s) => s.direction === d.key))) : [row(null, topic.sections)]).map(
    evenRow,
  );
  return {
    nodeId: nodeIds.topic(topic.key),
    key: topic.key,
    title: topic.title,
    note: topic.note,
    page: page.key,
    kind: page.kind,
    parent: null,
    path: [],
    variant: null,
    block: page.kind === "components" ? (topic.block ?? null) : null,
    base: page.kind === "components" ? (topic.base ?? null) : null,
    spec: page.kind === "components" ? (topic.spec ?? {}) : {},
    rows,
    directions,
    prototypes: rows.flatMap((r) => (r.prototype ? [r.prototype] : [])),
    sections: rows.flatMap((r) => r.sections),
  };
}

/** Each topic's parent and path, from the parents the layout names, and its spec's links to parts still on the page; only on a components page. */
function withTree(topics: TopicModel[], page: { kind: PageKind; topics: StructureTopic[] }): TopicModel[] {
  if (page.kind !== "components") return topics;
  const byKey = new Map(topics.map((t) => [t.key, t]));
  const parentOf = new Map(page.topics.map((t) => [t.key, t.parent && t.parent !== t.key && byKey.has(t.parent) ? t.parent : null]));
  // Variants: the first (no of) is A, then those naming it, in page order.
  const variants = new Map<string, DirectionModel>();
  const isRoot = (t: StructureTopic) => !!t.variant && !parentOf.get(t.key);
  for (const first of page.topics.filter((t) => isRoot(t) && !(t.variant!.of && byKey.has(t.variant!.of)))) {
    const members = [first, ...page.topics.filter((t) => isRoot(t) && t.key !== first.key && t.variant!.of === first.key)];
    members.forEach((t, i) => variants.set(t.key, { nodeId: nodeIds.variant(t.key), key: t.key, title: t.variant!.title, note: t.variant!.note, mark: directionMark(i) }));
  }
  return topics.map((topic) => {
    const path: string[] = [];
    const seen = new Set([topic.key]);
    for (let p = parentOf.get(topic.key) ?? null; p && !seen.has(p); p = parentOf.get(p) ?? null) {
      seen.add(p);
      path.unshift(byKey.get(p)!.title);
    }
    const parent = parentOf.get(topic.key) ?? null;
    const spec = topic.spec.parts ? { ...topic.spec, parts: topic.spec.parts.map((p) => (p.topic && !byKey.has(p.topic) ? { ...p, topic: undefined } : p)) } : topic.spec;
    return { ...topic, spec, parent, path, variant: parent ? null : (variants.get(topic.key) ?? null) };
  });
}

/** The row a section or Prototype is in, by its key. */
export function rowOf(topic: TopicModel, key: string): RowModel | null {
  return topic.rows.find((r) => r.prototype?.key === key || r.sections.some((s) => s.key === key)) ?? null;
}

/** The board's pages, topics, sections and frames. Without a layout yet, the first flow plays on its own. */
export function boardModel(structure: Structure, flows: Flows | null): BoardModel {
  const laid = pagesOf(structure);
  const source = laid.length
    ? laid
    : flows?.[0]
      ? [{ ...DEFAULT_PAGE, topics: [{ key: "prototype", title: "Prototype", sections: [{ key: "prototype", kind: "prototype" as const, title: "Prototype", flow: flows[0].file }] }] }]
      : [];
  const pages = source.map((page) => {
    const topics = withTree(page.topics.map((t) => topicModel(t, page, flows)), page);
    // A components page is counted by its components, a spec page each.
    const frames = page.kind === "components" ? topics.length : topics.reduce((n, t) => n + t.prototypes.length + t.sections.reduce((m, s) => m + s.steps.length, 0), 0);
    return { key: page.key, title: page.title, kind: page.kind, note: page.note, id: pageId(page), topics, frames };
  });
  return { flowsKnown: flows !== null, pages, topics: pages.flatMap((p) => p.topics) };
}

/**
 * A frame on the board: where it is, in words, like "Receipts › Submit a receipt › 2. Review", and
 * for short, like "Review", or "Prototype · Receipts" for a topic's Prototype. With more than one
 * page, the label starts with the page. `page` is the page it's on. `node` is the
 * board node it's in: itself, or on a components page the component's spec page.
 */
export type FrameInfo = { key: FrameKey; nodeId: string; node: string; label: string; short: string; kind: "prototype" | "step" | "spec"; page: string };

/** Every frame on the board, on every page, by key. */
export function boardFrames(model: BoardModel): Map<FrameKey, FrameInfo> {
  const frames = new Map<FrameKey, FrameInfo>();
  const several = model.pages.length > 1;
  for (const page of model.pages) {
    const at = several ? `${page.title} › ` : "";
    for (const topic of page.topics) {
      const inSpec = page.kind === "components" ? nodeIds.spec(topic.key) : null;
      if (inSpec) {
        for (const [part, title] of Object.entries(SPEC_PARTS) as [SpecPartKey, string][]) {
          const key = specFrameKey(topic.key, part);
          frames.set(key, { key, nodeId: nodeIds.specPart(topic.key, part), node: inSpec, label: `${at}${topic.title} › ${title}`, short: `${title} · ${topic.title}`, kind: "spec", page: page.key });
        }
      }
      for (const row of topic.rows) {
        // In a topic with directions, a frame says which: "Chat shell › B. Bottom left › Prototype".
        const way = row.direction ? `${row.direction.mark}. ${row.direction.title} › ` : "";
        const wayShort = row.direction ? ` · ${row.direction.mark}` : "";
        if (row.prototype) {
          const p = row.prototype;
          // A component's Prototype is its spec page's playground, whatever its section is called.
          const title = inSpec ? SPEC_PARTS.playground : p.title;
          frames.set(p.frameKey, { key: p.frameKey, nodeId: p.nodeId, node: inSpec ?? p.nodeId, label: `${at}${topic.title} › ${way}${title}`, short: `${title} · ${topic.title}${wayShort}`, kind: "prototype", page: page.key });
        }
        for (const section of row.sections) {
          for (const step of section.steps) {
            frames.set(step.frameKey, {
              key: step.frameKey,
              nodeId: step.nodeId,
              node: inSpec ?? step.nodeId,
              label: `${at}${topic.title} › ${way}${section.title} › ${step.index + 1}. ${step.title}`,
              short: `${step.title}${wayShort}`,
              kind: "step",
              page: page.key,
            });
          }
        }
      }
    }
  }
  return frames;
}

/** The states a spec page shows one at a time: a component's, or one direction's when it has several. */
export const statesId = (topic: string, direction: string | null) => (direction ? `${topic}#${direction}` : topic);

/** The list of states a frame is in, by statesId, or null when it isn't a component's state. */
export function statesOf(model: BoardModel, key: FrameKey): string | null {
  const [topicKey, sectionKey, step] = key.split("/");
  const topic = step === undefined ? undefined : model.topics.find((t) => t.key === topicKey && t.kind === "components");
  const section = topic?.sections.find((s) => s.key === sectionKey);
  return topic && section ? statesId(topic.key, section.direction) : null;
}

/**
 * The page a thread on the board shows on, from the page id it was saved with: the first page when it
 * was saved without one, or null when this version doesn't have its page any more.
 */
export function boardThreadPage(model: BoardModel, page: string | null): PageModel | null {
  if (page === null) return model.pages[0] ?? null;
  return model.pages.find((p) => p.id === page) ?? null;
}

/** A frame's size in px: a component's own, or the screen window the comment pins were placed on. */
export function frameSizeOf(model: BoardModel, key: FrameKey): FrameSize | null {
  const [topicKey, sectionKey] = key.split("/");
  const topic = model.topics.find((t) => t.key === topicKey);
  if (!topic) return null;
  const proto = topic.prototypes.find((p) => p.key === sectionKey);
  if (proto) return proto.frame;
  return topic.sections.find((s) => s.key === sectionKey)?.frame ?? null;
}

/**
 * Whether a frame key is on the board: "here", "removed", or "unknown" for a step in a flow whose
 * steps the frames haven't reported yet.
 */
export function framePresence(model: BoardModel, frames: Map<FrameKey, FrameInfo>, key: FrameKey): "here" | "removed" | "unknown" {
  if (frames.has(key)) return "here";
  const [topicKey, sectionKey, step] = key.split("/");
  if (step === undefined) return "removed";
  const section = model.topics.find((t) => t.key === topicKey)?.sections.find((s) => s.key === sectionKey);
  return section && !section.flow ? "unknown" : "removed";
}
