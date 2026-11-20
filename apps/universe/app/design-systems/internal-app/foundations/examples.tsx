"use client";

// Examples for the foundation pages: the tokens in use, on canvases, as on the component pages.
// One canvas per point a foundation makes, each with a title, a line on when to use it, captions,
// its code and an `example-` anchor. A client module, since canvases are interactive; which
// foundations have examples is in specimen.tsx, for the server.

import { Browser, CaretDown, Flag, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import {
  Avatar,
  Badge,
  Button,
  CanvasPlayground,
  Input,
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
  SegmentedControl,
  Switch,
  Tab,
  TabList,
  Tabs,
} from "@slash-universe/internal-app";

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

// ---- Spacing ----------------------------------------------------------------------------

// Literal class names, so Tailwind sees them in source. Each step as a square of its size.
const STEPS = [
  { step: "0.5", className: "size-0.5" },
  { step: "1", className: "size-1" },
  { step: "1.5", className: "size-1.5" },
  { step: "2", className: "size-2" },
  { step: "2.5", className: "size-2.5" },
  { step: "3", className: "size-3" },
  { step: "4", className: "size-4" },
  { step: "5", className: "size-5" },
  { step: "6", className: "size-6" },
  { step: "8", className: "size-8" },
  { step: "12", className: "size-12" },
  { step: "16", className: "size-16" },
];

/** A surface with this padding around a muted block, so the white edge is the padding. */
function Padded({ className }: { className: string }) {
  return (
    <span className={`flex bg-primary material-small ${className}`}>
      <span className="h-8 w-24 rounded-xs bg-muted" />
    </span>
  );
}

function SpaceExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-scale"
        title="Scale"
        description="Twelve steps from 2 to 64px. Read them the Tailwind way: one unit is 4px, so 0.5 is 2px, 4 is 16px and 16 is 64px."
        code={[`<div className="p-0.5" />`, `<div className="gap-4" />`, `<div className="p-16" />`].join("\n")}
      >
        {STEPS.map((s) => (
          <CanvasPlayground.Item key={s.step} caption={s.step}>
            <span className={`bg-inverse-primary ${s.className}`} />
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-gaps"
        title="Gaps"
        description="Tighter gaps group things; wider ones separate them. 4px between chips, 8px between controls in a row, 24px between the sections of a page."
        code={[
          `<div className="flex gap-1"><Badge>Expenses</Badge><Badge>Cards</Badge></div>`,
          `<div className="flex gap-2"><Button>Role</Button><Button>Area</Button></div>`,
          `<div className="flex flex-col gap-6">…</div>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="gap-1 · 4px">
          <span className="flex gap-1">
            <Badge>Expenses</Badge>
            <Badge>Cards</Badge>
            <Badge>Onboarding</Badge>
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="gap-2 · 8px">
          <span className="flex gap-2">
            <Button iconEnd={<CaretDown />}>Role</Button>
            <Button iconEnd={<CaretDown />}>Area</Button>
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="gap-6 · 24px">
          <span className="flex flex-col gap-6">
            <span className="h-6 w-32 rounded-xs bg-muted" />
            <span className="h-6 w-32 rounded-xs bg-muted" />
          </span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-padding"
        title="Padding"
        description="Padding comes from the same steps. 4px inside a popover, 10px inside the sidebar, 16px inside a dialog or a page. The white edge is the padding."
        code={[`<div className="rounded-md p-1 …">…</div>`, `<aside className="rounded-sm p-2.5 …">…</aside>`, `<div className="rounded-lg p-4 …">…</div>`].join("\n")}
      >
        <CanvasPlayground.Item caption="p-1 · popover">
          <Padded className="rounded-md p-1" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="p-2.5 · sidebar">
          <Padded className="rounded-sm p-2.5" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="p-4 · dialog">
          <Padded className="rounded-lg p-4" />
        </CanvasPlayground.Item>
      </CanvasPlayground>
    </div>
  );
}

// ---- Sizes ------------------------------------------------------------------------------

// Literal class names, so Tailwind sees them in source.
const WIDTHS = [
  { name: "Sidebar", px: 248, className: "w-sidebar" },
  { name: "Popover", px: 300, className: "w-popover" },
  { name: "Detail panel", px: 320, className: "w-panel" },
  { name: "Dialog", px: 520, className: "w-dialog" },
];

function SizeExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-controls"
        title="Controls"
        description="Three heights that inputs, selects and buttons share, so they line up in a row. Medium, 32px, by default; small for nav items and segments; large for a select in a side panel."
        code={[
          `<Input size="sm" … />`,
          `<Button size="sm">Apply</Button>`,
          `<Input … />`,
          `<Button>Apply</Button>`,
          `<Input size="lg" … />`,
          `<Button size="lg">Apply</Button>`,
        ].join("\n")}
      >
        {(["sm", "md", "lg"] as const).map((size) => (
          <CanvasPlayground.Item key={size} caption={`control-${size} · ${{ sm: 28, md: 32, lg: 36 }[size]}px`}>
            <span className="flex w-60 items-center gap-2">
              <Input aria-label="Search canvases" placeholder="Search" icon={<MagnifyingGlass />} size={size} />
              <Button size={size}>Apply</Button>
            </span>
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-icons-and-avatars"
        title="Icons and avatars"
        description="Icons are 16px, or 12px in badges and next to small text; components size the icons you pass them. Avatars are 32px to start a row, 20px for people in tables and menus, 40px for a person's panel."
        code={[
          `<Badge variant="warning" icon={<Flag />}>3 off-system</Badge>`,
          `<Button icon={<Plus />}>New canvas</Button>`,
          `<Avatar name="Maya Chen" size="sm" />`,
          `<Avatar name="Maya Chen" />`,
          `<Avatar name="Maya Chen" size="lg" />`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="icon-sm · 12px">
          <Badge variant="warning" icon={<Flag />}>
            3 off-system
          </Badge>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="icon-md · 16px">
          <Button icon={<Plus />}>New canvas</Button>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="avatar-sm · 20px">
          <Avatar name="Maya Chen" size="sm" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="avatar-md · 32px">
          <Avatar name="Maya Chen" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="avatar-lg · 40px">
          <Avatar name="Maya Chen" size="lg" />
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-widths"
        title="Layout widths"
        description="Four fixed widths, shown at full size: the sidebar, a popover or a menu with descriptions, a detail panel on the right, and a dialog."
        code={WIDTHS.map((w) => `<div className="${w.className}" />`).join("\n")}
      >
        <span className="flex flex-col gap-3">
          {WIDTHS.map((w) => (
            <span key={w.name} className={`flex items-center justify-between rounded-sm bg-primary px-3 py-1.5 text-label-13 material-small ${w.className}`}>
              {w.name}
              <span className="text-mono-label-12 text-tertiary">
                {w.className} · {w.px}px
              </span>
            </span>
          ))}
        </span>
      </CanvasPlayground>
    </div>
  );
}

// ---- Motion -----------------------------------------------------------------------------

function MotionExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-durations"
        title="Durations"
        description="Fast, 120ms, for hover and press: hover the first, press the button. Base, 200ms, for menus, popovers and dialogs opening and closing: open the menu. Components have their motion built in; on your own, transition is fast, and duration-(--duration-base) makes it base."
        code={[
          `<div className="transition hover:bg-muted">Hover me</div>`,
          `<Button>Save draft</Button>`,
          `<Menu>`,
          `  <MenuTrigger render={<Button iconEnd={<CaretDown />}>Sort</Button>} />`,
          `  <MenuPopup>…</MenuPopup>`,
          `</Menu>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="fast · hover">
          <span className="flex h-control-md items-center rounded-sm bg-primary px-3 text-label-14 transition material-small hover:bg-muted">Hover me</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="fast · press">
          <Button>Save draft</Button>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="base · menu">
          <Menu>
            <MenuTrigger render={<Button iconEnd={<CaretDown />}>Sort</Button>} />
            <MenuPopup className="w-48">
              <MenuItem>Date changed</MenuItem>
              <MenuItem>Date created</MenuItem>
              <MenuItem>Name</MenuItem>
            </MenuPopup>
          </Menu>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-movement"
        title="Movement"
        description="Small moves, never far, on the standard curve: quick to start, gentle to stop. A switch's thumb, a tab's underline. With reduced motion, fades stay and movement goes."
        code={[`<Switch aria-label="Email me" />`, `<Tabs defaultValue="overview">…</Tabs>`].join("\n")}
      >
        <CanvasPlayground.Item caption="fast · switch">
          <Switch aria-label="Email me" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="base · underline">
          <Tabs defaultValue="overview" className="w-64 rounded-md bg-primary px-4 pt-1 material-small">
            <TabList className="border-b-0">
              <Tab value="overview">Overview</Tab>
              <Tab value="versions">Versions</Tab>
              <Tab value="comments">Comments</Tab>
            </TabList>
          </Tabs>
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
    case "space":
      return <SpaceExamples />;
    case "size":
      return <SizeExamples />;
    case "motion":
      return <MotionExamples />;
    default:
      return null;
  }
}
