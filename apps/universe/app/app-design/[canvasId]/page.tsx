// One canvas, as a board of its version's frames. It shows the latest published version, or the
// draft until there is one; ?v=2 picks a published version and ?v=draft the draft. The page's data
// is records only, refreshed every few seconds so Claude's writes show up; the frames' signed links
// come from a server action, never from here.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import type { CanvasVersion } from "@/db/schema";
import type { Comment } from "@/db/schema";
import { AccountMenu } from "@/components/account-menu";
import { InlineScript } from "@/components/inline-script";
import { requireUser, type Viewer } from "@/lib/auth";
import { getCanvas, type CanvasWithVersions } from "@/lib/canvases";
import { isUnread, listThreads, readTimes, shownThreads } from "@/lib/comments";
import { getDraft, getVersion, listDraftFiles, missingImports, revisionOf } from "@/lib/drafts";
import { listAssignable } from "@/lib/members";
import { getPeople, type Person } from "@/lib/people";
import { listPresent } from "@/lib/presence";
import { latestPins, missingRuntime } from "@/lib/prototypes/runtimes";
import { hasRole } from "@/lib/roles";
import { applySavedTheme } from "../../design-systems/internal-app/_review/theme";
import { FollowSavedTheme } from "../../design-systems/internal-app/_review/theme-switcher";
import { CanvasView, type CanvasData, type CommentView, type PersonView, type ShownVersion, type ThreadView } from "./canvas-view";

export async function generateMetadata({ params }: PageProps<"/app-design/[canvasId]">): Promise<Metadata> {
  const { canvasId } = await params;
  const canvas = z.uuid().safeParse(canvasId).success ? await getCanvas(canvasId) : null;
  return { title: canvas ? `${canvas.title} · App design` : "App design" };
}

export default async function CanvasPage({ params, searchParams }: PageProps<"/app-design/[canvasId]">) {
  const viewer = await requireUser();
  const { canvasId } = await params;
  const { v, thread, page } = await searchParams;
  if (!z.uuid().safeParse(canvasId).success) notFound();
  const canvas = await getCanvas(canvasId);
  if (!canvas) notFound();

  const published = canvas.versions.filter((version) => version.status === "published");
  const asked = typeof v === "string" ? v : null;
  const number = asked && /^\d{1,6}$/.test(asked) ? Number(asked) : null;
  const pick = asked === "draft" ? null : (published.find((p) => p.number === number) ?? published.at(-1) ?? null);

  const version = pick ? await getVersion(canvasId, pick.number) : await getDraft(canvasId);
  const canEdit = hasRole(viewer.role, "builder") && !canvas.archivedAt;
  const [shown, { threads, me }, assignable, assigneePeople, viewerPeople, present] = await Promise.all([
    version ? (version.status === "draft" ? draftShown(version) : publishedShown(version)) : null,
    threadViews(canvas, version, viewer),
    canEdit ? listAssignable() : [],
    canvas.assigneeId ? getPeople([canvas.assigneeId]) : new Map<string, Person>(),
    // The cached lookup, not getPerson: the page refreshes every few seconds.
    getPeople([viewer.userId]),
    listPresent(canvasId, viewer.userId),
  ]);
  const person = viewerPeople.get(viewer.userId);
  const assignee = canvas.assigneeId ? assigneePeople.get(canvas.assigneeId) : null;
  const focus = typeof thread === "string" && z.uuid().safeParse(thread).success ? thread : null;

  const data: CanvasData = {
    id: canvas.id,
    // The page the board opens on (?page=); the first page when it names none, or one this version doesn't have.
    page: typeof page === "string" && /^[a-z0-9][a-z0-9-]{0,47}$/.test(page) ? page : null,
    title: canvas.title,
    description: canvas.description,
    links: canvas.links,
    canEditLinks: canEdit,
    status: canvas.status,
    assignee: assignee ? { id: assignee.id, name: assignee.name, imageUrl: assignee.imageUrl } : null,
    assignable: assignable.map((p) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl })),
    archivedAt: canvas.archivedAt?.toISOString() ?? null,
    reportsRenders: hasRole(viewer.role, "builder") && !canvas.archivedAt,
    // New threads go on the draft and the latest version, the ones people review.
    comments: {
      threads,
      me,
      focus,
      latest: published.at(-1)?.number ?? null,
      canStart: !canvas.archivedAt && Boolean(version && (version.status === "draft" || version.id === published.at(-1)?.id)),
      canReply: !canvas.archivedAt,
    },
    // Who has the canvas open, the most recent first; the viewer is always one of them.
    present: present.map((p) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl, page: p.page, idle: p.idle, you: p.id === viewer.userId })),
    shown,
    versions: canvas.versions.map((row) => ({
      number: row.number,
      status: row.status,
      systemVersion: row.systemVersion,
      at: (row.publishedAt ?? row.updatedAt).toISOString(),
    })),
  };

  return (
    <>
      {/* The canvas follows the theme picked in the design system space, panels included. */}
      <InlineScript html={applySavedTheme} />
      <FollowSavedTheme />
      <CanvasView data={data} account={<AccountMenu person={person ?? { name: "Signed in", email: null, imageUrl: null }} role={viewer.role} />} />
    </>
  );
}

/** The threads this version shows, with names to show and what the viewer may do, and the viewer. */
async function threadViews(canvas: CanvasWithVersions, version: CanvasVersion | null, viewer: Viewer): Promise<{ threads: ThreadView[]; me: PersonView }> {
  const [all, reads] = version ? await Promise.all([listThreads(canvas.id), readTimes(viewer.userId, canvas.id)]) : [[], new Map<string, Date>()];
  const threads = version ? shownThreads(all, version) : [];
  const people = await getPeople([viewer.userId, ...threads.flatMap((t) => [t.root.authorId, ...(t.root.resolvedBy ? [t.root.resolvedBy] : []), ...t.replies.map((r) => r.authorId)])]);
  const versions = new Map(canvas.versions.map((v) => [v.id, v]));
  const builder = hasRole(viewer.role, "builder");
  const views = threads.map(({ root, replies, number }) => {
    const on = versions.get(root.versionId);
    const fromOthers = [root, ...replies].filter((c) => c.authorId !== viewer.userId).at(-1);
    return {
      ...commentView(root, people),
      number,
      frameKey: root.frameKey,
      page: root.page,
      x: root.x ?? 0.5,
      y: root.y ?? 0.5,
      version: on ? { number: on.number, status: on.status } : null,
      resolved: root.resolvedAt ? { by: personView(root.resolvedBy!, people), at: root.resolvedAt.toISOString() } : null,
      replies: replies.map((r) => commentView(r, people)),
      canResolve: !canvas.archivedAt && (builder || root.authorId === viewer.userId),
      unread: isUnread({ root, replies }, viewer.userId, reads.get(root.id)),
      lastFromOthers: fromOthers ? fromOthers.createdAt.toISOString() : null,
    };
  });
  return { threads: views, me: personView(viewer.userId, people) };
}

function personView(id: string, people: Map<string, Person>): PersonView {
  const person = people.get(id);
  return { id, name: person?.name ?? "Someone who left", imageUrl: person?.imageUrl ?? null };
}

function commentView(c: Comment, people: Map<string, Person>): CommentView {
  return { id: c.id, author: personView(c.authorId, people), via: c.via, body: c.body, at: c.createdAt.toISOString() };
}

/** The draft follows the latest runtimes this deployment published. */
async function draftShown(draft: CanvasVersion): Promise<ShownVersion> {
  const files = await listDraftFiles(draft.id);
  const pins = latestPins(draft.system);
  const revision = files.length && pins ? revisionOf(files, pins) : null;
  const report = draft.renderReport;
  return {
    status: "draft",
    number: draft.number,
    system: draft.system,
    systemVersion: pins?.system.version ?? null,
    revision,
    files: files.map((f) => f.path),
    missingImports: missingImports(files),
    structure: draft.structure,
    problem: pins ? null : missingRuntime(draft.system),
    report: report && revision && report.revision === revision ? { at: report.at, errors: report.errors, flows: report.flows } : null,
  };
}

/** A published version keeps the files and runtimes it was frozen with. */
function publishedShown(version: CanvasVersion): ShownVersion {
  const files = Object.entries(version.files).map(([path, f]) => ({ path, moduleHash: f.module, imports: f.imports }));
  const revision = files.length && version.runtime ? revisionOf(files, version.runtime) : null;
  const report = version.renderReport;
  return {
    status: "published",
    number: version.number,
    system: version.system,
    systemVersion: version.systemVersion,
    revision,
    files: files.map((f) => f.path).sort(),
    missingImports: missingImports(files),
    structure: version.structure,
    problem: version.runtime ? null : "This version was published without its runtimes, so it can't render.",
    report: report && revision && report.revision === revision ? { at: report.at, errors: report.errors, flows: report.flows } : null,
  };
}
