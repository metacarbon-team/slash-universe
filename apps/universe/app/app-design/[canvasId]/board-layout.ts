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
import { nodeIds, type BoardModel, type DirectionModel, type PageModel, type PrototypeModel, type RowModel, type SectionModel, type StepModel } from "@/lib/board-model";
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
/** A direction's lane: its letter, title and note, then a gap before its frames. */
const LANE = 220;
const LANE_GAP = 40;
const DIRECTION_GAP = 64;
/** Where the rail between letters starts and ends: under one letter, to the top of the next. */
const MARK = 20;
const RAIL_INSET = 4;

/** A frame's screen on the board: a screen's 256 by 160, or a component's window at half size. */
export type Box = { width: number; height: number };
export const boxFor = (frame: FrameSize | null): Box => (frame ? { width: Math.round(frame.width * COMPONENT_SCALE), height: Math.round(frame.height * COMPONENT_SCALE) } : FRAME);

// ---- Nodes and edges ---------------------------------------------------------------------

export type TopicNode = Node<{ title: string; note?: string }, "topic">;
/** `rail`: how far down the line to the next direction's letter runs, from this one's top; null for the last. */
export type DirectionNode = Node<{ direction: DirectionModel; rail: number | null }, "direction">;
export type PrototypeNode = Node<{ topic: string; prototype: PrototypeModel; box: Box }, "prototype">;
export type SectionNode = Node<{ section: SectionModel }, "section">;
export type StepNode = Node<{ topic: string; section: SectionModel; step: StepModel; prototype: PrototypeModel | null; box: Box }, "step">;
export type WaitingNode = Node<{ text: string }, "waiting">;
export type BoardNode = TopicNode | DirectionNode | PrototypeNode | SectionNode | StepNode | WaitingNode;
/** prototype: its frame key; home: the flow it plays from the top; flow: the section's. */
export type ConnectorEdge = Edge<{ prototype: FrameKey; home: string; flow: string }, "connector">;

/** Where a frame's middle is, from the top of its node: edges meet frames there. */
export const HANDLE_TOP = {
  prototype: (box: Box) => CHIP + CHIP_GAP + box.height / 2,
  step: (box: Box) => box.height / 2,
  waiting: 12,
};

export const SIZES = { chip: CHIP, chipGap: CHIP_GAP, caption: CAPTION, captionGap: CAPTION_GAP, controls: CONTROLS, stepGap: STEP_GAP, mark: MARK, railInset: RAIL_INSET };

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

export function boardElements(model: BoardModel, page: PageModel | null): { nodes: BoardNode[]; edges: ConnectorEdge[] } {
  const nodes: BoardNode[] = [];
  const edges: ConnectorEdge[] = [];
  let y = 0;

  for (const topic of page?.topics ?? []) {
    const lane = topic.directions.length ? LANE + LANE_GAP : 0;
    const width = lane + Math.max(...topic.rows.map(widthOf));
    // Frames are what the select tool picks; titles and labels aren't. The title lines up with the
    // frames' left edge, past the directions' lane, and a note under it makes it taller.
    const header = topic.note ? HEADER_NOTE : HEADER;
    nodes.push({ id: topic.nodeId, type: "topic", position: { x: lane, y }, width: width - lane, height: header, selectable: false, data: { title: topic.title, note: topic.note } });
    y += header + HEADER_GAP;

    let ry = y;
    const lanes: DirectionNode[] = [];
    topic.rows.forEach((row, i) => {
      // A Prototype's frame sits under its 24px label: the letter lines up with the label.
      const height = placeRow(model, topic.key, row, lane, ry, nodes, edges);
      if (row.direction) {
        const node: DirectionNode = {
          id: row.direction.nodeId,
          type: "direction",
          position: { x: 0, y: ry },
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
    y = ry + TOPIC_GAP;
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
  if (!layer.section) return [topic.nodeId, ...topic.rows.flatMap(rowNodes)];
  const proto = topic.prototypes.find((p) => p.key === layer.section);
  if (proto) return [proto.nodeId];
  const section = topic.sections.find((s) => s.key === layer.section);
  if (!section) return [];
  if (layer.step) return section.steps.filter((s) => s.key === layer.step).map((s) => s.nodeId);
  return [section.nodeId, ...section.steps.map((s) => s.nodeId)];
}
