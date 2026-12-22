"use client";

// A component's spec page on a canvas's components page: its playground with settings, its parts, its
// states one at a time, its anatomy measured from the running component, and its behavior. The page
// is the Internal app's Canvas spec; the component in it runs in frames, like everything else on the
// board, so it's the draft's own block and not a drawing of it.

import { useCallback, useState, type ReactNode } from "react";
import { Handle, Position, type EdgeProps, type NodeProps } from "@xyflow/react";
import { ArrowCounterClockwise, CornersOut } from "@phosphor-icons/react";
import {
  CANVAS_SPEC_ANCHOR,
  CanvasSpec,
  CanvasSpecBehavior,
  CanvasSpecCallouts,
  CanvasSpecConnector,
  canvasSpecDefaults,
  CanvasSpecHeader,
  CanvasSpecMeasures,
  CanvasSpecPart,
  CanvasSpecParts,
  CanvasSpecPlayground,
  CanvasSpecSection,
  CanvasSpecSettings,
  CanvasSpecStage,
  CanvasSpecStates,
  cn,
  control,
  IconButton,
  type CanvasSpecControl,
  type CanvasSpecSectionProps,
} from "@slash-universe/internal-app";
import type { TopicSpec } from "@/db/schema";
import { nodeIds, statesId } from "@/lib/board-model";
import { SPEC_PARTS, specFrameKey, type SpecPartKey } from "@/lib/frame-keys";
import type { FrameSize } from "@/lib/structure";
import type { ControlValues } from "@/components/frames/frame-document";
import { usePageTheme } from "@/components/frames/page-theme";
import { PrototypeFrame, type FrameMessage, type PrototypeFrameProps } from "@/components/frames/prototype-frame";
import type { BranchEdge, PrototypeModel, RowModel, SectionModel, SpecNode, StepModel, TopicModel } from "./board-layout";
import { FrameSlot, slotWidthOf, useBoard } from "./board-nodes";
import { SpecComments, useOpenThreads, usePlacePin } from "./comments";

/** The room a component's frame has on each stage, in px; a wider one is scaled down to it. */
const ROOM = { playground: 680, alone: 1000, states: 780, anatomy: 1000, anatomyStates: 780 };
/** Kept clear on each side of an anatomy's component, for the numbers. */
const CALLOUTS = 56;

/** A system component's page, by its name: Icon button is at icon-button. */
export const componentHref = (system: string, name: string) => `/design-systems/${system}/components/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

/** The component's name in code: its block's file name, like Composer for blocks/chat/Composer.tsx. */
const codeName = (topic: TopicModel) => topic.block?.split("/").at(-1)?.replace(/\.tsx$/, "") ?? topic.title.replace(/[^A-Za-z0-9]+/g, "");

function controlsOf(spec: TopicSpec): CanvasSpecControl[] {
  return (spec.controls ?? []).map((c) => ({
    prop: c.prop,
    group: c.group,
    under: c.under,
    is: c.is,
    control:
      c.type === "enum"
        ? control.enum(c.options ?? [], {
            label: c.label,
            default: typeof c.default === "string" ? c.default : undefined,
            // Options too long to sit side by side in the panel are a select, however few.
            as: (c.options ?? []).join("").length > 30 ? "select" : undefined,
          })
        : c.type === "boolean"
          ? control.boolean({ label: c.label, default: c.default === true })
          : control.text(typeof c.default === "string" ? c.default : "", { label: c.label }),
  }));
}

/** The settings a playground starts with. */
export const specDefaults = (spec: TopicSpec): ControlValues => canvasSpecDefaults(controlsOf(spec));

// ---- Pieces --------------------------------------------------------------------------------

/** One section, which takes comments anywhere on it and can be zoomed to. */
function Section({ topic, part, children, ...props }: { topic: TopicModel; part: Exclude<SpecPartKey, "about"> } & Omit<CanvasSpecSectionProps, "title">) {
  const key = specFrameKey(topic.key, part);
  return (
    <CanvasSpecSection title={SPEC_PARTS[part]} data-board-id={nodeIds.specPart(topic.key, part)} onClick={usePlacePin(key)} {...props}>
      {children}
      <SpecComments frameKey={key} />
    </CanvasSpecSection>
  );
}

type ComponentFrameProps = {
  id: string;
  size: FrameSize;
  /** The width it has, in px. */
  room: number;
  title: string;
  boot: PrototypeFrameProps["boot"];
  controls?: ControlValues;
  /** A playground's slot, in px, which the component fills. */
  slot?: number;
  first?: boolean;
  onWake?: () => void;
  onMessage?: (message: FrameMessage) => void;
  resetKey?: number;
  comments?: ReactNode;
};

/** How big a component's frame is on its stage: its own size, scaled down when there's less room. */
const fitted = (size: FrameSize, room: number) => {
  const scale = Math.min(1, room / size.width);
  return { scale, width: Math.round(size.width * scale), height: Math.round(size.height * scale) };
};

/** The component, running in its frame on a stage's dots. Without onWake, it's only looked at. */
function ComponentFrame({ id, size, room, title, boot, controls, slot, first, onWake, onMessage, resetKey = 0, comments }: ComponentFrameProps) {
  const board = useBoard();
  const theme = usePageTheme();
  const awake = Boolean(onWake) && board.awake === id;
  const { queue } = board;
  const handle = useCallback(
    (m: FrameMessage) => {
      if (m.type === "ready" || m.type === "error") queue.done(id);
      onMessage?.(m);
    },
    [queue, id, onMessage],
  );
  return (
    <div data-board-id={id} className="shrink-0" style={{ width: fitted(size, room).width }}>
      <FrameSlot id={id} awake={awake} selected={false} first={first} onWake={onWake ?? (() => {})} overlay={comments} size={size} clear>
        {board.source ? (
          <PrototypeFrame
            source={board.source}
            boot={boot}
            controls={controls}
            interactive={awake}
            resetKey={(board.resets[id] ?? 0) + resetKey}
            title={title}
            onMessage={handle}
            onWake={onWake}
            stage={size}
            slot={slot}
            theme={theme}
            clear
          />
        ) : null}
      </FrameSlot>
    </div>
  );
}

/** A direction's name over its own playground or states, when the component has several. */
function Way({ row, actions }: { row: RowModel; actions?: ReactNode }) {
  if (!row.direction) return null;
  return (
    <div className="flex items-end gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h4 className="text-label-14-medium text-primary">
          {row.direction.mark}. {row.direction.title}
        </h4>
        {row.direction.note ? <p className="text-body-13 text-secondary">{row.direction.note}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </div>
  );
}

// ---- Playground ------------------------------------------------------------------------------

function PlaygroundActions({ topic, prototype }: { topic: TopicModel; prototype: PrototypeModel }) {
  const board = useBoard();
  return (
    <>
      <IconButton
        size="sm"
        icon={<ArrowCounterClockwise />}
        label="Reset"
        onClick={() => {
          board.setSettings(prototype.nodeId, specDefaults(topic.spec));
          board.restart(prototype.nodeId);
        }}
      />
      <IconButton size="sm" icon={<CornersOut />} label="Full screen" onClick={() => board.present(prototype)} />
    </>
  );
}

/** The playground's settings on their own, for full screen. The board keeps them, so both show the same. */
export function PlaygroundSettings({ topic, prototype }: { topic: TopicModel; prototype: PrototypeModel }) {
  const board = useBoard();
  const controls = controlsOf(topic.spec);
  const values = { ...canvasSpecDefaults(controls), ...board.settings[prototype.nodeId] };
  return <CanvasSpecSettings controls={controls} values={values} onValueChange={(prop, value) => board.setSettings(prototype.nodeId, { ...values, [prop]: value })} />;
}

function Playground({ topic, prototype }: { topic: TopicModel; prototype: PrototypeModel }) {
  const board = useBoard();
  const controls = controlsOf(topic.spec);
  const values = { ...canvasSpecDefaults(controls), ...board.settings[prototype.nodeId] };
  const start = board.starts[prototype.frameKey] ?? { flow: prototype.flow, at: 0 };
  const { onMessage: tell, setSettings } = board;
  const { nodeId, frameKey } = prototype;
  const onMessage = useCallback((m: FrameMessage) => tell(frameKey, m), [tell, frameKey]);
  if (!prototype.frame) return null;
  return (
    <CanvasSpecPlayground controls={controls} values={values} onValueChange={(prop, value) => setSettings(nodeId, { ...values, [prop]: value })} name={codeName(topic)}>
      <CanvasSpecStage className="min-h-80 rounded-b-none">
        <ComponentFrame
          id={nodeId}
          size={prototype.frame}
          room={controls.length ? ROOM.playground : ROOM.alone}
          title={`${topic.title}, to try`}
          boot={{ mode: "prototype", flow: start.flow }}
          controls={values}
          slot={slotWidthOf(prototype.frame, values)}
          first
          onWake={() => board.play(prototype)}
          onMessage={onMessage}
          resetKey={start.at}
          comments={<SpecComments frameKey={frameKey} frame />}
        />
      </CanvasSpecStage>
    </CanvasSpecPlayground>
  );
}

function PlaygroundSection({ topic }: { topic: TopicModel }) {
  const rows = topic.rows.filter((r): r is RowModel & { prototype: PrototypeModel } => r.prototype !== null);
  const single = rows.length === 1 && !rows[0].direction ? rows[0].prototype : null;
  return (
    <Section
      topic={topic}
      part="playground"
      note="Click the component to try it. The settings change it in place."
      empty={!rows.length}
      actions={single ? <PlaygroundActions topic={topic} prototype={single} /> : undefined}
    >
      {rows.map((row) => (
        <div key={row.prototype.nodeId} data-board-id={row.direction ? nodeIds.specWay(topic.key, "playground", row.direction.key) : undefined} className="flex flex-col gap-3">
          <Way row={row} actions={<PlaygroundActions topic={topic} prototype={row.prototype} />} />
          <Playground topic={topic} prototype={row.prototype} />
        </div>
      ))}
    </Section>
  );
}

// ---- Parts -------------------------------------------------------------------------------------

function PartsSection({ topic }: { topic: TopicModel }) {
  const board = useBoard();
  const parts = topic.spec.parts ?? [];
  return (
    <Section topic={topic} part="parts" note="What it renders, top to bottom. Existing parts link to the design system." empty={!parts.length}>
      {parts.length ? (
        <CanvasSpecParts>
          {parts.map((part, i) => (
            <CanvasSpecPart
              key={i}
              name={part.name}
              note={part.note}
              component={part.component ? { name: part.component, href: componentHref(board.system, part.component) } : undefined}
              onOpen={part.topic ? () => board.zoomTo([nodeIds.spec(part.topic!)]) : undefined}
            />
          ))}
        </CanvasSpecParts>
      ) : null}
    </Section>
  );
}

// ---- States ------------------------------------------------------------------------------------

type State = { section: SectionModel; step: StepModel };

const statesIn = (row: RowModel): State[] => row.sections.flatMap((section) => section.steps.map((step) => ({ section, step })));

function States({ topic, row }: { topic: TopicModel; row: RowModel }) {
  const board = useBoard();
  const threads = useOpenThreads();
  const list = statesId(topic.key, row.direction?.key ?? null);
  const states = statesIn(row);
  const shown = states.find((s) => s.step.frameKey === board.states[list]) ?? states[0];
  const { onMessage: tell } = board;
  const key = shown?.step.frameKey;
  const onMessage = useCallback((m: FrameMessage) => (key ? tell(key, m) : undefined), [tell, key]);
  if (!shown) return <p className="text-body-14 text-tertiary">The states show once the playground has loaded them.</p>;
  const { section, step } = shown;
  return (
    <CanvasSpecStates
      label={`${topic.title}'s states${row.direction ? `, ${row.direction.title}` : ""}`}
      groups={row.sections
        .filter((s) => s.steps.length)
        .map((s, _i, all) => ({ title: all.length > 1 ? s.title : undefined, states: s.steps.map((st) => ({ id: st.frameKey, title: st.title, comments: threads(st.frameKey) })) }))}
      value={step.frameKey}
      onValueChange={(next) => {
        if (board.awake === step.nodeId) board.sleep();
        board.showState(list, next);
      }}
      title={step.title}
      note={step.note}
    >
      <CanvasSpecStage className="min-h-60 rounded-none">
        <ComponentFrame
          // Each state is a frame of its own: only the one that's shown runs.
          key={step.nodeId}
          id={step.nodeId}
          size={section.frame!}
          room={ROOM.states}
          title={`${topic.title}, ${step.title}`}
          boot={{ mode: "step", flow: section.file, step: step.key }}
          onWake={() => board.wake(step.nodeId)}
          onMessage={onMessage}
          comments={<SpecComments frameKey={step.frameKey} frame />}
        />
      </CanvasSpecStage>
    </CanvasSpecStates>
  );
}

function StatesSection({ topic }: { topic: TopicModel }) {
  const rows = topic.rows.filter((r) => r.sections.length);
  return (
    <Section topic={topic} part="states" note="Pick a state to see it. Arrow keys step through them." empty={!rows.length}>
      {rows.map((row) => (
        <div key={row.direction?.key ?? ""} data-board-id={row.direction ? nodeIds.specWay(topic.key, "states", row.direction.key) : undefined} className="flex flex-col gap-3">
          <Way row={row} />
          <States topic={topic} row={row} />
        </div>
      ))}
    </Section>
  );
}

// ---- Anatomy -----------------------------------------------------------------------------------

type PartBoxes = Extract<FrameMessage, { type: "parts" }>["parts"];

/** One state of the component with a number on each part, where the running component has it. */
function AnatomyDrawing({ topic, state, room, all, className }: { topic: TopicModel; state: State; room: number; all: boolean; className?: string }) {
  const board = useBoard();
  const items = topic.spec.anatomy?.items ?? [];
  const [boxes, setBoxes] = useState<PartBoxes>([]);
  const size = state.section.frame!;
  const frame = fitted(size, room - CALLOUTS * 2);
  const { onMessage: tell } = board;
  const key = state.step.frameKey;
  const onMessage = useCallback(
    (m: FrameMessage) => {
      if (m.type === "parts") setBoxes(m.parts);
      else tell(key, m);
    },
    [tell, key],
  );
  const parts = items.flatMap((item) => (item.part ? [item.part] : []));
  // As wide as its room, with the frame in its middle.
  // A whole page fills its frame, so numbers over and under it need room of their own.
  const height = Math.max(240, frame.height + (size.fill ? CALLOUTS * 2 : 0));
  const left = (room - frame.width) / 2;
  const top = (height - frame.height) / 2;
  return (
    <CanvasSpecStage className={className}>
      {/* The numbers and the frame share one box, so a stage that's taller doesn't part them. */}
      <div className="relative flex shrink-0 items-center justify-center" style={{ width: room, height }}>
        <ComponentFrame
          id={`anatomy:${key}`}
          size={size}
          room={room - CALLOUTS * 2}
          title={`${topic.title}, its anatomy`}
          boot={{ mode: "step", flow: state.section.file, step: state.step.key, ...(parts.length ? { measure: { parts, all } } : {}) }}
          onMessage={onMessage}
        />
        <CanvasSpecCallouts
          width={room}
          height={height}
          parts={items.flatMap((item, i) => {
            const box = item.part ? boxes.find((b) => b.part === item.part) : undefined;
            return box ? [{ number: i + 1, x: left + box.x * frame.scale, y: top + box.y * frame.scale, width: box.width * frame.scale, height: box.height * frame.scale }] : [];
          })}
        />
      </div>
    </CanvasSpecStage>
  );
}

function AnatomySection({ topic }: { topic: TopicModel }) {
  const anatomy = topic.spec.anatomy;
  const [picked, setPicked] = useState<string | null>(null);
  const every = topic.rows.flatMap(statesIn);
  const named = (anatomy?.states ?? []).flatMap((ref) => every.filter((s) => `${s.section.key}/${s.step.key}` === ref));
  const states = named.length ? named : every.slice(0, 1);
  const shown = states.find((s) => s.step.frameKey === picked) ?? states[0];
  const empty = !anatomy?.items.length;
  return (
    <Section topic={topic} part="anatomy" note="How it's put together: what each part measures, and the token it uses." empty={empty}>
      {empty ? null : (
        <>
          {!shown ? null : states.length > 1 ? (
            // Parts that aren't all there at once: a drawing for each state that has some.
            <CanvasSpecStates
              label={`${topic.title}'s anatomy`}
              groups={[{ states: states.map((s) => ({ id: s.step.frameKey, title: s.step.title })) }]}
              value={shown.step.frameKey}
              onValueChange={setPicked}
              title={shown.step.title}
              note={shown.step.note}
            >
              <AnatomyDrawing key={shown.step.frameKey} topic={topic} state={shown} room={ROOM.anatomyStates} all={false} className="rounded-none" />
            </CanvasSpecStates>
          ) : (
            <AnatomyDrawing key={shown.step.frameKey} topic={topic} state={shown} room={ROOM.anatomy} all className="material-small" />
          )}
          <CanvasSpecMeasures items={anatomy.items} />
        </>
      )}
    </Section>
  );
}

// ---- The page ----------------------------------------------------------------------------------

const hidden = { opacity: 0 } as const;

export function SpecNodeView({ data }: NodeProps<SpecNode>) {
  const board = useBoard();
  const { topic } = data;
  const behavior = topic.spec.behavior ?? [];
  const about = specFrameKey(topic.key, "about");
  return (
    <>
      <Handle type="target" position={Position.Top} id="in" isConnectable={false} style={{ ...hidden, left: CANVAS_SPEC_ANCHOR.in }} />
      <Handle type="source" position={Position.Right} id="out" isConnectable={false} style={{ ...hidden, top: CANVAS_SPEC_ANCHOR.out }} />
      {/* React Flow lets pointers through nodes that can't be selected or dragged; the page takes them back. */}
      <CanvasSpec aria-label={topic.title} className={cn("board-spec pointer-events-auto")}>
        <div className="relative" data-board-id={nodeIds.specPart(topic.key, "about")} onClick={usePlacePin(about)}>
          <CanvasSpecHeader
            title={topic.title}
            path={topic.path}
            description={topic.note}
            base={topic.base ? { name: topic.base, href: componentHref(board.system, topic.base) } : undefined}
          />
          <SpecComments frameKey={about} />
        </div>
        <PlaygroundSection topic={topic} />
        <PartsSection topic={topic} />
        <StatesSection topic={topic} />
        <AnatomySection topic={topic} />
        <Section topic={topic} part="behavior" empty={!behavior.length}>
          {behavior.length ? <CanvasSpecBehavior items={behavior} /> : null}
        </Section>
      </CanvasSpec>
    </>
  );
}

/** On the tree: from a component's page to one of its parts'. */
export function BranchEdgeView({ data }: EdgeProps<BranchEdge>) {
  return data ? <CanvasSpecConnector from={data.from} to={data.to} /> : null;
}
