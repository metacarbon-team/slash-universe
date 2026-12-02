// Frame keys: how a comment names the frame it's pinned to. A key is made of the layout's own keys,
// which Claude sets and is told never to rename once people may have commented, so the same frame
// has the same key in every version and a thread finds its frame again after a publish.
//
//   <topic>/<section>            a topic's Prototype
//   <topic>/<section>/<step>     one step's frame in a Flow section
//
// Topic and section keys come from topics_set and sections_set (lowercase letters, numbers and
// dashes). Step keys come from the flow's code: a step's `key`, or its title in lowercase with
// dashes. None of them hold a slash, so a key splits back into its parts.

export type FrameKey = string;

export const prototypeFrameKey = (topic: string, section: string): FrameKey => `${topic}/${section}`;

export const stepFrameKey = (topic: string, section: string, step: string): FrameKey => `${topic}/${section}/${step}`;

/** A key's parts: a Prototype's has no step. */
export function parseFrameKey(key: FrameKey): { topic: string; section: string; step: string | null } | null {
  const parts = key.split("/");
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => !p)) return null;
  return { topic: parts[0], section: parts[1], step: parts[2] ?? null };
}
