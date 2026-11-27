// Where everything sits on a canvas's board, worked out from the version's layout (topics and their
// sections) and the flows its frames found. One row per topic: the Prototype on the left, then its
// Flow sections in one column, each a row of step frames. Nodes are placed here, never dragged.

import type { Edge, Node } from "@xyflow/react";
import { nodeIds, type BoardModel, type PrototypeModel, type SectionModel, type StepModel } from "@/lib/board-model";
import type { FrameKey } from "@/lib/frame-keys";

export { boardModel, type BoardModel, type Flows, type PrototypeModel, type SectionModel, type StepModel, type TopicModel } from "@/lib/board-model";

/** A frame is a 1280 by 800 page drawn at a fifth of its size; zoom in to see it whole. */
export const FRAME = { width: 256, height: 160 };
const CHIP = 24;
const CHIP_GAP = 8;
const CAPTION = 16;
const CAPTION_GAP = 6;
const CONTROLS = 24;
const STEP_GAP = 32;
const COLUMN_GAP = 80;
const SECTION_GAP = 36;
const HEADER = 24;
const HEADER_GAP = 20;
const TOPIC_GAP = 88;

// ---- Nodes and edges ---------------------------------------------------------------------

export type TopicNode = Node<{ title: string; note?: string }, "topic">;
export type PrototypeNode = Node<{ topic: string; prototype: PrototypeModel }, "prototype">;
export type SectionNode = Node<{ section: SectionModel }, "section">;
export type StepNode = Node<{ topic: string; section: SectionModel; step: StepModel; prototype: PrototypeModel | null }, "step">;
export type WaitingNode = Node<{ text: string }, "waiting">;
export type BoardNode = TopicNode | PrototypeNode | SectionNode | StepNode | WaitingNode;
/** prototype: its frame key; home: the flow it plays from the top; flow: the section's. */
export type ConnectorEdge = Edge<{ prototype: FrameKey; home: string; flow: string }, "connector">;

/** Where a frame's middle is, from the top of its node: edges meet frames there. */
export const HANDLE_TOP = { prototype: CHIP + CHIP_GAP + FRAME.height / 2, step: FRAME.height / 2, waiting: 12 };

export const SIZES = { chip: CHIP, chipGap: CHIP_GAP, caption: CAPTION, captionGap: CAPTION_GAP, controls: CONTROLS, stepGap: STEP_GAP };

export function boardElements(model: BoardModel): { nodes: BoardNode[]; edges: ConnectorEdge[] } {
  const nodes: BoardNode[] = [];
  const edges: ConnectorEdge[] = [];
  const stepWidth = FRAME.width + STEP_GAP;
  let y = 0;

  for (const topic of model.topics) {
    const left = topic.prototype ? FRAME.width + COLUMN_GAP : 0;
    const widest = Math.max(1, ...topic.sections.map((s) => s.steps.length));
    const width = left + widest * stepWidth - STEP_GAP;
    // Frames are what the select tool picks; titles and labels aren't.
    nodes.push({ id: topic.nodeId, type: "topic", position: { x: 0, y }, width, height: HEADER, selectable: false, data: { title: topic.title, note: topic.note } });
    y += HEADER + HEADER_GAP;

    let height = 0;
    if (topic.prototype) {
      const h = CHIP + CHIP_GAP + FRAME.height + CAPTION_GAP + CONTROLS;
      nodes.push({ id: topic.prototype.nodeId, type: "prototype", position: { x: 0, y }, width: FRAME.width, height: h, data: { topic: topic.key, prototype: topic.prototype } });
      height = h;
    }

    let sy = y;
    for (const section of topic.sections) {
      const rowWidth = Math.max(FRAME.width, section.steps.length * stepWidth - STEP_GAP);
      nodes.push({ id: section.nodeId, type: "section", position: { x: left, y: sy }, width: rowWidth, height: CHIP, selectable: false, data: { section } });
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
            data: { topic: topic.key, section, step, prototype: topic.prototype },
          });
        }
        target = section.steps[0].nodeId;
        sy = fy + FRAME.height + CAPTION_GAP + CAPTION;
      } else {
        const id = nodeIds.waiting(topic.key, section.key);
        const text = !model.flowsKnown
          ? `The steps show once the Prototype has loaded ${section.file}.`
          : `${section.file} didn't load as a flow; the problems say why.`;
        nodes.push({ id, type: "waiting", position: { x: left, y: fy }, width: FRAME.width * 2, height: CAPTION + 8, selectable: false, data: { text } });
        target = id;
        sy = fy + CAPTION + 8;
      }
      if (topic.prototype) {
        edges.push({
          id: `connector:${topic.prototype.frameKey}->${section.key}`,
          type: "connector",
          selectable: false,
          source: topic.prototype.nodeId,
          sourceHandle: "out",
          target,
          targetHandle: "in",
          data: { prototype: topic.prototype.frameKey, home: topic.prototype.flow, flow: section.file },
        });
      }
      sy += SECTION_GAP;
    }
    height = Math.max(height, sy - y - (topic.sections.length ? SECTION_GAP : 0));
    if (!topic.prototype && !topic.sections.length) height = CAPTION;
    y += height + TOPIC_GAP;
  }
  return { nodes, edges };
}

/** The nodes a layer stands for, to zoom to. */
export function layerNodes(model: BoardModel, layer: { topic: string; section?: string; step?: string }): string[] {
  const topic = model.topics.find((t) => t.key === layer.topic);
  if (!topic) return [];
  if (!layer.section) return [topic.nodeId, ...(topic.prototype ? [topic.prototype.nodeId] : []), ...topic.sections.flatMap((s) => [s.nodeId, ...s.steps.map((st) => st.nodeId)])];
  if (topic.prototype?.key === layer.section) return [topic.prototype.nodeId];
  const section = topic.sections.find((s) => s.key === layer.section);
  if (!section) return [];
  if (layer.step) return section.steps.filter((s) => s.key === layer.step).map((s) => s.nodeId);
  return [section.nodeId, ...section.steps.map((s) => s.nodeId)];
}
