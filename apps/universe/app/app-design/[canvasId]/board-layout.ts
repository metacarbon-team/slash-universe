// Where everything sits on a canvas's board, worked out from the version's layout (pages, their
// topics and sections) and the flows its frames found. The board shows one page. One row per topic:
// the Prototype on the left, then its Flow sections in one column, each a row of step frames. Nodes
// are placed here, never dragged. On a components page each topic is a spec page (spec-node.tsx),
// 1080 wide at its real size and as tall as what's in it, and the pages are a tree, left to right.
//
// A topic with directions has a row per direction, one under another, each with its own Prototype
// and flows. A lane on the left starts each row with the direction's letter, title and what's
// different about it, and a rail joins the letters, so the rows read as one topic.

import type { Edge, Node } from "@xyflow/react";
import { CANVAS_SPEC_ANCHOR, CANVAS_SPEC_WIDTH } from "@slash-universe/internal-app";
import { nodeIds, type BoardModel, type DirectionModel, type PageModel, type PrototypeModel, type RowModel, type SectionModel, type StepModel, type TopicModel } from "@/lib/board-model";
import type { FrameKey, SpecPartKey } from "@/lib/frame-keys";

export {
  boardModel,
  type BoardModel,
  type DirectionModel,
  type Flows,
  type PageModel,
  type PrototypeModel,
  type RowModel,
  type SectionModel,
  type StepModel,
  type TopicModel,
} from "@/lib/board-model";

/** A screen's frame: a 1440 by 900 page drawn at 256 wide; zoom in to see it whole. */
export const FRAME = { width: 256, height: 160 };
const CHIP = 24;
const CHIP_GAP = 8;
const CAPTION = 16;
const CAPTION_GAP = 8;
const CONTROLS = 24;
const STEP_GAP = 32;
const COLUMN_GAP = 80;
const SECTION_GAP = 36;
const HEADER = 24;
/** A title with its note under it, at board size: 24 for the title, 4, two 20px lines of note. */
const HEADER_NOTE = 68;
const HEADER_GAP = 20;
const TOPIC_GAP = 88;
/** Between a component's spec page and the next one; its parts' pages sit a step lower than its own. */
const SPEC_GAP = 160;
const SPEC_STEP = 192;
/** Between one whole component's tree and the next one under it, a variant's say. */
const SPEC_TREE_GAP = 320;
/** Between a variant's lane and its first page. */
const SPEC_LANE_GAP = 80;
/** About how tall a spec page is, until it's measured. */
const SPEC_HEIGHT = 2000;
/** A direction's lane: its letter, title and note, then a gap before its frames. */
const LANE = 220;
const LANE_GAP = 40;
const DIRECTION_GAP = 64;

type Box = { width: number; height: number };

// ---- Nodes and edges ---------------------------------------------------------------------

export type TopicNode = Node<{ title: string; note?: string }, "topic">;
/** A component's spec page. */
export type SpecNode = Node<{ topic: TopicModel }, "spec">;
/** `rail`: how far down the line to the next direction's letter runs, from this one's top; null for the last. */
export type DirectionNode = Node<{ direction: DirectionModel; rail: number | null }, "direction">;
export type PrototypeNode = Node<{ topic: string; prototype: PrototypeModel }, "prototype">;
export type SectionNode = Node<{ section: SectionModel }, "section">;
export type StepNode = Node<{ topic: string; section: SectionModel; step: StepModel; prototype: PrototypeModel | null }, "step">;
export type WaitingNode = Node<{ text: string }, "waiting">;
export type BoardNode = SpecNode | TopicNode | DirectionNode | PrototypeNode | SectionNode | StepNode | WaitingNode;
/** prototype: its frame key; home: the flow it plays from the top; flow: the section's. */
export type ConnectorEdge = Edge<{ prototype: FrameKey; home: string; flow: string }, "connector">;
/** On a components page's tree: from a component's spec page to one of its parts'. */
export type BranchEdge = Edge<{ from: { x: number; y: number }; to: { x: number; y: number } }, "branch">;
export type BoardEdge = ConnectorEdge | BranchEdge;

/** Where a frame's middle is, from the top of its node: edges meet frames there. */
export const HANDLE_TOP = {
  prototype: CHIP + CHIP_GAP + FRAME.height / 2,
  step: FRAME.height / 2,
  waiting: 12,
};

export const SIZES = { chip: CHIP, chipGap: CHIP_GAP, caption: CAPTION, captionGap: CAPTION_GAP, controls: CONTROLS, stepGap: STEP_GAP };

/** A frame's screen on the board, in board units: what its comment pins are placed on. */
export type FrameBox = Box & { nodeId: string; frameKey: FrameKey; x: number; y: number };

/**
 * Where each frame's screen is: a step's at the top of its node, a Prototype's under its label. A
 * spec page is as tall as what's in it, so it draws its own pins (SpecComments).
 */
export function frameBoxes(nodes: BoardNode[]): FrameBox[] {
  return nodes.flatMap((n) => {
    if (n.type === "step") return [{ nodeId: n.id, frameKey: n.data.step.frameKey, ...n.position, ...FRAME }];
    if (n.type === "prototype") return [{ nodeId: n.id, frameKey: n.data.prototype.frameKey, x: n.position.x, y: n.position.y + CHIP + CHIP_GAP, ...FRAME }];
    return [];
  });
}

/** The page the board shows: the one asked for, or the first. */
export function shownPage(model: BoardModel, key: string | null): PageModel | null {
  return model.pages.find((p) => p.key === key) ?? model.pages[0] ?? null;
}

const rowWidth = (section: SectionModel) => Math.max(FRAME.width, section.steps.length * (FRAME.width + STEP_GAP) - STEP_GAP);

/** How wide a row is: its Prototype, then its widest flow. */
function widthOf(row: RowModel) {
  const left = row.prototype ? FRAME.width + COLUMN_GAP : 0;
  return left + Math.max(FRAME.width, ...row.sections.map(rowWidth));
}

/** Places one row, its Prototype and Flow sections, from (x, y). Returns its height. */
function placeRow(model: BoardModel, topic: string, row: RowModel, x: number, y: number, nodes: BoardNode[], edges: ConnectorEdge[]): number {
  const left = x + (row.prototype ? FRAME.width + COLUMN_GAP : 0);

  let height = 0;
  if (row.prototype) {
    const h = CHIP + CHIP_GAP + FRAME.height + CAPTION_GAP + CONTROLS;
    nodes.push({ id: row.prototype.nodeId, type: "prototype", position: { x, y }, width: FRAME.width, height: h, data: { topic, prototype: row.prototype } });
    height = h;
  }

  let sy = y;
  for (const section of row.sections) {
    const stepWidth = FRAME.width + STEP_GAP;
    nodes.push({ id: section.nodeId, type: "section", position: { x: left, y: sy }, width: rowWidth(section), height: CHIP, selectable: false, data: { section } });
    const fy = sy + CHIP + CHIP_GAP;
    let target: string;
    if (section.steps.length) {
      for (const step of section.steps) {
        nodes.push({
          id: step.nodeId,
          type: "step",
          position: { x: left + step.index * stepWidth, y: fy },
          width: FRAME.width,
          height: FRAME.height + CAPTION_GAP + CAPTION,
          data: { topic, section, step, prototype: row.prototype },
        });
      }
      target = section.steps[0].nodeId;
      sy = fy + FRAME.height + CAPTION_GAP + CAPTION;
    } else {
      const id = nodeIds.waiting(topic, section.key);
      const text = !model.flowsKnown ? `The steps show once the Prototype has loaded ${section.file}.` : `${section.file} didn't load as a flow; the problems say why.`;
      nodes.push({ id, type: "waiting", position: { x: left, y: fy }, width: FRAME.width * 2, height: CAPTION + 8, selectable: false, data: { text } });
      target = id;
      sy = fy + CAPTION + 8;
    }
    if (row.prototype) {
      edges.push({
        id: `connector:${row.prototype.frameKey}->${section.key}`,
        type: "connector",
        selectable: false,
        source: row.prototype.nodeId,
        sourceHandle: "out",
        target,
        targetHandle: "in",
        data: { prototype: row.prototype.frameKey, home: row.prototype.flow, flow: section.file },
      });
    }
    sy += SECTION_GAP;
  }
  height = Math.max(height, sy - y - (row.sections.length ? SECTION_GAP : 0));
  if (!row.prototype && !row.sections.length) height = CAPTION;
  return height;
}

/** Places a topic's heading and rows from (x, y). Returns how much room they take. */
function placeTopic(model: BoardModel, topic: TopicModel, x: number, y: number, nodes: BoardNode[], edges: ConnectorEdge[]): Box {
  const lane = topic.directions.length ? LANE + LANE_GAP : 0;
  const width = lane + Math.max(...topic.rows.map(widthOf));
  // Frames are what the select tool picks; titles and labels aren't. The title lines up with the
  // frames' left edge, past the directions' lane, and a note under it makes it taller.
  const header = topic.note ? HEADER_NOTE : HEADER;
  nodes.push({
    id: topic.nodeId,
    type: "topic",
    position: { x: x + lane, y },
    width: width - lane,
    height: header,
    selectable: false,
    data: { title: topic.title, note: topic.note },
  });
  let ry = y + header + HEADER_GAP;
  const lanes: DirectionNode[] = [];
  topic.rows.forEach((row, i) => {
    // A Prototype's frame sits under its 24px label: the letter lines up with the label.
    const height = placeRow(model, topic.key, row, x + lane, ry, nodes, edges);
    if (row.direction) {
      const node: DirectionNode = {
        id: row.direction.nodeId,
        type: "direction",
        position: { x, y: ry },
        width: LANE,
        height,
        selectable: false,
        data: { direction: row.direction, rail: null },
      };
      if (lanes.length) lanes[lanes.length - 1].data.rail = ry - lanes[lanes.length - 1].position.y;
      lanes.push(node);
      nodes.push(node);
    }
    ry += height + (i < topic.rows.length - 1 ? DIRECTION_GAP : 0);
  });
  return { width, height: ry - y };
}

/**
 * A components page as a tree, left to right: the whole component, then its parts to its right, one
 * step lower. A part's own parts come right after it, another step lower, before the next part. So
 * the lines run over the pages between, and each page can be as tall as it needs.
 *
 * Another whole component, or a variant of one, has a tree of its own under the one before, below
 * its longest page; `sizes` are the pages' measured ones. A lane on the left starts each variant
 * with its letter, title and what's different, and a rail joins one component's letters.
 */
function placeSpecs(topics: TopicModel[], sizes: SpecSizes): { nodes: (SpecNode | DirectionNode)[]; edges: BranchEdge[] } {
  const nodes: SpecNode[] = [];
  const lanes: DirectionNode[] = [];
  const edges: BranchEdge[] = [];
  const placed = new Set<string>();
  const left = topics.some((t) => t.variant && !t.parent) ? LANE + SPEC_LANE_GAP : 0;
  let x = left;
  let top = 0;
  let bottom = 0;
  const visit = (topic: TopicModel, depth: number): { x: number; y: number } => {
    const at = { x, y: top + depth * SPEC_STEP };
    bottom = Math.max(bottom, at.y + (sizes[nodeIds.spec(topic.key)]?.height ?? SPEC_HEIGHT));
    placed.add(topic.key);
    // No height: it's as tall as its content, and React Flow measures it.
    nodes.push({ id: nodeIds.spec(topic.key), type: "spec", position: at, width: CANVAS_SPEC_WIDTH, initialHeight: SPEC_HEIGHT, selectable: false, data: { topic } });
    x += CANVAS_SPEC_WIDTH + SPEC_GAP;
    const parts = topics.filter((t) => t.parent === topic.key);
    parts.forEach((part, i) => {
      if (placed.has(part.key)) return;
      const to = visit(part, depth + 1);
      edges.push({
        id: `branch:${topic.key}->${part.key}`,
        type: "branch",
        selectable: false,
        source: nodeIds.spec(topic.key),
        sourceHandle: "out",
        target: nodeIds.spec(part.key),
        targetHandle: "in",
        data: { from: { x: at.x + CANVAS_SPEC_WIDTH, y: at.y + CANVAS_SPEC_ANCHOR.out }, to: { x: to.x + CANVAS_SPEC_ANCHOR.in, y: to.y } },
      });
    });
    return at;
  };
  // Parents that loop have no root: what's left starts a tree of its own.
  for (const topic of [...topics.filter((t) => !t.parent), ...topics]) {
    if (placed.has(topic.key)) continue;
    if (nodes.length) top = bottom + SPEC_TREE_GAP;
    x = left;
    visit(topic, 0);
    if (!topic.variant) continue;
    // A's letter starts a new component's variants; B and C join the one above.
    const above = lanes.at(-1);
    if (above && topic.variant.mark !== "A") above.data.rail = top - above.position.y;
    lanes.push({ id: topic.variant.nodeId, type: "direction", position: { x: 0, y: top }, width: LANE, height: bottom - top, selectable: false, data: { direction: topic.variant, rail: null } });
  }
  return { nodes: [...nodes, ...lanes], edges };
}

/** The spec pages' sizes, measured on the board, by node id. */
export type SpecSizes = Record<string, { width: number; height: number }>;

export function boardElements(model: BoardModel, page: PageModel | null, sizes: SpecSizes): { nodes: BoardNode[]; edges: BoardEdge[] } {
  const nodes: BoardNode[] = [];
  const edges: BoardEdge[] = [];
  const topics = page?.topics ?? [];

  if (page?.kind === "components") return placeSpecs(topics, sizes);

  let y = 0;
  for (const topic of topics) {
    y += placeTopic(model, topic, 0, y, nodes, edges as ConnectorEdge[]).height + TOPIC_GAP;
  }
  return { nodes, edges };
}

/** What a layer stands for, to zoom to: nodes, or on a components page parts of a spec page. */
export function layerNodes(model: BoardModel, layer: { topic: string; direction?: string; section?: string; step?: string; part?: SpecPartKey }): string[] {
  const topic = model.topics.find((t) => t.key === layer.topic);
  if (!topic) return [];
  if (topic.kind === "components") {
    if (layer.part) return [nodeIds.specPart(topic.key, layer.part)];
    // With directions, each has a row of its own in the playground and in the states.
    const place = (row: RowModel | undefined, part: "playground" | "states") => [row?.direction ? nodeIds.specWay(topic.key, part, row.direction.key) : nodeIds.specPart(topic.key, part)];
    if (layer.section) {
      const row = topic.rows.find((r) => r.prototype?.key === layer.section || r.sections.some((s) => s.key === layer.section));
      if (row?.prototype?.key === layer.section) return place(row, "playground");
      const section = row?.sections.find((s) => s.key === layer.section);
      // Before its flow has loaded there's no list to go to, only the section.
      if (!section?.steps.length) return place(row, "states");
      const step = section.steps.find((s) => s.key === layer.step);
      return [step ? nodeIds.specState(step.frameKey) : section.nodeId];
    }
    // A direction's playground, where it's told apart; its states when it has none.
    const way = layer.direction ? topic.rows.find((r) => r.direction?.key === layer.direction) : undefined;
    if (way) return place(way, way.prototype ? "playground" : "states");
    return [nodeIds.spec(topic.key)];
  }
  const rowNodes = (row: RowModel) => [
    ...(row.direction ? [row.direction.nodeId] : []),
    ...(row.prototype ? [row.prototype.nodeId] : []),
    ...row.sections.flatMap((s) => [s.nodeId, ...s.steps.map((st) => st.nodeId)]),
  ];
  if (layer.direction) {
    const row = topic.rows.find((r) => r.direction?.key === layer.direction);
    return row ? rowNodes(row) : [];
  }
  if (!layer.section) return [topic.nodeId, ...topic.rows.flatMap(rowNodes)];
  const proto = topic.prototypes.find((p) => p.key === layer.section);
  if (proto) return [proto.nodeId];
  const section = topic.sections.find((s) => s.key === layer.section);
  if (!section) return [];
  if (layer.step) return section.steps.filter((s) => s.key === layer.step).map((s) => s.nodeId);
  return [section.nodeId, ...section.steps.map((s) => s.nodeId)];
}
