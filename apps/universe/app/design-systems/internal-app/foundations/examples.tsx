"use client";

// Examples for the foundation pages: the tokens in use, on canvases, as on the component pages.
// One canvas per point a foundation makes, each with a title, a line on when to use it, captions,
// its code and an `example-` anchor. A client module, since canvases are interactive; which
// foundations have examples is in specimen.tsx, for the server.

import { Browser } from "@phosphor-icons/react";
import { Avatar, Button, CanvasPlayground, SegmentedControl } from "@slash-universe/internal-app";

// ---- Radii ------------------------------------------------------------------------------

// Literal class names, so Tailwind sees them in source.
const RADII = [
  { utility: "rounded-xs", px: "3px" },
  { utility: "rounded-sm", px: "4px" },
  { utility: "rounded-md", px: "8px" },
  { utility: "rounded-lg", px: "12px" },
  { utility: "rounded-xl", px: "16px" },
  { utility: "rounded-full" },
];

function RadiusExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-scale"
        title="Scale"
        description="Five steps from 3 to 16px, plus full. Most UI is 4px, small; larger surfaces step up."
        code={RADII.map((r) => `<div className="${r.utility} bg-primary material-small" />`).join("\n")}
      >
        {RADII.map((r) => (
          <CanvasPlayground.Item key={r.utility} caption={[r.utility.replace("rounded-", ""), r.px].filter(Boolean).join(" · ")}>
            <span className={`size-16 bg-primary material-small ${r.utility}`} />
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-in-use"
        title="In use"
        description="Small, 4px, for anything that holds content or takes input. The radius grows with the surface: medium for avatar tiles, large for cards, extra large for the largest. Extra small sits inside a 4px control, and full is only for circles."
        code={[
          `<SegmentedControl label="Show" options={show} />`,
          `<Button>Save draft</Button>`,
          `<Avatar icon={<Browser />} shape="square" />`,
          `<div className="rounded-lg bg-primary p-3 material-medium">…</div>`,
          `<div className="rounded-xl bg-primary material-large">…</div>`,
          `<Avatar name="Maya Chen" />`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="xs · segment">
          <SegmentedControl
            label="Show"
            options={[
              { value: "members", label: "Members" },
              { value: "guests", label: "Guests" },
            ]}
          />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="sm · button">
          <Button>Save draft</Button>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="md · tile">
          <Avatar icon={<Browser />} shape="square" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="lg · card">
          <span className="flex flex-col gap-0.5 rounded-lg bg-primary p-3 material-medium">
            <span className="text-label-14-medium">Submission policy</span>
            <span className="text-label-12 text-tertiary">Expenses · 3 versions</span>
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="xl · preview">
          <span className="flex h-16 w-30 items-center justify-center rounded-xl bg-primary text-label-12 text-tertiary material-large">Preview</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="full · avatar">
          <Avatar name="Maya Chen" />
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-nesting"
        title="Nesting"
        description="An inner corner is the outer radius minus the padding between them, so the gap stays even: 12px less 8px of padding is 4px. A menu does the same: 8px, 4px of padding, 4px rows."
        code={[
          `<div className="rounded-lg p-2 bg-primary material-medium">`,
          `  <div className="rounded-sm bg-muted" />`,
          `</div>`,
          `<div className="rounded-md p-1 bg-primary material-popover">`,
          `  <div className="rounded-sm bg-muted" />`,
          `</div>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="lg − p-2 = sm">
          <span className="flex rounded-lg bg-primary p-2 material-medium">
            <span className="h-16 w-40 rounded-sm bg-muted" />
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="md − p-1 = sm">
          <span className="flex w-48 flex-col rounded-md bg-primary p-1 material-popover">
            <span className="rounded-sm bg-muted px-2 py-1.5 text-label-14">Rename</span>
            <span className="rounded-sm px-2 py-1.5 text-label-14">Copy link</span>
          </span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
    </div>
  );
}

/** A foundation's examples, if it has any (see hasExamples in specimen.tsx). */
export function FoundationExamples({ id }: { id: string }) {
  switch (id) {
    case "radius":
      return <RadiusExamples />;
    default:
      return null;
  }
}
