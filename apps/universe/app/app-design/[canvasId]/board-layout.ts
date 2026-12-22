// Where everything sits on a canvas's board, worked out from the version's layout (pages, their
// topics and sections) and the flows its frames found. The board shows one page. One row per topic:
// the Prototype on the left, then its Flow sections in one column, each a row of step frames. On a
// components page the Prototype is the component's playground and the rows are its states, each
// frame the size its section sets. Nodes are placed here, never dragged.
//
// A topic with directions has a row per direction, one under another, each with its own Prototype
// and flows. A lane on the left starts each row with the direction's letter, title and what's
// different about it, and a rail joins the letters, so the rows read as one topic.

import type { Edge, Node } from "@xyflow/react";
import { nodeIds, type BoardModel, type DirectionModel, type PageModel, type PrototypeModel, type RowModel, type SectionModel, type StepModel, type TopicModel } from "@/lib/board-model";
import type { FrameKey } from "@/lib/frame-keys";
import type { FrameSize } from "@/lib/structure";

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
/**
 * A component's frame is drawn at half its real size: a 480 wide window is 240 on the board, about
 * as wide as a screen's frame, so the two kinds of page read alike at the same zoom.
 */
export const COMPONENT_SCALE = 0.5;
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
/** On a components page's tree: a path heading, one 20px line, and with a note 8px and two lines more. */
const TREE_HEADER = 20;
const TREE_HEADER_NOTE = 68;
/** A part's panel: its padding, the room between a panel and its parts', and between parts. */
const GROUP_PAD = 24;
const BRANCH_GAP = 160;
const PART_GAP = 80;
/** A direction's lane: its letter, title and note, then a gap before its frames. */
const LANE = 220;
const LANE_GAP = 40;
const DIRECTION_GAP = 64;

/** A frame's screen on the board: a screen's 256 by 160, or a component's window at half size. */
export type Box = { width: number; height: number };
export const boxFor = (frame: FrameSize | null): Box => (frame ? { width: Math.round(frame.width * COMPONENT_SCALE), height: Math.round(frame.height * COMPONENT_SCALE) } : FRAME);

// ---- Nodes and edges ---------------------------------------------------------------------

/** `path`: on a components page's tree, the titles of the parts it sits in; empty at the root. */
export type TopicNode = Node<{ title: string; note?: string; path?: string[]; base?: string }, "topic">;
/** A part's panel on a components page's tree, under its heading and frames. `handle`: how far down its playground's middle is, where arrows meet it. */
export type GroupNode = Node<{ topic: string; handle: number }, "part">;
/** `rail`: how far down the line to the next direction's letter runs, from this one's top; null for the last. */
export type DirectionNode = Node<{ direction: DirectionModel; rail: number | null }, "direction">;
export type PrototypeNode = Node<{ topic: string; prototype: PrototypeModel; box: Box }, "prototype">;
export type SectionNode = Node<{ section: SectionModel }, "section">;
export type StepNode = Node<{ topic: string; section: SectionModel; step: StepModel; prototype: PrototypeModel | null; box: Box }, "step">;
export type WaitingNode = Node<{ text: string }, "waiting">;
export type BoardNode = GroupNode | TopicNode | DirectionNode | PrototypeNode | SectionNode | StepNode | WaitingNode;
/** prototype: its frame key; home: the flow it plays from the top; flow: the section's. */
export type ConnectorEdge = Edge<{ prototype: FrameKey; home: string; flow: string }, "connector">;
/** On a components page's tree: from a part's panel to the panel of a part inside it. */
export type BranchEdge = Edge<Record<string, never>, "branch">;
export type BoardEdge = ConnectorEdge | BranchEdge;

/** Where a frame's middle is, from the top of its node: edges meet frames there. */
export const HANDLE_TOP = {
  prototype: (box: Box) => CHIP + CHIP_GAP + box.height / 2,
  step: (box: Box) => box.height / 2,
  waiting: 12,
};

/** Where a part's panel meets its arrows, from its top: level with its playground's middle, like a frame. */
function panelHandle(topic: TopicModel) {
  const header = topic.note ? TREE_HEADER_NOTE : TREE_HEADER;
  const proto = topic.rows[0]?.prototype;
  const middle = proto ? CHIP + CHIP_GAP + boxFor(proto.frame).height / 2 : CHIP + CHIP_GAP;
  return GROUP_PAD + header + HEADER_GAP + middle;
}

export const SIZES = { chip: CHIP, chipGap: CHIP_GAP, caption: CAPTION, captionGap: CAPTION_GAP, controls: CONTROLS, stepGap: STEP_GAP };

/** A frame's screen on the board, in board units: what its comment pins are placed on. */
export type FrameBox = Box & { nodeId: string; frameKey: FrameKey; x: number; y: number };

/** Where each frame's screen is: a step's at the top of its node, a Prototype's under its label. */
export function frameBoxes(nodes: BoardNode[]): FrameBox[] {
  return nodes.flatMap((n) => {
    if (n.type === "step") return [{ nodeId: n.id, frameKey: n.data.step.frameKey, ...n.position, ...n.data.box }];
    if (n.type === "prototype") return [{ nodeId: n.id, frameKey: n.data.prototype.frameKey, x: n.position.x, y: n.position.y + CHIP + CHIP_GAP, ...n.data.box }];
    return [];
  });
}

/** The page the board shows: the one asked for, or the first. */
export function shownPage(model: BoardModel, key: string | null): PageModel | null {
  return model.pages.find((p) => p.key === key) ?? model.pages[0] ?? null;
}

const rowWidth = (section: SectionModel) => {
  const box = boxFor(section.frame);
  return Math.max(box.width, section.steps.length * (box.width + STEP_GAP) - STEP_GAP);
};

/** How wide a row is: its Prototype, then its widest flow. */
function widthOf(row: RowModel) {
  const protoBox = row.prototype ? boxFor(row.prototype.frame) : null;
  const left = protoBox ? protoBox.width + COLUMN_GAP : 0;
  return left + Math.max(FRAME.width, ...row.sections.map(rowWidth));
}

/** Places one row, its Prototype and Flow sections, from (x, y). Returns its height. */
function placeRow(model: BoardModel, topic: string, row: RowModel, x: number, y: number, nodes: BoardNode[], edges: ConnectorEdge[]): number {
  const protoBox = row.prototype ? boxFor(row.prototype.frame) : null;
  const left = x + (protoBox ? protoBox.width + COLUMN_GAP : 0);

  let height = 0;
  if (row.prototype && protoBox) {
    const h = CHIP + CHIP_GAP + protoBox.height + CAPTION_GAP + CONTROLS;
    nodes.push({ id: row.prototype.nodeId, type: "prototype", position: { x, y }, width: protoBox.width, height: h, data: { topic, prototype: row.prototype, box: protoBox } });
    height = h;
  }

  let sy = y;
  for (const section of row.sections) {
    const box = boxFor(section.frame);
    const stepWidth = box.width + STEP_GAP;
    nodes.push({ id: section.nodeId, type: "section", position: { x: left, y: sy }, width: rowWidth(section), height: CHIP, selectable: false, data: { section } });
    const fy = sy + CHIP + CHIP_GAP;
    let target: string;
    if (section.steps.length) {
      for (const step of section.steps) {
        nodes.push({
          id: step.nodeId,
          type: "step",
          position: { x: left + step.index * stepWidth, y: fy },
          width: box.width,
          height: box.height + CAPTION_GAP + CAPTION,
          data: { topic, section, step, prototype: row.prototype, box },
        });
      }
      target = section.steps[0].nodeId;
      sy = fy + box.height + CAPTION_GAP + CAPTION;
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
function placeTopic(model: BoardModel, topic: TopicModel, x: number, y: number, nodes: BoardNode[], edges: ConnectorEdge[], tree: boolean): Box {
  const lane = topic.directions.length ? LANE + LANE_GAP : 0;
  const width = lane + Math.max(...topic.rows.map(widthOf));
  // Frames are what the select tool picks; titles and labels aren't. The title lines up with the
  // frames' left edge, past the directions' lane, and a note under it makes it taller. On a tree the
  // heading is a path, one 20px line, with the note 8px under it.
  const header = tree ? (topic.note ? TREE_HEADER_NOTE : TREE_HEADER) : topic.note ? HEADER_NOTE : HEADER;
  nodes.push({
    id: topic.nodeId,
    type: "topic",
    position: { x: x + lane, y },
    width: width - lane,
    height: header,
    selectable: false,
    data: { title: topic.title, note: topic.note, path: tree ? topic.path : undefined, base: topic.base ?? undefined },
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
 * A components page as a tree: the whole component, then the parts it's made of in a column to its
 * right, and theirs in the next column. A component with variants has a tree per variant, one under
 * another, each lettered in a lane on the left like a topic's directions. Each column is a stack of panels, one under another, each as
 * high as its parent allows and no lower, so a big part doesn't push its siblings down. Each part is
 * a panel with its heading, playground and states inside; a line runs from each panel to the panels
 * of its parts.
 */
function placeTree(model: BoardModel, topics: TopicModel[], groups: GroupNode[], nodes: BoardNode[], edges: BoardEdge[]) {
  const byKey = new Map(topics.map((t) => [t.key, t]));
  // A topic's depth: 0 at the root, and at the root too when its parents loop.
  const depthOf = new Map<string, number>();
  const depth = (t: TopicModel, seen = new Set<string>()): number => {
    if (depthOf.has(t.key)) return depthOf.get(t.key)!;
    const parent = t.parent ? byKey.get(t.parent) : undefined;
    const d = parent && !seen.has(parent.key) ? depth(parent, new Set([...seen, t.key])) + 1 : 0;
    depthOf.set(t.key, d);
    return d;
  };
  // Depth first, so each part comes right after its component and its siblings in order.
  const ordered: TopicModel[] = [];
  const visit = (t: TopicModel) => {
    if (ordered.includes(t)) return;
    ordered.push(t);
    topics.filter((c) => c.parent === t.key && depth(c) === depth(t) + 1).forEach(visit);
  };
  topics.filter((t) => depth(t) === 0).forEach(visit);

  const columns = Math.max(0, ...ordered.map((t) => depth(t))) + 1;
  const free = Array.from({ length: columns }, () => 0);
  const at = new Map<string, { y: number; box: Box; column: number }>();
  const placedColumn: { topic: TopicModel; y: number; inner: { nodes: BoardNode[]; edges: ConnectorEdge[]; box: Box } }[][] = Array.from({ length: columns }, () => []);
  for (const topic of ordered) {
    const column = depth(topic);
    // Laid out at the origin first, to know its size; moved into place below.
    const inner = { nodes: [] as BoardNode[], edges: [] as ConnectorEdge[], box: { width: 0, height: 0 } };
    inner.box = placeTopic(model, topic, GROUP_PAD, GROUP_PAD, inner.nodes, inner.edges, true);
    const box = { width: inner.box.width + GROUP_PAD * 2, height: inner.box.height + GROUP_PAD * 2 };
    const parentY = topic.parent && at.has(topic.parent) ? at.get(topic.parent)!.y : 0;
    // A new root starts below everything placed so far.
    const y = column === 0 ? Math.max(...free) : Math.max(free[column], parentY);
    at.set(topic.key, { y, box, column });
    free[column] = y + box.height + (column === 0 ? TOPIC_GAP : PART_GAP);
    placedColumn[column].push({ topic, y, inner });
  }
  // Variants of a whole component: a lane on the left starts each one's tree with its letter, title
  // and what's different, and a rail joins the letters of one component's variants.
  const variantRoots = ordered.filter((t) => t.variant && depth(t) === 0);
  const lane = variantRoots.length ? LANE + LANE_GAP : 0;
  let previous: DirectionNode | null = null;
  for (const topic of variantRoots) {
    const { y, box } = at.get(topic.key)!;
    const node: DirectionNode = { id: topic.variant!.nodeId, type: "direction", position: { x: 0, y }, width: LANE, height: box.height, selectable: false, data: { direction: topic.variant!, rail: null } };
    // A's letter starts a new component's variants; B and C join the one above.
    if (previous && topic.variant!.mark !== "A") previous.data.rail = y - previous.position.y;
    previous = node;
    nodes.push(node);
  }
  let x = lane;
  for (let c = 0; c < columns; c++) {
    const width = Math.max(0, ...placedColumn[c].map((p) => at.get(p.topic.key)!.box.width));
    for (const { topic, y, inner } of placedColumn[c]) {
      const { box } = at.get(topic.key)!;
      // Every panel in a column is as wide as the column: a line to a panel's parts leaves from the
      // column's right edge and bends in the gap, never over a wider panel below it.
      groups.push({ id: nodeIds.group(topic.key), type: "part", position: { x, y }, width, height: box.height, selectable: false, zIndex: -1, data: { topic: topic.key, handle: panelHandle(topic) } });
      for (const n of inner.nodes) nodes.push({ ...n, position: { x: n.position.x + x, y: n.position.y + y } } as BoardNode);
      edges.push(...inner.edges);
      if (topic.parent && at.has(topic.parent) && depth(topic) > 0) {
        edges.push({ id: `branch:${topic.parent}->${topic.key}`, type: "branch", selectable: false, source: nodeIds.group(topic.parent), sourceHandle: "out", target: nodeIds.group(topic.key), targetHandle: "in" });
      }
    }
    x += width + BRANCH_GAP;
  }
}

export function boardElements(model: BoardModel, page: PageModel | null): { nodes: BoardNode[]; edges: BoardEdge[] } {
  const nodes: BoardNode[] = [];
  const edges: BoardEdge[] = [];
  const topics = page?.topics ?? [];

  if (page?.kind === "components") {
    // Panels go first, so they're drawn under the frames inside them.
    const groups: GroupNode[] = [];
    placeTree(model, topics, groups, nodes, edges);
    return { nodes: [...groups, ...nodes], edges };
  }

  let y = 0;
  for (const topic of topics) {
    y += placeTopic(model, topic, 0, y, nodes, edges as ConnectorEdge[], false).height + TOPIC_GAP;
  }
  return { nodes, edges };
}

/** The nodes a layer stands for, to zoom to. */
export function layerNodes(model: BoardModel, layer: { topic: string; direction?: string; section?: string; step?: string }): string[] {
  const topic = model.topics.find((t) => t.key === layer.topic);
  if (!topic) return [];
  const rowNodes = (row: RowModel) => [
    ...(row.direction ? [row.direction.nodeId] : []),
    ...(row.prototype ? [row.prototype.nodeId] : []),
    ...row.sections.flatMap((s) => [s.nodeId, ...s.steps.map((st) => st.nodeId)]),
  ];
  if (layer.direction) {
    const row = topic.rows.find((r) => r.direction?.key === layer.direction);
    return row ? rowNodes(row) : [];
  }
  if (!layer.section) return [...(topic.kind === "components" ? [nodeIds.group(topic.key)] : []), topic.nodeId, ...topic.rows.flatMap(rowNodes)];
  const proto = topic.prototypes.find((p) => p.key === layer.section);
  if (proto) return [proto.nodeId];
  const section = topic.sections.find((s) => s.key === layer.section);
  if (!section) return [];
  if (layer.step) return section.steps.filter((s) => s.key === layer.step).map((s) => s.nodeId);
  return [section.nodeId, ...section.steps.map((s) => s.nodeId)];
}
