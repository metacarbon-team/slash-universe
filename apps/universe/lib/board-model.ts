// What's on a version's board, by key: its topics, each topic's Prototype and Flow sections, and a
// frame per flow step. Worked out from the version's layout (topics and sections) and the flows its
// frames found. The canvas lays it out (app/app-design/[canvasId]/board-layout.ts); comments use it
// to find a thread's frame, or to say it's gone from a version.

import type { RenderReport, Structure } from "@/db/schema";
import { prototypeFrameKey, stepFrameKey, type FrameKey } from "./frame-keys";

export type Flows = RenderReport["flows"];
type Flow = Flows[number];
type Topics = NonNullable<Structure["topics"]>;

export type StepModel = { nodeId: string; frameKey: FrameKey; key: string; title: string; route: string; index: number };
export type SectionModel = { nodeId: string; key: string; title: string; note?: string; file: string; flow: Flow | null; steps: StepModel[] };
export type PrototypeModel = { nodeId: string; frameKey: FrameKey; key: string; title: string; flow: string; note?: string };
export type TopicModel = { nodeId: string; key: string; title: string; note?: string; prototype: PrototypeModel | null; sections: SectionModel[] };
export type BoardModel = { topics: TopicModel[]; flowsKnown: boolean };

export const nodeIds = {
  topic: (topic: string) => `topic:${topic}`,
  prototype: (key: FrameKey) => `frame:${key}`,
  step: (key: FrameKey) => `frame:${key}`,
  section: (topic: string, section: string) => `section:${topic}/${section}`,
  waiting: (topic: string, section: string) => `waiting:${topic}/${section}`,
};

/** The board's topics, sections and frames. Without a layout yet, the first flow plays on its own. */
export function boardModel(structure: Structure, flows: Flows | null): BoardModel {
  const topics: Topics = structure.topics?.length
    ? structure.topics
    : flows?.[0]
      ? [{ key: "prototype", title: "Prototype", sections: [{ key: "prototype", kind: "prototype", title: "Prototype", flow: flows[0].file }] }]
      : [];
  return {
    flowsKnown: flows !== null,
    topics: topics.map((topic) => {
      const proto = topic.sections.find((s) => s.kind === "prototype");
      return {
        nodeId: nodeIds.topic(topic.key),
        key: topic.key,
        title: topic.title,
        note: topic.note,
        prototype: proto
          ? { nodeId: nodeIds.prototype(prototypeFrameKey(topic.key, proto.key)), frameKey: prototypeFrameKey(topic.key, proto.key), key: proto.key, title: proto.title, flow: proto.flow, note: proto.note }
          : null,
        sections: topic.sections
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
              steps: (flow?.steps ?? []).map((step, index) => {
                const frameKey = stepFrameKey(topic.key, section.key, step.key);
                return { nodeId: nodeIds.step(frameKey), frameKey, key: step.key, title: step.title, route: step.route, index };
              }),
            };
          }),
      };
    }),
  };
}

/**
 * A frame on the board: where it is, in words, like "Receipts › Submit a receipt › 2. Review", and
 * for short, like "Review", or "Prototype · Receipts" for a topic's Prototype.
 */
export type FrameInfo = { key: FrameKey; nodeId: string; label: string; short: string; kind: "prototype" | "step" };

/** Every frame on the board, by key. */
export function boardFrames(model: BoardModel): Map<FrameKey, FrameInfo> {
  const frames = new Map<FrameKey, FrameInfo>();
  for (const topic of model.topics) {
    if (topic.prototype) {
      const p = topic.prototype;
      frames.set(p.frameKey, { key: p.frameKey, nodeId: p.nodeId, label: `${topic.title} › ${p.title}`, short: `${p.title} · ${topic.title}`, kind: "prototype" });
    }
    for (const section of topic.sections) {
      for (const step of section.steps) {
        frames.set(step.frameKey, {
          key: step.frameKey,
          nodeId: step.nodeId,
          label: `${topic.title} › ${section.title} › ${step.index + 1}. ${step.title}`,
          short: step.title,
          kind: "step",
        });
      }
    }
  }
  return frames;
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
