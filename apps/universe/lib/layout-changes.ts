// The rules for changing a draft's layout (pages, topics, sections), as plain functions from one
// structure to the next. lib/drafts.ts saves what they return, with its activity row; they touch
// nothing themselves, so they run anywhere, tests included. A refusal is a DraftProblem, whose
// message tells Claude or the person what to change.

import type { Structure, StructureDirection, StructurePage, StructureSection, StructureVariant, TopicSpec } from "@/db/schema";
import { componentFrame, DEFAULT_PAGE, pageId, pagesOf, withPages } from "./structure";

/** A refusal whose message is for Claude or the person: what to change. */
export class DraftProblem extends Error {}

export type PageInput = { key: string; title: string; kind: StructurePage["kind"]; note?: string; from?: string };
export type TopicInput = { key: string; title: string; note?: string; parent?: string; variant?: StructureVariant; block?: string; base?: string };
export type SectionInput = StructureSection;
export type DirectionInput = StructureDirection;

/** Directions in one topic, A to F: more is a different question, better asked in its own topic. */
export const DIRECTION_LIMIT = 6;

const listKeys = (items: { key: string }[]) => items.map((i) => i.key).join(", ") || "none yet";

function uniqueKeys(items: { key: string }[], what: string, scope = "keys are unique") {
  const keys = new Set<string>();
  for (const item of items) {
    if (keys.has(item.key)) throw new DraftProblem(`Two ${what} have the key ${item.key}; ${scope}.`);
    keys.add(item.key);
  }
  return keys;
}

/**
 * Sets the canvas's pages, in order. A page that keeps its key keeps its topics, and one renamed
 * with from takes over the topics of the page it was; a new one starts empty. A page with topics can't be left out: move or remove its topics first. A layout from
 * before pages had one page of screens, keyed screens: its topics go to the page with that key, or
 * else the first page of screens, or the first page.
 */
export function withPagesSet(structure: Structure, pages: PageInput[]): Structure {
  uniqueKeys(pages, "pages");
  if (!pages.length) throw new DraftProblem("A canvas has at least one page.");
  const legacy = !structure.pages?.length && structure.topics?.length ? structure.topics : null;
  const existing = new Map((structure.pages ?? []).map((p) => [p.key, p]));
  // A page renamed with from takes that page's topics; its old key is free for another page.
  const sourceOf = (p: PageInput) => p.from ?? p.key;
  const sources = new Set<string>();
  for (const p of pages) {
    if (p.from && !existing.has(p.from)) throw new DraftProblem(`${p.key} is renamed from ${p.from}, but no page has that key. Pages: ${listKeys([...existing.values()])}.`);
    const source = sourceOf(p);
    if (sources.has(source) && existing.has(source)) throw new DraftProblem(`Two pages take the topics of ${source}; one page can go to one key.`);
    sources.add(source);
  }
  const dropped = [...existing.values()].filter((p) => !sources.has(p.key) && p.topics.length);
  if (dropped.length) {
    throw new DraftProblem(
      `${dropped.map((p) => `${p.key} still has topics (${listKeys(p.topics)})`).join("; ")}. Move them to another page with topics_set, or remove them, then set the pages.`,
    );
  }
  const home = legacy ? (pages.find((p) => p.key === DEFAULT_PAGE.key) ?? pages.find((p) => p.kind === "screens") ?? pages[0]).key : null;
  // A page keeps its id through a rename, so its comments stay with it. A new page's is its key, or
  // when a renamed page has that one, the key and a number: a tilde never appears in a key.
  const ids = new Set([...existing.values()].map(pageId));
  const idFor = (p: PageInput) => {
    const before = existing.get(sourceOf(p));
    if (before) return pageId(before);
    if (p.key === home) return DEFAULT_PAGE.key;
    let id = p.key;
    for (let n = 2; ids.has(id); n++) id = `${p.key}~${n}`;
    ids.add(id);
    return id;
  };
  return withPages(
    structure,
    pages.map((p) => {
      const id = idFor(p);
      const topics = p.key === home && legacy ? legacy : (existing.get(sourceOf(p))?.topics ?? []);
      return {
        key: p.key,
        title: p.title,
        kind: p.kind,
        ...(p.note ? { note: p.note } : {}),
        ...(id !== p.key ? { id } : {}),
        // A page that turns into screens drops its frame sizes: screens run in a window.
        topics: p.kind === "screens" ? asScreens(topics) : topics,
      };
    }),
  );
}

/** Topics as a screens page keeps them: no frame sizes, and no parents or variants, since screens aren't a tree. */
const asScreens = (topics: StructurePage["topics"]) =>
  topics.map((t) => {
    const topic = { ...t, sections: t.sections.map((s) => { const section = { ...s }; delete section.frame; return section; }) };
    delete topic.parent;
    delete topic.variant;
    delete topic.block;
    delete topic.base;
    delete topic.spec;
    return topic;
  });

/**
 * Sets one page's topics, in order. A topic that keeps its key keeps its sections, and one that's on
 * another page moves here with them, so its frames keep their keys and comments. A topic left out is
 * removed. With one page, the page can go unnamed; with none, the topics start a page of screens.
 */
export function withTopicsSet(structure: Structure, topics: TopicInput[], pageKey?: string): Structure {
  const keys = uniqueKeys(topics, "topics");
  const pages = pagesOf(structure).map((p) => ({ ...p }));
  if (!pages.length) pages.push({ ...DEFAULT_PAGE, topics: [] });
  const page = pageKey ? pages.find((p) => p.key === pageKey) : pages.length === 1 ? pages[0] : null;
  if (!page) {
    throw new DraftProblem(
      pageKey
        ? `No page has the key ${pageKey}. Pages: ${listKeys(pages)}. Add it with pages_set first.`
        : `The canvas has ${pages.length} pages (${listKeys(pages)}): name the page these topics go on.`,
    );
  }
  checkTree(topics, page.kind);
  const everywhere = new Map(pages.flatMap((p) => p.topics.map((t) => [t.key, t] as const)));
  for (const p of pages) {
    // Topics named here leave the page they were on; this page's own list is replaced below.
    if (p !== page) p.topics = p.topics.filter((t) => !keys.has(t.key));
  }
  const next = topics.map((t) => {
    const was = everywhere.get(t.key);
    return { key: t.key, title: t.title, ...(t.note ? { note: t.note } : {}), ...(t.parent ? { parent: t.parent } : {}),
      ...(t.variant ? { variant: { ...(t.variant.of ? { of: t.variant.of } : {}), title: t.variant.title, ...(t.variant.note ? { note: t.variant.note } : {}) } } : {}),
      ...(t.block ? { block: t.block } : {}), ...(t.base ? { base: t.base } : {}),
      ...(was?.spec ? { spec: was.spec } : {}),
      ...(was?.directions?.length ? { directions: was.directions } : {}), sections: was?.sections ?? [] };
  });
  // A topic that moved from a components page leaves its frame sizes and parent behind: screens run in a window, in a column.
  page.topics = page.kind === "screens" ? asScreens(next) : next;
  return withPages(structure, pages);
}

/**
 * A components page can be a tree: a topic names the component it's a part of as `parent`, another
 * topic on the same page. Screens pages are a column of topics, with no parents.
 */
function checkTree(topics: TopicInput[], kind: StructurePage["kind"]) {
  const byKey = new Map(topics.map((t) => [t.key, t]));
  for (const t of topics) {
    if ((t.block || t.base) && kind !== "components") throw new DraftProblem(`${t.key} names a ${t.block ? "block" : "base"}, but only topics on a components page are components.`);
    if (t.base && !t.block) throw new DraftProblem(`${t.key} names ${t.base} as its base but no block: base says which system component the block changes.`);
  }
  for (const t of topics) {
    if (!t.parent) continue;
    if (kind !== "components") throw new DraftProblem(`${t.key} names a parent, but only topics on a components page can be parts of another.`);
    if (t.parent === t.key) throw new DraftProblem(`${t.key} names itself as its parent.`);
    if (!byKey.has(t.parent)) throw new DraftProblem(`${t.key}'s parent ${t.parent} isn't one of these topics. Topics: ${listKeys(topics)}.`);
  }
  for (const t of topics) {
    const seen = new Set<string>([t.key]);
    for (let p = t.parent; p; p = byKey.get(p)?.parent) {
      if (seen.has(p)) throw new DraftProblem(`${t.key}'s parents go round in a loop through ${p}; a part can't contain the component it's in.`);
      seen.add(p);
    }
  }
  checkVariants(topics, kind);
}

/**
 * Variants of a whole component: root topics, each with its own tree. The first leaves `of` out and
 * the rest name it, so B and C always say which A they rival.
 */
function checkVariants(topics: TopicInput[], kind: StructurePage["kind"]) {
  const byKey = new Map(topics.map((t) => [t.key, t]));
  for (const t of topics) {
    if (!t.variant) continue;
    if (kind !== "components") throw new DraftProblem(`${t.key} is a variant, but only whole components on a components page have variants.`);
    if (t.parent) throw new DraftProblem(`${t.key} is a variant and a part of ${t.parent}: variants are of a whole component. Give the part's variant its own tree from the root, or show the difference as states.`);
    const of = t.variant.of;
    if (!of) continue;
    const first = byKey.get(of);
    if (of === t.key) throw new DraftProblem(`${t.key} names itself as the variant it's of; leave of out on the first variant.`);
    if (!first) throw new DraftProblem(`${t.key} is a variant of ${of}, which isn't one of these topics. Topics: ${listKeys(topics)}.`);
    if (!first.variant || first.variant.of) throw new DraftProblem(`${t.key} is a variant of ${of}, but ${of} isn't a first variant: give ${of} a variant with no of, and name it from the others.`);
  }
  const counts = new Map<string, number>();
  for (const t of topics) {
    const first = t.variant ? (t.variant.of ?? t.key) : null;
    if (first) counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  for (const [first, count] of counts) {
    if (count > DIRECTION_LIMIT) throw new DraftProblem(`${first} has ${count} variants; ${DIRECTION_LIMIT} at most.`);
  }
}

/**
 * Sets one component's spec: its playground's settings, its parts, its anatomy and its behavior. What's
 * passed replaces that part of the spec, and what's left out stays, so each can be written on its own.
 * Links between them are checked here; what's still missing is componentProblems' to say.
 */
export function withSpecSet(structure: Structure, topicKey: string, spec: TopicSpec): Structure {
  const pages = pagesOf(structure).map((p) => ({ ...p, topics: p.topics.map((t) => ({ ...t })) }));
  const page = pages.find((p) => p.topics.some((t) => t.key === topicKey));
  const topic = page?.topics.find((t) => t.key === topicKey);
  if (!page || !topic) throw new DraftProblem(`No topic has the key ${topicKey}. Topics: ${listKeys(pages.flatMap((p) => p.topics))}.`);
  if (page.kind !== "components") throw new DraftProblem(`${topicKey} is on ${page.key}, a page of screens; only a component on a components page has a spec.`);

  const props = new Map<string, NonNullable<TopicSpec["controls"]>[number]>();
  for (const c of spec.controls ?? []) {
    if (props.has(c.prop)) throw new DraftProblem(`Two controls set ${c.prop}; each prop has one.`);
    props.set(c.prop, c);
    if (c.type === "enum") {
      if (!c.options || c.options.length < 2) throw new DraftProblem(`The control ${c.prop} is an enum, so it needs two options or more.`);
      if (c.default !== undefined && !c.options.includes(String(c.default))) throw new DraftProblem(`The control ${c.prop} starts at ${c.default}, which isn't one of its options: ${c.options.join(", ")}.`);
    } else if (c.options) throw new DraftProblem(`The control ${c.prop} is ${c.type}, so it takes no options; make it an enum.`);
    if (c.default !== undefined && (typeof c.default === "boolean") !== (c.type === "boolean")) throw new DraftProblem(`The control ${c.prop} is ${c.type}, but its default is ${JSON.stringify(c.default)}.`);
    // width sets the playground's slot, so what it can be has to be a number of px.
    if (c.prop === "width") {
      if (c.type === "boolean") throw new DraftProblem(`The control width is a switch, but it sets the playground's slot, in px. Make it an enum of widths, like 320, 400 and 560, or name the prop something else.`);
      const wrong = [...(c.options ?? []), ...(c.default === undefined || c.default === "" ? [] : [String(c.default)])].find((v) => !(Number(v) > 0 && Number.isFinite(Number(v))));
      if (wrong !== undefined) throw new DraftProblem(`The control width sets the playground's slot, in px, so it can't be ${JSON.stringify(wrong)}. Use plain numbers, like "400", or name the prop something else.`);
    }
  }
  for (const c of props.values()) {
    if (c.under === undefined) {
      if (c.is) throw new DraftProblem(`The control ${c.prop} has is without under. Name the enum control it's under.`);
      continue;
    }
    const over = props.get(c.under);
    if (!over || over.type === "text") throw new DraftProblem(`The control ${c.prop} is under ${c.under}, which isn't one of these boolean or enum controls.`);
    if (over.type === "enum" && !c.is?.length) throw new DraftProblem(`The control ${c.prop} is under the enum ${c.under}. Say which of its values it shows for with is.`);
    if (over.type === "boolean" && c.is) throw new DraftProblem(`The control ${c.prop} is under the switch ${c.under}, so it takes no is: it shows while that's on.`);
    const unknown = c.is?.find((v) => !over.options?.includes(v));
    if (unknown !== undefined) throw new DraftProblem(`The control ${c.prop} shows for ${unknown}, which isn't one of ${c.under}'s options.`);
    if (over.under !== undefined) throw new DraftProblem(`The control ${c.prop} is under ${c.under}, which is under ${over.under}; one level at most.`);
  }
  for (const p of spec.parts ?? []) {
    if (p.topic === undefined) continue;
    if (p.topic === topicKey) throw new DraftProblem(`The part ${p.name} points at ${topicKey}, the component it's in.`);
    if (!page.topics.some((t) => t.key === p.topic)) throw new DraftProblem(`The part ${p.name} points at the topic ${p.topic}, which isn't on ${page.key}. Topics: ${listKeys(page.topics)}.`);
  }
  if (spec.anatomy) {
    const marked = spec.anatomy.items.flatMap((i) => (i.part ? [i.part] : []));
    const twice = marked.find((m, i) => marked.indexOf(m) !== i);
    if (twice) throw new DraftProblem(`Two anatomy items point at data-part ${twice}; each number points at its own part.`);
    for (const ref of spec.anatomy.states ?? []) {
      const [section, step, ...more] = ref.split("/");
      if (!step || more.length) throw new DraftProblem(`The anatomy state ${ref} isn't <section>/<step>.`);
      if (!topic.sections.some((s) => s.key === section && s.kind === "flow")) throw new DraftProblem(`The anatomy state ${ref} names ${section}, which isn't a Flow section of ${topicKey}. Sections: ${listKeys(topic.sections)}. Set them first with sections_set.`);
    }
  }
  topic.spec = { ...topic.spec, ...spec };
  return withPages(structure, pages);
}

/**
 * Sets one topic's sections, in order: a Prototype section and a Flow section per flow. On a
 * components page, the Prototype is the component's playground and each Flow a row of its states,
 * and a section can set its frame's size.
 *
 * With directions, the topic is several ways of solving the same thing, a row each, lettered in
 * order: every section names its direction, and each direction has at most one Prototype. Without
 * them, the topic is one row. Section keys stay unique across the whole topic, so a frame's key
 * doesn't change when its section moves to another direction.
 */
export function withSectionsSet(structure: Structure, topicKey: string, sections: SectionInput[], directions?: DirectionInput[]): Structure {
  uniqueKeys(sections, "sections", "keys are unique within a topic");
  const ways = directions?.length ? directions : null;
  if (ways) {
    if (ways.length > DIRECTION_LIMIT) throw new DraftProblem(`A topic has ${DIRECTION_LIMIT} directions at most; split the rest into another topic.`);
    const keys = uniqueKeys(ways, "directions", "keys are unique within a topic");
    const loose = sections.filter((s) => !s.direction || !keys.has(s.direction));
    if (loose.length) {
      throw new DraftProblem(
        `With directions, every section names one (${listKeys(ways)}): ${loose.map((s) => (s.direction ? `${s.key} names ${s.direction}` : `${s.key} names none`)).join("; ")}.`,
      );
    }
    for (const way of ways) {
      if (sections.filter((s) => s.direction === way.key && s.kind === "prototype").length > 1) {
        throw new DraftProblem(`Direction ${way.key} has more than one Prototype section; each direction has one, which plays its flows.`);
      }
    }
  } else {
    const named = sections.filter((s) => s.direction);
    if (named.length) throw new DraftProblem(`${listKeys(named)} name a direction, but the topic has none: pass directions too, or leave direction out.`);
    if (sections.filter((s) => s.kind === "prototype").length > 1) throw new DraftProblem("A topic has one Prototype section; it plays the topic's flows. For other ways of solving the same thing, use directions.");
  }
  const pages = pagesOf(structure).map((p) => ({ ...p, topics: p.topics.map((t) => ({ ...t })) }));
  const page = pages.find((p) => p.topics.some((t) => t.key === topicKey));
  const topic = page?.topics.find((t) => t.key === topicKey);
  if (!page || !topic) {
    const all = pages.flatMap((p) => p.topics);
    throw new DraftProblem(`No topic has the key ${topicKey}. Topics: ${all.length ? listKeys(all) : "none yet; set them with topics_set"}.`);
  }
  const sized = sections.filter((s) => s.frame);
  if (page.kind === "screens" && sized.length) {
    throw new DraftProblem(
      `${topicKey} is on ${page.key}, a page of screens: its frames are browser windows, so ${listKeys(sized)} can't set a frame size. Sizes are for a components page.`,
    );
  }
  if (ways) topic.directions = ways.map((d) => ({ key: d.key, title: d.title, ...(d.note ? { note: d.note } : {}) }));
  else delete topic.directions;
  topic.sections = sections.map((s) => ({
    key: s.key,
    kind: s.kind,
    title: s.title,
    flow: s.flow,
    ...(s.note ? { note: s.note } : {}),
    ...(page.kind === "components" && s.frame ? { frame: componentFrame(s.frame) } : {}),
    ...(ways && s.direction ? { direction: s.direction } : {}),
  }));
  return withPages(structure, pages);
}
