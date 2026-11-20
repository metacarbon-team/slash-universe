"use client";

// Examples for the foundation pages: the tokens in use, on canvases, as on the component pages.
// One canvas per point a foundation makes, each with a title, a line on when to use it, captions,
// its code and an `example-` anchor. A client module, since canvases are interactive; which
// foundations have examples is in specimen.tsx, for the server.

import {
  Browser,
  CaretDown,
  CaretUpDown,
  ChatCircle,
  Clock,
  Coins,
  CreditCard,
  Flag,
  Globe,
  House,
  LinkSimple,
  MagnifyingGlass,
  Plus,
  PushPin,
  Receipt,
  Sparkle,
} from "@phosphor-icons/react";
import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  CanvasPlayground,
  CodeBlock,
  IconButton,
  Input,
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
  PageHeader,
  SegmentedControl,
  Switch,
  Tab,
  TabList,
  Tabs,
  tokens,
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

// ---- Materials --------------------------------------------------------------------------

// Literal class names, so Tailwind sees them in source. Each base material with its radius.
const BASE_MATERIALS = [
  { name: "small", className: "rounded-sm material-small", radius: "rounded-sm" },
  { name: "medium", className: "rounded-md material-medium", radius: "rounded-md" },
  { name: "large", className: "rounded-lg material-large", radius: "rounded-lg" },
];

// A status ring goes with its status background, for a state only.
const STATUS_RINGS = [
  { ring: "material-info", className: "bg-info text-info material-small material-info", title: "Claude is building", text: "Version 3 is ready to review in a minute." },
  { ring: "material-success", className: "bg-success text-success material-small material-success", title: "Approved", text: "Theo approved version 2. It's ready for handoff." },
  { ring: "material-warning", className: "bg-warning text-warning material-small material-warning", title: "3 off-system", text: "Three frames use components outside the app system." },
  { ring: "material-danger", className: "bg-danger text-danger material-small material-danger", title: "Build failed", text: "The prototype didn't compile. Claude is looking at it." },
];

// On a status background, the note keeps the status color rather than going gray.
const RING_WIDTHS = [
  { caption: "1px", className: "bg-primary material-medium", note: "text-tertiary" },
  { caption: "material-thin", className: "bg-primary material-medium material-thin", note: "text-tertiary" },
  { caption: "thin · info", className: "bg-info text-info material-medium material-thin material-info", note: "" },
];

/** A small card for a material: what's on it doesn't matter, its edge and lift do. */
function MaterialCard({ className, noteClassName = "text-tertiary" }: { className: string; noteClassName?: string }) {
  return (
    <span className={`flex w-48 flex-col gap-0.5 p-4 ${className}`}>
      <span className="text-label-14-medium">Submission policy</span>
      <span className={`text-label-12 ${noteClassName}`}>Expenses · 3 versions</span>
    </span>
  );
}

function MaterialExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-base"
        title="Base"
        description="Surfaces that sit on the page: a ring for the edge and soft shadows for the lift, each with its radius. No border; the ring is the edge."
        code={BASE_MATERIALS.map((m) => `<div className="${m.className} bg-primary">…</div>`).join("\n")}
      >
        {BASE_MATERIALS.map((m) => (
          <CanvasPlayground.Item key={m.name} caption={`${m.name} · ${m.radius}`}>
            <MaterialCard className={`bg-primary ${m.className}`} />
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-floating"
        title="Floating"
        description="Surfaces above the page, picked by their job, not their size: a tooltip, a popover or menu, a dialog. A long menu is still a popover."
        code={[
          `<div className="rounded-sm bg-inverse-primary material-tooltip">…</div>`,
          `<div className="rounded-md bg-primary material-popover">…</div>`,
          `<div className="rounded-lg bg-primary material-modal">…</div>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="tooltip">
          <span className="rounded-sm bg-inverse-primary px-2 py-1 text-label-12 text-inverse-primary material-tooltip">
            Approve version 3 <span className="text-inverse-tertiary">⌘ ↵</span>
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="popover">
          <span className="flex w-48 flex-col rounded-md bg-primary p-1 material-popover">
            <span className="rounded-sm px-2 py-1.5 text-label-14">App design</span>
            <span className="rounded-sm bg-muted px-2 py-1.5 text-label-14">Design systems</span>
            <span className="rounded-sm px-2 py-1.5 text-label-14 text-disabled">Marketing website</span>
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="modal">
          <span className="flex w-60 flex-col gap-1 rounded-lg bg-primary p-4 material-modal">
            <span className="text-heading-16-semibold">Invite people</span>
            <span className="text-body-13 text-secondary">They get an email to sign in with Google or email.</span>
            <Button size="sm" variant="cta" className="mt-2 self-end">
              Send invite
            </Button>
          </span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-status-rings"
        title="Status rings"
        description="For a state only, next to its status background. It recolors that element's ring, never what's inside it: the card in the first keeps its own ring. The text says what the state is."
        code={[
          `<div className="rounded-sm bg-info text-info material-small material-info">`,
          `  …`,
          `  <div className="rounded-sm bg-primary material-small">…</div>`,
          `</div>`,
        ].join("\n")}
      >
        {STATUS_RINGS.map((s, i) => (
          <CanvasPlayground.Item key={s.ring} caption={s.ring}>
            <span className={`flex w-80 flex-col gap-1 rounded-sm p-4 ${s.className}`}>
              <span className="text-label-14-medium">{s.title}</span>
              <span className="text-body-13">{s.text}</span>
              {i === 0 ? (
                <span className="mt-2 flex flex-col rounded-sm bg-primary px-3 py-2 text-primary material-small">
                  <span className="text-label-13-medium">Version 3</span>
                  <span className="text-label-12 text-tertiary">material-small, its own ring</span>
                </span>
              ) : null}
            </span>
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-ring-width"
        title="Ring width"
        description="The ring is 1px. Add material-thin for a 0.5px hairline, one device pixel on a sharp screen; it works with a status ring too."
        code={RING_WIDTHS.map((r) => `<div className="rounded-md ${r.className}">…</div>`).join("\n")}
      >
        {RING_WIDTHS.map((r) => (
          <CanvasPlayground.Item key={r.caption} caption={r.caption}>
            <MaterialCard className={`rounded-md ${r.className}`} noteClassName={r.note} />
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
    </div>
  );
}

// ---- Icons ------------------------------------------------------------------------------

const COMMON_ICONS = [
  ["House", House],
  ["MagnifyingGlass", MagnifyingGlass],
  ["Plus", Plus],
  ["CaretDown", CaretDown],
  ["CaretUpDown", CaretUpDown],
  ["LinkSimple", LinkSimple],
  ["Flag", Flag],
  ["ChatCircle", ChatCircle],
  ["Sparkle", Sparkle],
  ["Clock", Clock],
  ["CreditCard", CreditCard],
  ["Receipt", Receipt],
  ["Coins", Coins],
  ["Globe", Globe],
] as const;

function IconExamples() {
  const [pinned, setPinned] = useState(true);
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-set"
        title="Common icons"
        description="Phosphor, in its regular weight, at 16px: the ones the app uses most. Each is named the way you import it."
        code={[`import { House, MagnifyingGlass, Plus } from "@phosphor-icons/react";`, ``, `<House className="size-icon-md" />`].join("\n")}
      >
        {COMMON_ICONS.map(([name, Icon]) => (
          <CanvasPlayground.Item key={name} caption={name}>
            <Icon className="size-icon-md" />
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-sizes"
        title="Sizes"
        description="16px next to 14px text, the default. 12px inside badges and next to 12px text. Components size the icons you pass them."
        code={[
          `<span className="flex items-center gap-2 text-label-14">`,
          `  <Clock className="size-icon-md" />`,
          `  Recently viewed`,
          `</span>`,
          `<Badge variant="warning" icon={<Flag />}>3 off-system</Badge>`,
          `<span className="flex items-center gap-1 text-label-12 text-secondary">`,
          `  <ChatCircle className="size-icon-sm" />`,
          `  7 comments`,
          `</span>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="icon-md · 14px text">
          <span className="flex items-center gap-2 text-label-14">
            <Clock className="size-icon-md" />
            Recently viewed
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="icon-sm · badge">
          <Badge variant="warning" icon={<Flag />}>
            3 off-system
          </Badge>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="icon-sm · 12px text">
          <span className="flex items-center gap-1 text-label-12 text-secondary">
            <ChatCircle className="size-icon-sm" />7 comments
          </span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-color"
        title="Color"
        description="An icon takes the color of the text beside it, or the status color inside a status badge. Never color one on its own."
        code={[
          `<span className="flex items-center gap-2 text-secondary">`,
          `  <Clock className="size-icon-md" />`,
          `  Recently viewed`,
          `</span>`,
          `<Badge variant="danger" icon={<Flag />}>Check failed</Badge>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption="text-primary">
          <span className="flex items-center gap-2 text-label-14 text-primary">
            <Clock className="size-icon-md" />
            Recently viewed
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="text-secondary">
          <span className="flex items-center gap-2 text-label-14 text-secondary">
            <Clock className="size-icon-md" />
            Recently viewed
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="text-tertiary">
          <span className="flex items-center gap-2 text-label-14 text-tertiary">
            <Clock className="size-icon-md" />
            Recently viewed
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="badge · danger">
          <Badge variant="danger" icon={<Flag />}>
            Check failed
          </Badge>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-weight"
        title="Weight"
        description="Regular everywhere. Fill only for a selected state, like a pinned canvas: click it to unpin."
        code={[`<IconButton icon={<PushPin />} label="Pin canvas" />`, `<IconButton icon={<PushPin weight="fill" />} label="Unpin canvas" aria-pressed />`].join("\n")}
      >
        <CanvasPlayground.Item caption="regular">
          <IconButton icon={<PushPin />} label="Pin canvas" variant="secondary" />
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption={pinned ? "fill · selected" : "regular"}>
          <IconButton
            icon={<PushPin weight={pinned ? "fill" : "regular"} />}
            label={pinned ? "Unpin canvas" : "Pin canvas"}
            aria-pressed={pinned}
            variant="secondary"
            onClick={() => setPinned((p) => !p)}
          />
        </CanvasPlayground.Item>
      </CanvasPlayground>
    </div>
  );
}

// ---- Typography -------------------------------------------------------------------------

/** One part of a class name, as a chip; optional parts are dashed. */
function ClassPart({ text, label, optional = false }: { text: string; label: string; optional?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1.5">
      <code className={`rounded-xs px-1.5 py-0.5 text-mono-label-14 ${optional ? "border border-dashed border-primary bg-primary text-secondary" : "bg-primary text-primary material-small"}`}>
        {text}
      </code>
      <span className="text-label-12 text-tertiary">{label}</span>
    </span>
  );
}

const PARAGRAPH = "Collect what the card policy needs and remind people until it's in. Claude rebuilt the flow on the mock API, so every step plays.";

function TypographyExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-class"
        title="How a class is built"
        description="A text style is one class: the group, the size, and a weight when it isn't normal. Label and body come in mono too. Line height and tracking come with the size; never set them on their own."
        code={[`<span className="text-label-14-medium">Maya Chen</span>`, `<span className="text-mono-label-12">DES-865</span>`, `<h1 className="text-heading-18-semibold">All canvases</h1>`].join("\n")}
      >
        <span className="flex items-start gap-2">
          <ClassPart text="text-" label="always" />
          <ClassPart text="mono-" label="label, body" optional />
          <ClassPart text="label" label="heading, label, body" />
          <ClassPart text="-14" label="size" />
          <ClassPart text="-medium" label="medium, semibold" optional />
        </span>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-groups"
        resizable
        title="Heading, label and body"
        description="Heading for titles, label for anything on one line, body for anything that wraps. Narrow the canvas: body text wraps on its looser line height."
        code={[`<h2 className="text-heading-18-semibold">Review the submission policy</h2>`, `<span className="text-label-14">Needs review · 3</span>`, `<p className="text-body-14">…</p>`].join("\n")}
      >
        <CanvasPlayground.Item caption="heading-18-semibold" className="w-72 max-w-full">
          <span className="text-heading-18-semibold">Review the submission policy</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="label-14" className="w-48 max-w-full">
          <span className="truncate text-label-14">Needs review · 3</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="body-14" className="w-72 max-w-full">
          <span className="text-body-14 text-secondary">{PARAGRAPH}</span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-weights"
        title="Weights"
        description="Normal by default. Medium for names and labels that need to stand out, semibold for headings and the space name."
        code={[`<span className="text-label-14">Maya Chen</span>`, `<span className="text-label-14-medium">Maya Chen</span>`, `<span className="text-label-14-semibold">Maya Chen</span>`].join("\n")}
      >
        <CanvasPlayground.Item caption="normal">
          <span className="text-label-16">Submission policy</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="-medium">
          <span className="text-label-16-medium">Submission policy</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="-semibold">
          <span className="text-label-16-semibold">Submission policy</span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-mono"
        title="Mono"
        description="Geist Mono for code, YAML, ids, commands and numbers that line up in a column. The same sizes as label and body, without tracking."
        code={[`<span className="text-mono-label-12">DES-865</span>`, `<span className="text-mono-label-14">pnpm ds:check</span>`, `<pre className="text-mono-body-13">kind: component …</pre>`].join("\n")}
      >
        <CanvasPlayground.Item caption="mono-label-12">
          <span className="text-mono-label-12 text-secondary">DES-865</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="mono-label-14">
          <span className="text-mono-label-14">pnpm ds:check</span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="mono-body-13">
          <span className="whitespace-pre text-mono-body-13">{"kind: component\nid: button\nstatus: experimental"}</span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-defaults"
        resizable
        title="Defaults"
        description="Heading 18 semibold for a page title, label 14 for app text, label 12 for meta like counts and times, and body 14 for paragraphs."
        code={[
          `<h1 className="text-heading-18-semibold">Submission policy</h1>`,
          `<p className="text-body-14 text-secondary">…</p>`,
          `<span className="text-label-14">Maya Chen</span>`,
          `<span className="text-label-12 text-tertiary">2h ago</span>`,
        ].join("\n")}
      >
        <span className="flex w-120 max-w-full flex-col gap-3 rounded-md bg-primary p-4 material-small">
          <span className="flex items-baseline gap-2">
            <span className="text-heading-18-semibold">Submission policy</span>
            <span className="text-label-12 text-tertiary">DES-865</span>
          </span>
          <span className="text-body-14 text-secondary">{PARAGRAPH}</span>
          <span className="flex items-center gap-2 border-t border-divider-secondary pt-3">
            <Avatar name="Maya Chen" size="sm" />
            <span className="text-label-14">Maya Chen</span>
            <span className="text-label-12 text-tertiary">published version 3 · 2h ago</span>
          </span>
        </span>
      </CanvasPlayground>
    </div>
  );
}

// ---- Colors -----------------------------------------------------------------------------

const HUES = ["gray", "blue", "green", "orange", "red"] as const;
const ROLES = ["App bg", "Subtle bg", "Element", "Hover", "Selected", "Subtle border", "Border", "Strong border", "Solid", "Solid hover", "Text low", "Text high"];
const PALETTE = tokens.filter((t) => t.palette);

/** One version of the palette, light or dark: five hues of twelve steps. */
function PaletteRows({ suffix, className }: { suffix: "" | "-dark"; className: string }) {
  const scale = (name: string) => PALETTE.filter((t) => t.id.startsWith(name + ".")).sort((a, b) => Number(a.id.split(".")[1]) - Number(b.id.split(".")[1]));
  return (
    <span className={`${className} flex-col gap-1`}>
      {HUES.map((hue) => (
        <span key={hue} className="grid grid-cols-[64px_repeat(12,1fr)] items-center gap-1">
          <span className="text-label-12-medium">{hue}</span>
          {scale(hue + suffix).map((t) => (
            <span key={t.id} title={`${t.id}\n${t.oklch}\n${t.css}`} className="h-8 rounded-xs material-small" style={{ background: `var(${t.cssVar})` }} />
          ))}
        </span>
      ))}
    </span>
  );
}

/** Literal class names, so Tailwind sees them in source. A status in each of its forms. */
const STATES = [
  { state: "info", dot: "info", badge: "info", label: "Claude building", icon: <Sparkle /> },
  { state: "success", dot: "success", badge: "success", label: "Approved", icon: undefined },
  { state: "warning", dot: "warning", badge: "warning", label: "3 off-system", icon: <Flag /> },
  { state: "danger", dot: "danger", badge: "danger", label: "Check failed", icon: undefined },
] as const;

const SCREEN_ROWS = [
  { title: "Submission policy", key: "DES-865", desc: "Collect what the card policy needs and remind people until it's in.", area: "Expenses", status: 2, row: "bg-muted" },
  { title: "Fund envelope", key: "DES-850", desc: "Move money between accounts with a clear, foldable summary.", area: "Cards", status: 0, row: "bg-selected" },
  { title: "Merchant controls", key: "DES-842", desc: "Block or allow merchant categories for each card group.", area: "Cards", status: 1, row: "" },
  { title: "Receipts inbox", key: "DES-829", desc: "Forward receipts by email and match them to transactions.", area: "Expenses", status: 3, row: "" },
];

/** A small screen in the semantic colors: surfaces, text levels, hover and selection, and states. */
function ColorScreen() {
  return (
    <span className="flex w-full flex-col rounded-md bg-secondary p-1.5">
      <span className="flex flex-col overflow-hidden rounded-sm bg-primary material-small">
        <PageHeader title="Canvases" count={4} actions={<Button variant="cta">Invite</Button>}>
          <Input aria-label="Search canvases" placeholder="Search canvases" icon={<MagnifyingGlass />} className="w-56" />
        </PageHeader>
        {SCREEN_ROWS.map((r) => {
          const s = STATES[r.status];
          return (
            <span key={r.key} className={`flex items-center gap-4 border-t border-divider-secondary px-4 py-2 ${r.row}`}>
              <Avatar icon={<Browser />} shape="square" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-baseline gap-2 whitespace-nowrap">
                  <span className="text-label-14-medium">{r.title}</span>
                  <span className="text-label-12 text-tertiary">{r.key}</span>
                </span>
                <span className="truncate text-label-13 text-secondary">{r.desc}</span>
              </span>
              <Badge>{r.area}</Badge>
              <Badge variant={s.badge} icon={s.icon}>
                {s.label}
              </Badge>
            </span>
          );
        })}
        <span className="flex flex-wrap items-center gap-3 border-t border-divider-primary px-4 py-3">
          <Badge dot="success">Claude connected</Badge>
          <Badge dot="warning">3 pending</Badge>
          <span className="text-label-13 text-disabled">Disabled</span>
          <Button size="sm" variant="danger" className="ml-auto">
            Remove
          </Button>
        </span>
      </span>
    </span>
  );
}

function ColorExamples() {
  return (
    <div className="flex flex-col gap-6">
      <CanvasPlayground
        id="example-palette"
        resizable
        title="Base palette"
        description="Five hues of twelve steps, in a light and a dark version; step N does the same job in both, so a theme flips by pointing at the other. This is the current theme's version. Screens never use a step: semantic tokens point at them. Hover a swatch for its OKLCH value."
        code={`<div className="bg-primary text-primary border-tertiary" />`}
      >
        <span className="flex w-full flex-col gap-2">
          <span className="grid grid-cols-[64px_repeat(12,1fr)] gap-1">
            <span />
            {ROLES.map((role, i) => (
              <span key={role} className="flex min-w-0 flex-col">
                <span className="text-mono-label-12 text-tertiary">{i + 1}</span>
                <span className="truncate text-label-11 text-tertiary" title={role}>
                  {role}
                </span>
              </span>
            ))}
          </span>
          <PaletteRows suffix="" className="flex dark:hidden" />
          <PaletteRows suffix="-dark" className="hidden dark:flex" />
        </span>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-in-use"
        resizable
        title="In use"
        description="A screen in the semantic colors: the app background behind a panel, three levels of text, a hovered row, a selected one, borders on inputs and badges, and hue only where a state is. Switch the theme in the header: the same utilities flip."
        code={[`<div className="bg-secondary">`, `  <div className="bg-primary material-small">`, `    <span className="text-primary">…</span>`, `    <span className="text-secondary">…</span>`, `  </div>`, `</div>`].join("\n")}
      >
        <ColorScreen />
      </CanvasPlayground>
      <CanvasPlayground
        id="example-states"
        title="States"
        description="Hue only for a state: info for work in progress, success for approved or live, warning for flags and pending work, danger for errors. Status text sits on its own status background, or as a dot on a neutral one."
        code={[
          `<Badge variant="info" icon={<Sparkle />}>Claude building</Badge>`,
          `<Badge variant="warning" icon={<Flag />}>3 off-system</Badge>`,
          `<Badge dot="success">Approved</Badge>`,
          `<Badge dot="danger">Check failed</Badge>`,
        ].join("\n")}
      >
        {STATES.map((s) => (
          <CanvasPlayground.Item key={s.state} caption={s.state}>
            <span className="flex flex-col items-center gap-2">
              <Badge variant={s.badge} icon={s.icon}>
                {s.label}
              </Badge>
              <Badge dot={s.dot}>{s.label}</Badge>
            </span>
          </CanvasPlayground.Item>
        ))}
      </CanvasPlayground>
      <CanvasPlayground
        id="example-inverse"
        title="Inverse and dark"
        description="For a whole dark area, put data-theme=&quot;dark&quot; on it and keep the same utilities; they flip. The inverse tokens are for one element on its own, like a CTA or a tooltip."
        code={[
          `<div data-theme="dark" className="bg-primary text-primary">…</div>`,
          `<Button variant="cta">Invite member</Button>`,
          `<span className="bg-inverse-primary text-inverse-primary">…</span>`,
        ].join("\n")}
      >
        <CanvasPlayground.Item caption='data-theme="dark"'>
          <span data-theme="dark" className="flex w-60 flex-col gap-1 rounded-md bg-primary p-4 text-primary material-small">
            <span className="text-label-14-medium">Submission policy</span>
            <span className="text-label-12 text-secondary">Expenses · 3 versions</span>
            <span className="mt-2 flex gap-2">
              <Badge dot="success">Live</Badge>
              <Button size="sm" className="ml-auto">
                Open
              </Button>
            </span>
          </span>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="inverse · cta">
          <Button variant="cta">Invite member</Button>
        </CanvasPlayground.Item>
        <CanvasPlayground.Item caption="inverse · tooltip">
          <span className="rounded-sm bg-inverse-primary px-2 py-1 text-label-12 text-inverse-primary material-tooltip">
            Copy link <span className="text-inverse-tertiary">⌘L</span>
          </span>
        </CanvasPlayground.Item>
      </CanvasPlayground>
      <CanvasPlayground
        id="example-code"
        title="Code"
        description="Syntax colors, only inside a code block: the one place hue marks something other than a state, so they never leave it."
        code={`<CodeBlock language="tsx" code={code} />`}
      >
        <CodeBlock language="tsx" code={`import { Button } from "@slash-universe/internal-app";\n\n// The main action goes last.\n<Button variant="cta" icon={<Plus />}>Invite member</Button>`} className="w-120 max-w-full" />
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
    case "material":
      return <MaterialExamples />;
    case "icons":
      return <IconExamples />;
    case "typography":
      return <TypographyExamples />;
    case "color":
      return <ColorExamples />;
    default:
      return null;
  }
}
