// SpecTree: everything a component has to support, as a tree. Branches group
// the cases; each leaf is one case, something Claude builds or flags. Lanes on
// the right, like Example and Check, show which cases are covered.
//
//   SpecTree
//   ├─ header   when there are lanes: "Part", then a column per lane
//   ├─ tree     the root, then each level of branches in a column of its own
//   │  └─ leaf  one row: the case, a dotted leader, and a mark per lane
//   └─ footer   how many cases, how many fully covered, and each lane's count
//
//   <SpecTree
//     lanes={["Example", "Check"]}
//     tree={{
//       label: "Button",
//       children: [
//         { label: "Keyboard", children: [{ label: "Enter", coverage: [true, true] }, { label: "Space", coverage: [false, true] }] },
//         { label: "Errors", children: [{ label: "None", none: true }] },
//       ],
//     }}
//   />

import { cn } from "../lib/tv";

export type SpecTreeNode = {
  label: string;
  /** Leave out for a leaf: one case. */
  children?: SpecTreeNode[];
  /**
   * A leaf's lanes, in the tree's lane order: true is covered, false is a gap, and missing ones are
   * gaps. A link is covered too, and its dot goes there, like "#example-sizes" for the canvas showing it.
   */
  coverage?: Array<boolean | string>;
  /** A case that doesn't apply, like None under errors: muted, dashes in the lanes, left out of the counts. */
  none?: boolean;
};

export type SpecTreeProps = {
  tree: SpecTreeNode;
  /** Columns on the right, like ["Example", "Check"]. Leave out for the tree alone. */
  lanes?: string[];
  /** The header over the tree, when there are lanes. */
  label?: string;
  className?: string;
};

const isLeaf = (n: SpecTreeNode) => !n.children?.length;
const leavesOf = (n: SpecTreeNode): SpecTreeNode[] => (isLeaf(n) ? [n] : n.children!.flatMap(leavesOf));

/** The longest branch label at each depth, so every level of branches lines up in one column. */
function branchChars(n: SpecTreeNode, depth = 0, out: number[] = []) {
  if (isLeaf(n)) return out;
  out[depth] = Math.max(out[depth] ?? 0, n.label.length);
  for (const child of n.children!) branchChars(child, depth + 1, out);
  return out;
}

// The root, then first-level groups like Variants or States, then anything deeper.
const BRANCH = ["text-mono-body-13-semibold text-primary", "text-mono-body-13-medium text-primary", "text-secondary"];

/** From a branch into one child: ┬ for the first, ├ for the middle ones, └ for the last, ─ for an only child. */
function Connector({ first, last }: { first: boolean; last: boolean }) {
  return (
    <span aria-hidden className="flex w-3 shrink-0 flex-col">
      <span className={cn("h-2.5 shrink-0 border-b border-primary", !first && "border-l")} />
      <span className={cn("flex-1 border-primary", !last && "border-l")} />
    </span>
  );
}

function Mark({ lane, leaf, index }: { lane: string; leaf: SpecTreeNode; index: number }) {
  const value = leaf.coverage?.[index] ?? false;
  const covered = Boolean(value) && !leaf.none;
  const href = typeof value === "string" && !leaf.none ? value : undefined;
  const mark = (
    // Marks take the content colors, like icons: a dot in primary, a ring or a dash in tertiary, so a
    // gap still reads at 6px in both themes.
    <>
      {leaf.none ? (
        <span aria-hidden className="w-1.5 border-t border-current text-tertiary" />
      ) : covered ? (
        <span aria-hidden className="size-1.5 rounded-full bg-current text-primary" />
      ) : (
        <span aria-hidden className="size-1.5 rounded-full border border-current text-tertiary" />
      )}
      <span className="sr-only">
        {lane}: {leaf.none ? "doesn't apply" : covered ? "covered" : "missing"}
      </span>
    </>
  );
  // Relative, so the sr-only label stays inside its scroller instead of stretching the page.
  const cell = "relative flex w-14 shrink-0 items-center justify-center";
  return href ? (
    <a
      href={href}
      className={cn(cell, "rounded-sm transition outline-none hover:bg-tertiary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus")}
    >
      {mark}
    </a>
  ) : (
    <span className={cell}>{mark}</span>
  );
}

function Leaf({ node, lanes }: { node: SpecTreeNode; lanes: string[] }) {
  return (
    <div className="flex min-w-0 flex-1 gap-2">
      <span className={cn("whitespace-pre", node.none ? "text-tertiary" : "text-primary")}>{node.label}</span>
      {lanes.length ? (
        <>
          <span aria-hidden className="h-2.5 min-w-4 flex-1 border-b border-dotted border-secondary" />
          <span className="flex shrink-0">
            {lanes.map((lane, i) => (
              <Mark key={lane} lane={lane} leaf={node} index={i} />
            ))}
          </span>
        </>
      ) : null}
    </div>
  );
}

function Branch({ node, depth, chars, lanes }: { node: SpecTreeNode; depth: number; chars: number[]; lanes: string[] }) {
  if (isLeaf(node)) return <Leaf node={node} lanes={lanes} />;
  const children = node.children!;
  return (
    <div className="flex min-w-0 flex-1 items-start">
      {/* As wide as the longest label at this depth, plus 8px and at least 16px of line. */}
      <span className="flex shrink-0 gap-2" style={{ width: `calc(${chars[depth]}ch + 24px)` }}>
        <span className={cn("whitespace-pre", BRANCH[Math.min(depth, 2)])}>{node.label}</span>
        <span aria-hidden className="h-2.5 min-w-0 flex-1 border-b border-primary" />
      </span>
      <ul className="flex min-w-0 flex-1 flex-col">
        {children.map((child, i) => (
          <li key={`${i}-${child.label}`} className="flex gap-2">
            <Connector first={i === 0} last={i === children.length - 1} />
            <Branch node={child} depth={depth + 1} chars={chars} lanes={lanes} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function SpecTree({ tree, lanes = [], label = "Part", className }: SpecTreeProps) {
  const cases = leavesOf(tree).filter((l) => !l.none);
  const covered = lanes.map((_, i) => cases.filter((l) => l.coverage?.[i]).length);
  const full = cases.filter((l) => lanes.every((_, i) => l.coverage?.[i])).length;

  return (
    // A raised surface like the canvas playground. Scrolls sideways as a whole, so the header, the
    // lanes and the counts stay lined up.
    <div className={cn("overflow-x-auto rounded-md bg-primary material-small", className)}>
      <div className="flex min-w-min flex-col">
        {lanes.length ? (
          <div className="flex items-center gap-2 border-b border-divider-primary bg-secondary px-4 py-2 text-label-12-medium text-tertiary">
            <span className="flex-1">{label}</span>
            <span className="flex shrink-0">
              {lanes.map((lane) => (
                <span key={lane} className="w-14 text-center">
                  {lane}
                </span>
              ))}
            </span>
          </div>
        ) : null}
        <div className="flex px-4 py-5 text-mono-body-13">
          <Branch node={tree} depth={0} chars={branchChars(tree)} lanes={lanes} />
        </div>
        <div className="flex items-center gap-2 border-t border-divider-secondary px-4 py-2.5 text-label-12 text-secondary">
          <span className="flex-1">
            {plural(cases.length, "case")}
            {lanes.length ? ` · ${full} fully covered` : null}
          </span>
          <span className="flex shrink-0">
            {covered.map((n, i) => (
              <span key={lanes[i]} className="w-14 text-center text-label-12-medium text-primary">
                {n}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
