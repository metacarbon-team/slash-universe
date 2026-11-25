"use client";

// A canvas, for now as a plain page: a row per topic, its Prototype, then a frame per step of each
// flow. The Prototype shows its first step until Play; a step's frame wakes when clicked; only one
// frame is awake at a time. The page refreshes its records every 3 seconds, so Claude's writes show
// up, and tells the server what the frames found: render errors, for Claude to read.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowCounterClockwise, Browser, Play, Stop, Warning } from "@phosphor-icons/react";
import { Badge, Breadcrumb, Button, EmptyState, PageHeader } from "@slash-universe/internal-app";
import type { RenderReport, Structure } from "@/db/schema";
import { PrototypeFrame, type FrameMessage, type FrameSource } from "@/components/frames/prototype-frame";
import { useFrameSource } from "@/components/frames/use-frame-source";
import { reportRender } from "./actions";

export type CanvasData = {
  id: string;
  title: string;
  description: string;
  draft: {
    number: number;
    system: string;
    systemVersion: string | null;
    revision: string | null;
    files: string[];
    missingImports: Record<string, string[]>;
    structure: Structure;
    problem: string | null;
    report: Pick<RenderReport, "at" | "errors" | "flows"> | null;
  } | null;
  published: { number: number; systemVersion: string | null }[];
};

type Flows = RenderReport["flows"];
type Problem = RenderReport["errors"][number];

const REFRESH = 3000;

export function CanvasView({ data }: { data: CanvasData }) {
  const router = useRouter();
  const draft = data.draft;

  // Claude writes while people watch: pick up its changes.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH);
    return () => clearInterval(timer);
  }, [router]);

  const { source, problem } = useFrameSource(data.id, null, draft?.revision ?? null);
  const reporter = useRenderReporter(data.id, draft?.revision ?? null);
  const flows = reporter.flows ?? draft?.report?.flows ?? [];

  const meta = draft ? (
    <>
      <Badge>Draft · v{draft.number}</Badge>
      {draft.systemVersion ? <Badge variant="outlined">{`${draft.system}@${draft.systemVersion}`}</Badge> : null}
    </>
  ) : null;

  return (
    <>
      <PageHeader breadcrumbs={[<Breadcrumb key="all" render={<Link href="/app-design" />}>All canvases</Breadcrumb>]} title={data.title} meta={meta} />
      <div className="min-h-0 flex-1 overflow-auto bg-secondary">
        {!draft || !draft.files.length ? (
          <EmptyState
            className="py-16"
            icon={<Browser />}
            title="Nothing on this canvas yet"
            description="Claude builds a canvas over MCP: screens, flows and mocks on the Slash app system. They show up here as it writes them."
          />
        ) : draft.problem ? (
          <Notice title="Prototypes can't render here yet" detail={draft.problem} />
        ) : problem ? (
          <Notice title="Couldn't load the prototype" detail={problem} />
        ) : !source ? (
          <div className="p-6 text-label-14 text-secondary">Loading the prototype…</div>
        ) : (
          <Board data={data} draft={draft} source={source} flows={flows} onMessage={reporter.onMessage} problems={reporter.problems} />
        )}
      </div>
    </>
  );
}

type Draft = NonNullable<CanvasData["draft"]>;

function Board({ data, draft, source, flows, onMessage, problems }: { data: CanvasData; draft: Draft; source: FrameSource; flows: Flows; onMessage: (id: string, m: FrameMessage) => void; problems: Problem[] }) {
  // One awake frame at a time: the playing Prototype, or one step's frame.
  const [awake, setAwake] = useState<string | null>(null);
  const [resets, setResets] = useState<Record<string, number>>({});
  const restart = useCallback((id: string) => setResets((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 })), []);
  // Waking a frame puts the awake one back to sleep, from its step again.
  const wake = useCallback(
    (id: string | null) => {
      if (awake && awake !== id) restart(awake);
      setAwake(id);
    },
    [awake, restart],
  );

  // Without a layout yet, the first flow plays on its own.
  const topics: NonNullable<Structure["topics"]> = draft.structure.topics?.length
    ? draft.structure.topics
    : [{ key: "prototype", title: "Prototype", sections: flows[0] ? [{ key: "prototype", kind: "prototype", title: "Prototype", flow: flows[0].file }] : [] }];

  const reported = [...problems, ...(draft.report?.errors ?? [])];
  const seen = new Set<string>();
  const unique = reported.filter((p) => {
    const k = `${p.phase}|${p.file}|${p.message}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const missing = Object.entries(draft.missingImports);

  return (
    <div className="flex flex-col gap-10 p-6">
      {unique.length || missing.length ? (
        <section aria-label="Problems" className="flex max-w-240 flex-col gap-2 rounded-md bg-warning p-4 material-small material-warning">
          <span className="flex items-center gap-2 text-label-14-medium text-warning">
            <Warning className="size-icon-md" /> The prototype has problems Claude can see in canvases_get
          </span>
          <ul className="flex flex-col gap-1">
            {missing.map(([file, imports]) => (
              <li key={file} className="text-mono-label-12 text-primary">
                {file}: imports {imports.join(", ")}, which {imports.length === 1 ? "isn't" : "aren't"} in the draft
              </li>
            ))}
            {unique.slice(0, 12).map((p) => (
              <li key={`${p.phase}|${p.file}|${p.message}`} className="text-mono-label-12 whitespace-pre-wrap text-primary">
                {p.file ? `${p.file}: ` : ""}
                {p.message}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {topics.map((topic) => (
        <section key={topic.key} aria-labelledby={`topic-${topic.key}`} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id={`topic-${topic.key}`} className="text-heading-20-semibold">
              {topic.title}
            </h2>
            {topic.note ? <p className="max-w-170 text-body-14 text-secondary">{topic.note}</p> : null}
          </div>
          <div className="flex flex-wrap items-start gap-6">
            {topic.sections.map((section) =>
              section.kind === "prototype" ? (
                <PrototypeSection
                  key={section.key}
                  id={`proto:${topic.key}/${section.key}`}
                  title={section.title}
                  flow={section.flow}
                  flows={flows}
                  source={source}
                  awake={awake}
                  wake={wake}
                  restart={restart}
                  resetKey={resets[`proto:${topic.key}/${section.key}`] ?? 0}
                  onMessage={onMessage}
                />
              ) : (
                <FlowSection
                  key={section.key}
                  id={`flow:${topic.key}/${section.key}`}
                  title={section.title}
                  flow={flows.find((f) => f.file === section.flow) ?? null}
                  file={section.flow}
                  source={source}
                  awake={awake}
                  wake={wake}
                  resets={resets}
                  onMessage={onMessage}
                />
              ),
            )}
            {topic.sections.length ? null : <p className="text-body-14 text-secondary">No sections yet. Claude adds them with sections_set.</p>}
          </div>
        </section>
      ))}
      <p className="text-label-12 text-tertiary">
        {data.title} · draft v{draft.number} · {draft.files.length} files · {`${draft.system}@${draft.systemVersion}`}
      </p>
    </div>
  );
}

type SectionProps = {
  id: string;
  title: string;
  source: FrameSource;
  awake: string | null;
  wake: (id: string | null) => void;
  onMessage: (id: string, m: FrameMessage) => void;
};

function PrototypeSection({ id, title, flow, flows, source, awake, wake, restart, resetKey, onMessage }: SectionProps & { flow: string; flows: Flows; resetKey: number; restart: (id: string) => void }) {
  const playing = awake === id;
  const [step, setStep] = useState<string | null>(null);
  const steps = flows.find((f) => f.file === flow)?.steps ?? [];
  const current = steps.find((s) => s.key === step);

  const handle = useCallback(
    (m: FrameMessage) => {
      if (m.type === "ready") setStep(m.step);
      if (m.type === "step") setStep(m.step);
      onMessage(id, m);
    },
    [id, onMessage],
  );

  return (
    <div className="flex w-180 flex-col gap-2">
      <div className="flex min-h-control-md items-center gap-2">
        <span className="text-label-14-medium">{title}</span>
        <span className="text-label-13 text-secondary">{current ? `▶ ${current.title}` : flow}</span>
        <span className="ml-auto flex items-center gap-1">
          {playing ? (
            <>
              <Button size="sm" variant="ghost" icon={<ArrowCounterClockwise />} onClick={() => restart(id)}>
                Restart
              </Button>
              <Button size="sm" icon={<Stop />} onClick={() => wake(null)}>
                Stop
              </Button>
            </>
          ) : (
            <Button size="sm" variant="cta" icon={<Play />} onClick={() => wake(id)}>
              Play
            </Button>
          )}
        </span>
      </div>
      <PrototypeFrame
        source={source}
        boot={{ mode: "prototype", flow }}
        interactive={playing}
        resetKey={resetKey}
        title={`${title}, the prototype`}
        onMessage={handle}
        className="rounded-md material-medium"
      />
    </div>
  );
}

function FlowSection({ id, title, flow, file, source, awake, wake, resets, onMessage }: SectionProps & { flow: Flows[number] | null; file: string; resets: Record<string, number> }) {
  const [blocked, setBlocked] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-control-md items-center gap-2">
        <span className="text-label-14-medium">{title}</span>
        <span className="text-label-13 text-secondary">{flow ? `${flow.steps.length} steps` : file}</span>
        {blocked ? <span className="text-label-13 text-secondary">Leaving the screen is blocked here; Play continues in the Prototype.</span> : null}
      </div>
      {flow ? (
        <div className="flex flex-wrap gap-4">
          {flow.steps.map((s, i) => {
            const frameId = `${id}/${s.key}`;
            return (
              <figure key={s.key} className="m-0 flex w-90 flex-col gap-1.5">
                <LazyFrame>
                  <PrototypeFrame
                    source={source}
                    boot={{ mode: "step", flow: file, step: s.key }}
                    interactive={awake === frameId}
                    resetKey={resets[frameId] ?? 0}
                    title={`${title}, step ${i + 1}: ${s.title}`}
                    onWake={() => wake(frameId)}
                    onMessage={(m) => {
                      if (m.type === "blocked") setBlocked(m.to);
                      onMessage(frameId, m);
                    }}
                    className={awake === frameId ? "rounded-md material-medium material-info" : "rounded-md material-small"}
                  />
                </LazyFrame>
                <figcaption className="text-label-13 text-secondary">
                  {i + 1}. {s.title} <span className="text-mono-label-12 text-tertiary">{s.route}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <p className="text-body-14 text-secondary">The steps show once the Prototype has loaded {file}.</p>
      )}
    </div>
  );
}

/** Mounts its frame once it's near the screen, and keeps it. */
function LazyFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { rootMargin: "400px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen]);
  return (
    <div ref={ref} className="aspect-[1280/800] w-full rounded-md bg-primary">
      {seen ? children : null}
    </div>
  );
}

function Notice({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="m-6 flex max-w-170 flex-col gap-1 rounded-md bg-primary p-4 material-small">
      <span className="text-label-14-medium">{title}</span>
      <span className="text-body-14 text-secondary">{detail}</span>
    </div>
  );
}

// ---- What the frames found ------------------------------------------------------------

/**
 * Collects what the draft's frames report, errors and flows, and sends it to the server once things
 * settle, so Claude can read it in canvases_get. Each revision of the draft starts clean.
 */
function useRenderReporter(canvasId: string, revision: string | null) {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [flows, setFlows] = useState<Flows | null>(null);
  const [settled, setSettled] = useState(0);
  const sent = useRef<string | null>(null);
  const [tracked, setTracked] = useState(revision);

  if (tracked !== revision) {
    setTracked(revision);
    setProblems([]);
    setFlows(null);
  }

  const onMessage = useCallback((_frame: string, m: FrameMessage) => {
    if (m.type === "error") {
      // Several frames, or a frame started over, report the same error: keep one.
      setProblems((list) =>
        list.length >= 30 || list.some((p) => p.phase === m.phase && p.file === m.file && p.message === m.message)
          ? list
          : [...list, { phase: m.phase, file: m.file, message: m.message }],
      );
      setSettled((n) => n + 1);
    } else if (m.type === "flows") {
      setFlows(m.flows.map((f) => ({ file: f.file, title: f.title, steps: f.steps.map((s) => ({ key: s.key, title: s.title, route: s.route })) })));
    } else if (m.type === "ready") {
      setSettled((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    if (!revision || !settled) return;
    const timer = setTimeout(() => {
      const payload = { errors: problems, flows: flows ?? [] };
      const key = `${revision}:${JSON.stringify(payload)}`;
      if (sent.current === key) return;
      sent.current = key;
      reportRender(canvasId, revision, payload).catch(() => {
        sent.current = null;
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, [canvasId, revision, settled, problems, flows]);

  return { problems, flows, onMessage };
}
