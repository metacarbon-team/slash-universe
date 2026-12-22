"use client";

// Canvas spec's playground and examples: a made-up composer, specced like a proposed component.

import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Button,
  CANVAS_SPEC_ANCHOR,
  CANVAS_SPEC_WIDTH,
  CanvasSpec,
  CanvasSpecBehavior,
  CanvasSpecCallouts,
  CanvasSpecConnector,
  CanvasSpecHeader,
  CanvasSpecMeasures,
  CanvasSpecPart,
  CanvasSpecParts,
  CanvasSpecPlayground,
  CanvasSpecSection,
  CanvasSpecStage,
  CanvasSpecStateItem,
  CanvasSpecStateList,
  CanvasSpecStates,
  IconButton,
  Playground,
  Textarea,
  control,
  canvasSpecDefaults,
  type CanvasSpecCallout,
  type CanvasSpecControl,
} from "@slash-universe/internal-app";

const DS = "/design-systems/internal-app/components";

type ComposerProps = { placeholder?: string; attach?: boolean; attachLabel?: string; tone?: string; text?: string; disabled?: boolean };

/** The component the examples spec. Its parts are marked, so the anatomy can find them. */
function Composer({ placeholder = "Reply to Rosa", attach = true, attachLabel = "Attach", tone = "white", text = "", disabled = false }: ComposerProps) {
  const [typed, setTyped] = useState(text);
  return (
    <div data-part="frame" className={`flex w-80 flex-col gap-2 rounded-md p-2 material-small ${tone === "grey" ? "bg-tertiary" : "bg-primary"}`}>
      <div data-part="text">
        <Textarea aria-label="Message" rows={2} placeholder={placeholder} value={typed} onChange={(event) => setTyped(event.target.value)} disabled={disabled} />
      </div>
      <div className="flex justify-end gap-2">
        {attach ? (
          <span data-part="attach">
            <Button size="sm" disabled={disabled}>
              {attachLabel}
            </Button>
          </span>
        ) : null}
        <span data-part="send">
          <Button size="sm" variant="cta" disabled={disabled || !typed.trim()}>
            Send
          </Button>
        </span>
      </div>
    </div>
  );
}

const CONTROLS: CanvasSpecControl[] = [
  { prop: "tone", group: "Look", control: control.enum(["white", "grey"]) },
  { prop: "attach", group: "Parts", control: control.boolean({ label: "Attach button", default: true }) },
  { prop: "attachLabel", group: "Parts", under: "attach", control: control.text("Attach", { label: "Its label" }) },
  { prop: "placeholder", group: "Content", control: control.text("Reply to Rosa") },
];
const DEFAULTS = canvasSpecDefaults(CONTROLS);

const STATES: { id: string; title: string; note: string; comments?: number; props: ComposerProps }[] = [
  { id: "empty", title: "Empty", note: "Nothing typed yet. Send is off.", props: { attach: false } },
  { id: "typing", title: "Typing", note: "Send turns on with the first letter.", comments: 2, props: { attach: false, text: "Can you resend the receipt?" } },
  { id: "attach", title: "With attach", note: "For chats that take files.", props: {} },
  { id: "sending", title: "Sending", note: "Everything's off until the message is sent.", props: { attach: false, text: "Can you resend the receipt?", disabled: true } },
];
const GROUPS = [
  { title: "Writing", states: STATES.slice(0, 3) },
  { title: "Waiting", states: STATES.slice(3) },
];

const MEASURES = [
  { part: "frame", name: "Frame", measures: "8px padding, 6px corners", token: "material-small, radius.md" },
  { part: "text", name: "Text area", measures: "Two lines, then it grows", token: "Textarea" },
  { part: "attach", name: "Attach", measures: "28px high", token: "Button sm" },
  { part: "send", name: "Send", measures: "28px high, 8px from Attach", token: "Button sm, cta" },
];

function PlaygroundSection() {
  const [values, setValues] = useState<Record<string, string | boolean>>(DEFAULTS);
  return (
    <CanvasSpecSection
      title="Playground"
      actions={<IconButton size="sm" icon={<ArrowCounterClockwise />} label="Reset settings" onClick={() => setValues(DEFAULTS)} />}
    >
      <CanvasSpecPlayground controls={CONTROLS} values={values} onValueChange={(prop, value) => setValues((v) => ({ ...v, [prop]: value }))} name="Composer">
        <CanvasSpecStage className="p-8">
          <Composer {...(values as ComposerProps)} />
        </CanvasSpecStage>
      </CanvasSpecPlayground>
    </CanvasSpecSection>
  );
}

function PartsSection() {
  return (
    <CanvasSpecSection title="Parts" note="What it renders, top to bottom. Existing parts link to the design system.">
      <CanvasSpecParts>
        <CanvasSpecPart name="Text area" note="Where people write" component={{ name: "Textarea", href: `${DS}/textarea` }} />
        <CanvasSpecPart name="Shortcuts menu" note="Opens on a slash" />
        <CanvasSpecPart name="Send" note="Sends the message" component={{ name: "Button", href: `${DS}/button` }} />
      </CanvasSpecParts>
    </CanvasSpecSection>
  );
}

function StatesSection({ groups }: { groups: boolean }) {
  return (
    <CanvasSpecSection title="States" note="Every state it can be in.">
      <div className="flex flex-col gap-10">
        {(groups ? GROUPS : [{ title: undefined, states: STATES }]).map((group) => (
          <CanvasSpecStateList key={group.title ?? ""} label="Composer's states" title={group.title}>
            {group.states.map((state) => (
              <CanvasSpecStateItem key={state.id} title={state.title} note={state.note}>
                <CanvasSpecStage className="p-8 material-small">
                  <Composer {...state.props} />
                </CanvasSpecStage>
              </CanvasSpecStateItem>
            ))}
          </CanvasSpecStateList>
        ))}
      </div>
    </CanvasSpecSection>
  );
}

/** Parts that are never there at once: a state to switch to for each. */
function StatesPicker() {
  const [id, setId] = useState("empty");
  const state = STATES.find((s) => s.id === id) ?? STATES[0];
  return (
    <CanvasSpecSection title="Anatomy" note="Pick a state to see its parts. Arrow keys step through them.">
      <CanvasSpecStates groups={[{ states: STATES }]} value={id} onValueChange={setId} label="Composer's anatomy" title={state.title} note={state.note}>
        <CanvasSpecStage className="min-h-60 rounded-none p-8">
          {/* Each state starts from its own text, not what was typed in the last one. */}
          <Composer key={state.id} {...state.props} />
        </CanvasSpecStage>
      </CanvasSpecStates>
    </CanvasSpecSection>
  );
}

function AnatomySection() {
  const stage = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ width: number; height: number; parts: CanvasSpecCallout[] } | null>(null);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const parts = MEASURES.flatMap(({ part }, i) => {
        const r = el.querySelector(`[data-part="${part}"]`)?.getBoundingClientRect();
        return r ? [{ number: i + 1, x: r.x - box.x, y: r.y - box.y, width: r.width, height: r.height }] : [];
      });
      setDrawn({ width: box.width, height: box.height, parts });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <CanvasSpecSection title="Anatomy" note="How it's put together: what each part measures, and the token it uses.">
      <CanvasSpecStage ref={stage} className="min-h-60 p-8 material-small">
        <Composer />
        {drawn ? <CanvasSpecCallouts {...drawn} /> : null}
      </CanvasSpecStage>
      <CanvasSpecMeasures items={MEASURES} />
    </CanvasSpecSection>
  );
}

function BehaviorSection() {
  return (
    <CanvasSpecSection title="Behavior">
      <CanvasSpecBehavior
        items={[
          { keys: ["Enter"], does: "Sends the message." },
          { keys: ["Shift", "Enter"], does: "Starts a new line." },
          { keys: ["/"], when: "at the start", does: "Opens the shortcuts menu." },
          { when: "Paste an image", does: "Adds it over the text." },
        ]}
      />
    </CanvasSpecSection>
  );
}

const SPEC_CONTROLS = {
  title: control.text("Composer", { label: "Title" }),
  path: control.boolean({ default: true, label: "Path" }),
  base: control.boolean({ label: "Changes a system component" }),
  description: control.text("Where people write to Rosa, with shortcuts for what they ask most.", { label: "Description" }),
  groups: control.boolean({ default: true, label: "State groups" }),
  empty: control.boolean({ label: "Behavior not written yet" }),
};

/** Typed text as a prop's value: an expression when a quote in it would end the string. */
const quoted = (text: string) => (/["&\\\n]/.test(text) ? `{${JSON.stringify(text)}}` : `"${text}"`);

export function SpecPlayground() {
  return (
    <Playground
      title="Canvas spec"
      controls={SPEC_CONTROLS}
      code={(p) =>
        [
          `<CanvasSpec>`,
          `  <CanvasSpecHeader title=${quoted(p.title)}${p.path ? ` path={["Chat"]}` : ""}${p.base ? ` base={{ name: "Textarea", href }}` : ""} description=${quoted(p.description)} />`,
          `  <CanvasSpecSection title="Playground">…</CanvasSpecSection>`,
          `  <CanvasSpecSection title="Parts">…</CanvasSpecSection>`,
          `  <CanvasSpecSection title="States">…</CanvasSpecSection>`,
          `  <CanvasSpecSection title="Anatomy">…</CanvasSpecSection>`,
          p.empty ? `  <CanvasSpecSection title="Behavior" empty />` : `  <CanvasSpecSection title="Behavior">…</CanvasSpecSection>`,
          `</CanvasSpec>`,
        ].join("\n")
      }
    >
      {(p) => (
        <CanvasSpec className="shrink-0">
          <CanvasSpecHeader
            title={p.title || "Untitled"}
            path={p.path ? ["Chat"] : []}
            description={p.description}
            base={p.base ? { name: "Textarea", href: `${DS}/textarea` } : undefined}
          />
          <PlaygroundSection />
          <PartsSection />
          <StatesSection groups={p.groups} />
          <AnatomySection />
          {p.empty ? <CanvasSpecSection title="Behavior" empty /> : <BehaviorSection />}
        </CanvasSpec>
      )}
    </Playground>
  );
}

/** How far apart the pages are in the tree example, at its scale. */
const TREE = { scale: 0.2, gap: 160, step: 192, height: 1200 };

function TreePage({ title, path, x, y }: { title: string; path?: string[]; x: number; y: number }) {
  return (
    <CanvasSpec className="absolute" style={{ left: x, top: y, height: TREE.height }}>
      <CanvasSpecHeader title={title} path={path} />
      {["Playground", "Parts", "States"].map((section) => (
        <CanvasSpecSection key={section} title={section} empty />
      ))}
    </CanvasSpec>
  );
}

function TreeExample() {
  const across = CANVAS_SPEC_WIDTH + TREE.gap;
  const width = across * 3;
  const height = TREE.step + TREE.height;
  const from = { x: CANVAS_SPEC_WIDTH, y: CANVAS_SPEC_ANCHOR.out };
  return (
    <div style={{ width: width * TREE.scale, height: height * TREE.scale }}>
      <div className="relative origin-top-left" style={{ width, height, transform: `scale(${TREE.scale})` }} inert>
        <TreePage title="Chat" x={0} y={0} />
        <TreePage title="Message" path={["Chat"]} x={across} y={TREE.step} />
        <TreePage title="Composer" path={["Chat"]} x={across * 2} y={TREE.step} />
        <svg width={width} height={height} className="absolute inset-0">
          <CanvasSpecConnector from={from} to={{ x: across + CANVAS_SPEC_ANCHOR.in, y: TREE.step }} />
          <CanvasSpecConnector from={from} to={{ x: across * 2 + CANVAS_SPEC_ANCHOR.in, y: TREE.step }} />
        </svg>
      </div>
    </div>
  );
}

export function SpecSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-sections"
        title="Sections"
        description="The same five on every page, in this order. Change a setting or open the code."
        code={`<CanvasSpecSection title="Parts" note="What it renders, top to bottom.">\n  <CanvasSpecParts>\n    <CanvasSpecPart name="Send" note="Sends the message" component={{ name: "Button", href }} />\n  </CanvasSpecParts>\n</CanvasSpecSection>`}
      >
        <CanvasSpec className="shrink-0">
          <CanvasSpecHeader title="Composer" path={["Chat"]} description="Where people write to Rosa, with shortcuts for what they ask most." />
          <PlaygroundSection />
          <PartsSection />
          <StatesSection groups />
          <AnatomySection />
          <BehaviorSection />
        </CanvasSpec>
      </Playground>
      <Playground
        id="example-picker"
        title="Anatomy in several states"
        description="When a component's parts are never all there at once, people switch between the states that have them."
        code={`<CanvasSpecStates groups={[{ states }]} value={id} onValueChange={setId} label="Composer's anatomy" title={state.title} note={state.note}>\n  <CanvasSpecStage>…</CanvasSpecStage>\n</CanvasSpecStates>`}
      >
        <CanvasSpec className="shrink-0">
          <StatesPicker />
        </CanvasSpec>
      </Playground>
      <Playground
        id="example-header"
        title="A changed component"
        description="It names the design system component it changes. What isn't written yet says so."
        code={`<CanvasSpecHeader title="Text area" base={{ name: "Textarea", href }} />\n<CanvasSpecSection title="Parts" empty />`}
      >
        <CanvasSpec className="shrink-0">
          <CanvasSpecHeader title="Text area" base={{ name: "Textarea", href: `${DS}/textarea` }} description="Grey until it's focused." />
          <CanvasSpecSection title="Parts" empty />
        </CanvasSpec>
      </Playground>
      <Playground
        id="example-tree"
        title="Tree"
        description="A component's parts sit to its right, one level lower. One line runs over them and drops into each, with square corners."
        code={`<svg>\n  <CanvasSpecConnector from={{ x: 1080, y: 94 }} to={{ x: 1320, y: 192 }} />\n  <CanvasSpecConnector from={{ x: 1080, y: 94 }} to={{ x: 2560, y: 192 }} />\n</svg>`}
      >
        <TreeExample />
      </Playground>
    </div>
  );
}
