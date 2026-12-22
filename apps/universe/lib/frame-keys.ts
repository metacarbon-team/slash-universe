// Frame keys: how a comment names the frame it's pinned to. A key is made of the layout's own keys,
// which Claude sets and is told never to rename once people may have commented, so the same frame
// has the same key in every version and a thread finds its frame again after a publish.
//
//   <topic>/<section>            a topic's Prototype
//   <topic>/<section>/<step>     one step's frame in a Flow section
//   <topic>/~<part>              a part of a component's spec page that isn't a frame, like ~parts
//
// Topic and section keys come from topics_set and sections_set (lowercase letters, numbers and
// dashes). Step keys come from the flow's code: a step's `key`, or its title in lowercase with
// dashes. None of them hold a slash, so a key splits back into its parts.

export type FrameKey = string;

/**
 * The parts of a spec page comments can go on, besides its frames. The ~ keeps them apart from
 * section keys, which start with a letter or a number.
 */
export const SPEC_PARTS = { about: "About", playground: "Playground", parts: "Parts", states: "States", anatomy: "Anatomy", behavior: "Behavior" } as const;
export type SpecPartKey = keyof typeof SPEC_PARTS;

export const specFrameKey = (topic: string, part: SpecPartKey): FrameKey => `${topic}/~${part}`;

/** The spec part a section key names, like ~parts, or null for a section's own key. */
export function specPartOf(section: string): SpecPartKey | null {
  const part = section.startsWith("~") ? section.slice(1) : "";
  return Object.hasOwn(SPEC_PARTS, part) ? (part as SpecPartKey) : null;
}

export const prototypeFrameKey = (topic: string, section: string): FrameKey => `${topic}/${section}`;

export const stepFrameKey = (topic: string, section: string, step: string): FrameKey => `${topic}/${section}/${step}`;

/** A key's parts: a Prototype's has no step. */
export function parseFrameKey(key: FrameKey): { topic: string; section: string; step: string | null } | null {
  const parts = key.split("/");
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => !p)) return null;
  return { topic: parts[0], section: parts[1], step: parts[2] ?? null };
}
