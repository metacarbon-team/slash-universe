"use client";

// Live examples for the components page: each component in its variants and
// states, built only from the Internal app system. Mock data only.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  AppWindow,
  ArrowClockwise,
  ArrowUpRight,
  Bell,
  BookOpen,
  Browser,
  Archive,
  CaretDown,
  Check,
  ChatCircle,
  CheckCircle,
  Clock,
  Columns,
  Copy,
  CreditCard,
  Cursor,
  DotsThree,
  Flag,
  Folder,
  Funnel,
  GearSix,
  Hand,
  Info,
  LinkSimple,
  ListBullets,
  Lock,
  MagnifyingGlass,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  PaperPlaneRight,
  PencilSimple,
  Plus,
  Rows,
  SignOut,
  SortAscending,
  Sparkle,
  SquaresFour,
  Trash,
  User,
  Users,
  Warning,
  WarningCircle,
  X,
  XCircle,
} from "@phosphor-icons/react";
import {
  Accordion,
  AccordionItem,
  AccountBox,
  Alert,
  AppShell,
  Avatar,
  AvatarGroup,
  type AvatarGroupPerson,
  Badge,
  Breadcrumb,
  Breadcrumbs,
  Button,
  Calendar,
  Playground,
  Checkbox,
  CheckboxGroup,
  CodeBlock,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Combobox,
  type ComboboxItem,
  type CommandGroup,
  CommandMenu,
  CommandMenuTrigger,
  Comment,
  CommentPin,
  CommentPopup,
  CommentRow,
  control,
  ContextMenu,
  ContextMenuPopup,
  ContextMenuTrigger,
  DatePicker,
  type DateValue,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogPopup,
  DialogTray,
  DialogTrigger,
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerPopup,
  DrawerTrigger,
  EmptyState,
  Field,
  Filter,
  type FilterItem,
  TableOfContents,
  Timestamp,
  Fieldset,
  Form,
  HoverCard,
  HoverCardPopup,
  HoverCardTrigger,
  IconButton,
  Input,
  Kbd,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  Meter,
  NavItem,
  NavSection,
  PageHeader,
  Pagination,
  parseDate,
  Popover,
  PopoverPopup,
  PopoverTrigger,
  Progress,
  Radio,
  RadioGroup,
  ScrollArea,
  SegmentedControl,
  Select,
  type SelectItem,
  Separator,
  Sidebar,
  Skeleton,
  Slider,
  SpaceSwitcher,
  SpecTree,
  Spinner,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  ToastProvider,
  Tooltip,
  useToast,
  LinkChip,
  LinkChips,
  type PlaygroundValues,
  type Selection,
  type SortDescriptor,
  type SpecTreeNode,
} from "@slash-universe/internal-app";
// The canvas's components, kept apart so they merge cleanly with other work on this file.
import { SpecPlayground, SpecSpecimen } from "./canvas-spec-specimen";
import { ArrowCounterClockwise, CornersOut, Cube, DeviceMobile, EnvelopeSimple, FlowArrow, MonitorPlay, Moon, Play, Stop } from "@phosphor-icons/react";
import {
  PageList,
  PageListItem,
  PropertyList,
  Property,
  type Key,
  CanvasConnector,
  CanvasDirection,
  CanvasDirectionMark,
  CanvasGroup,
  CanvasTopic,
  CanvasFrame,
  CanvasFrameCaption,
  CanvasFrameFullScreen,
  CanvasFrameFullScreenDivider,
  canvasSpecDefaults,
  CanvasSpecSettings,
  type CanvasSpecControl,
  CanvasFrameLabel,
  CanvasFrameScreen,
  Layer,
  Layers,
  CanvasHeader,
  CanvasHeaderBack,
  CanvasSidebar,
  CanvasSidebarTitle,
  CanvasToolbar,
  CanvasToolbarSeparator,
  CanvasToolbarTool,
  CanvasToolbarTools,
  cn,
} from "@slash-universe/internal-app";

// ---- Mock data ------------------------------------------------------------------------

const ROLES = [
  { value: "reviewer", label: "Reviewer" },
  { value: "builder", label: "Builder" },
  { value: "admin", label: "Admin" },
];

const SPACES = [
  { value: "app", name: "App design", icon: <Browser />, meta: "18 canvases" },
  { value: "systems", name: "Design systems", icon: <SquaresFour />, meta: "v0.1.0" },
  { value: "marketing", name: "Marketing website", icon: <BookOpen />, meta: "12 pages" },
];

type Member = { id: string; name: string; email: string; role: string; areas: string[]; sessions: number; active: string; order: number };

const MEMBERS: Member[] = [
  { id: "mc", name: "Maya Chen", email: "maya@slash.com", role: "Builder", areas: ["Expenses", "Cards"], sessions: 2, active: "Now", order: 0 },
  { id: "jp", name: "Jonah Park", email: "jonah@slash.com", role: "Builder", areas: ["Onboarding"], sessions: 1, active: "1h ago", order: 1 },
  { id: "pr", name: "Priya Rao", email: "priya@slash.com", role: "Reviewer", areas: ["Expenses"], sessions: 0, active: "3h ago", order: 2 },
  { id: "tw", name: "Theo Walsh", email: "theo@slash.com", role: "Admin", areas: [], sessions: 0, active: "Nov 8", order: 3 },
];

// ---- Components -----------------------------------------------------------------------

// Button's examples are plain canvases (no properties), each with a title, a
// description and its code: the pattern for every component page, one canvas per trait.
// Each id is "example-" plus the id its spec tree cases link to (exampleAnchor in _review/entry.tsx).
function ButtonSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-variants"
        title="Variants"
        description="Default for most actions, cta for the main one, ghost for quiet ones, danger and danger bold to delete."
        code={[
          `<Button>Save draft</Button>`,
          `<Button variant="cta">Invite member</Button>`,
          `<Button variant="ghost">Cancel</Button>`,
          `<Button variant="danger">Delete canvas</Button>`,
          `<Button variant="danger-bold">Revoke all sessions</Button>`,
        ].join("\n")}
      >
        <Playground.Item caption="default">
          <Button>Save draft</Button>
        </Playground.Item>
        <Playground.Item caption="cta">
          <Button variant="cta">Invite member</Button>
        </Playground.Item>
        <Playground.Item caption="ghost">
          <Button variant="ghost">Cancel</Button>
        </Playground.Item>
        <Playground.Item caption="danger">
          <Button variant="danger">Delete canvas</Button>
        </Playground.Item>
        <Playground.Item caption="danger-bold">
          <Button variant="danger-bold">Revoke all sessions</Button>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Medium, 32px, is the default. Extra small, 24px, in a chip of buttons, like a frame's label. Small for table rows and toolbars, large beside a large select."
        code={[`<Button size="xs" variant="ghost" iconEnd={<CaretDown />}>1440</Button>`, `<Button size="sm">Small</Button>`, `<Button>Medium</Button>`, `<Button size="lg">Large</Button>`].join("\n")}
      >
        <Playground.Item caption="xs">
          <Button size="xs" variant="ghost" iconEnd={<CaretDown />}>
            1440
          </Button>
        </Playground.Item>
        <Playground.Item caption="sm">
          <Button size="sm">Small</Button>
        </Playground.Item>
        <Playground.Item caption="md">
          <Button>Medium</Button>
        </Playground.Item>
        <Playground.Item caption="lg">
          <Button size="lg">Large</Button>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icons"
        title="Icons"
        description="An icon before the label, or after it, like a caret that opens a menu or an arrow that leaves the page."
        code={[
          `<Button variant="cta" icon={<Plus />}>New canvas</Button>`,
          `<Button iconEnd={<CaretDown />}>Sort</Button>`,
          `<Button variant="ghost" iconEnd={<ArrowUpRight />}>Source</Button>`,
        ].join("\n")}
      >
        <Playground.Item caption="icon">
          <Button variant="cta" icon={<Plus />}>
            New canvas
          </Button>
        </Playground.Item>
        <Playground.Item caption="iconEnd">
          <Button iconEnd={<CaretDown />}>Sort</Button>
        </Playground.Item>
        <Playground.Item caption="ghost · iconEnd">
          <Button variant="ghost" iconEnd={<ArrowUpRight />}>
            Source
          </Button>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        title="States"
        description="Disabled grays it out. Loading puts a spinner in place of the leading icon and blocks clicks."
        code={[
          `<Button disabled>Disabled</Button>`,
          `<Button variant="cta" disabled>Disabled</Button>`,
          `<Button loading>Saving</Button>`,
          `<Button variant="cta" loading>Publishing</Button>`,
        ].join("\n")}
      >
        <Playground.Item caption="disabled">
          <Button disabled>Disabled</Button>
        </Playground.Item>
        <Playground.Item caption="cta · disabled">
          <Button variant="cta" disabled>
            Disabled
          </Button>
        </Playground.Item>
        <Playground.Item caption="loading">
          <Button loading>Saving</Button>
        </Playground.Item>
        <Playground.Item caption="cta · loading">
          <Button variant="cta" loading>
            Publishing
          </Button>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tones"
        title="Tones"
        description="On a surface in a status tone, default and ghost take the tone, so they match it. In an alert's actions the tone is set for you."
        code={[
          `<Button size="sm" tone="danger">Retry</Button>`,
          `<Button size="sm" variant="ghost" tone="danger">Details</Button>`,
          ``,
          `// In an alert, they take its tone`,
          `<Alert tone="danger" icon={<WarningCircle />} actions={<Button size="sm">Retry</Button>}>…</Alert>`,
        ].join("\n")}
      >
        {STATUS_TONES.map((tone) => (
          <Playground.Item key={tone} caption={tone}>
            <div className={`flex items-center gap-1.5 rounded-md p-2 material-flat ${TONE_SURFACE[tone]}`}>
              <Button size="sm" tone={tone}>
                Retry
              </Button>
              <Button size="sm" variant="ghost" tone={tone}>
                Details
              </Button>
            </div>
          </Playground.Item>
        ))}
        <Playground.Item caption="set by an alert">
          <Alert tone="danger" icon={<WarningCircle />} actions={<Button size="sm">Retry</Button>} className="w-96">
            Couldn&apos;t sync with the Payments repo.
          </Alert>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-toggles"
        title="Toggles"
        description="With pressed or defaultPressed, a button stays on until it's clicked again, and keeps the fill of a press while it's on. Its label stays the same. Default and ghost only."
        code={[
          `<Button defaultPressed={false}>Show resolved</Button>`,
          `<Button defaultPressed>Show resolved</Button>`,
          `<Button pressed={showResolved} onPressedChange={setShowResolved}>Show resolved</Button>`,
          `<Button variant="ghost" icon={<ChatCircle />} defaultPressed>Comments</Button>`,
        ].join("\n")}
      >
        <Playground.Item caption="off">
          <Button defaultPressed={false}>Show resolved</Button>
        </Playground.Item>
        <Playground.Item caption="on">
          <Button defaultPressed>Show resolved</Button>
        </Playground.Item>
        <Playground.Item caption="controlled">
          <ShowResolvedToggle />
        </Playground.Item>
        <Playground.Item caption="ghost · off">
          <Button variant="ghost" icon={<ChatCircle />} defaultPressed={false}>
            Comments
          </Button>
        </Playground.Item>
        <Playground.Item caption="ghost · on">
          <Button variant="ghost" icon={<ChatCircle />} defaultPressed>
            Comments
          </Button>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** A toggle whose state the page uses: the count of comments it shows. */
function ShowResolvedToggle() {
  const [on, setOn] = useState(false);
  return (
    <span className="flex items-center gap-3">
      <Button size="sm" pressed={on} onPressedChange={setOn}>
        Show resolved
      </Button>
      <span className="text-label-13 text-tertiary">{on ? "12 comments" : "4 comments"}</span>
    </span>
  );
}

/** An icon toggle that shows a pane: the canvas beside it narrows. */
function CommentsPaneToggle() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex h-24 w-72 max-w-full overflow-hidden rounded-md bg-primary material-flat">
      <div className="flex flex-1 flex-col gap-2 p-2">
        <span className="flex items-center justify-between">
          <span className="text-label-13-medium text-primary">Card form</span>
          <IconButton icon={<ChatCircle />} label="Comments" size="sm" pressed={on} onPressedChange={setOn} />
        </span>
        <span className="flex-1 rounded-sm bg-secondary" />
      </div>
      {on ? (
        <div className="flex w-24 flex-col gap-1.5 border-l border-divider-secondary p-2">
          <span className="text-label-12-medium text-secondary">Comments</span>
          <span className="h-2 w-16 rounded-full bg-muted" />
          <span className="h-2 w-12 rounded-full bg-muted" />
        </div>
      ) : null}
    </div>
  );
}

const STATUS_TONES = ["info", "success", "warning", "danger"] as const;

/** A surface in each status tone, for the buttons that sit on one. */
const TONE_SURFACE = {
  info: "bg-info material-info",
  success: "bg-success material-success",
  warning: "bg-warning material-warning",
  danger: "bg-danger material-danger",
} as const;

function IconButtonSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-variants"
        title="Variants"
        description="Ghost, the default, for toolbars and headers. Muted, quieter, among tertiary text, like a breadcrumb's fold. Secondary beside default buttons. Primary rarely, for a main action with no room for a label."
        code={[
          `<IconButton icon={<MagnifyingGlass />} label="Search" />`,
          `<IconButton icon={<DotsThree />} label="More" variant="muted" />`,
          `<IconButton icon={<PencilSimple />} label="Rename" variant="secondary" />`,
          `<IconButton icon={<Plus />} label="New canvas" variant="primary" />`,
        ].join("\n")}
      >
        <Playground.Item caption="ghost">
          <IconButton icon={<MagnifyingGlass />} label="Search" />
        </Playground.Item>
        <Playground.Item caption="muted">
          <IconButton icon={<DotsThree />} label="More" variant="muted" />
        </Playground.Item>
        <Playground.Item caption="secondary">
          <IconButton icon={<PencilSimple />} label="Rename" variant="secondary" />
        </Playground.Item>
        <Playground.Item caption="primary">
          <IconButton icon={<Plus />} label="New canvas" variant="primary" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Every size is a square. Medium, 32px, is the default. Extra small, 24px, in a line of text, like a breadcrumb's fold. Small inside code blocks, dialog headers and dense rows, large beside a large input."
        code={[
          `<IconButton icon={<Copy />} label="Copy" size="xs" variant="secondary" />`,
          `<IconButton icon={<Copy />} label="Copy" size="sm" variant="secondary" />`,
          `<IconButton icon={<Copy />} label="Copy" variant="secondary" />`,
          `<IconButton icon={<Copy />} label="Copy" size="lg" variant="secondary" />`,
        ].join("\n")}
      >
        <Playground.Item caption="xs">
          <IconButton icon={<Copy />} label="Copy" size="xs" variant="secondary" />
        </Playground.Item>
        <Playground.Item caption="sm">
          <IconButton icon={<Copy />} label="Copy" size="sm" variant="secondary" />
        </Playground.Item>
        <Playground.Item caption="md">
          <IconButton icon={<Copy />} label="Copy" variant="secondary" />
        </Playground.Item>
        <Playground.Item caption="lg">
          <IconButton icon={<Copy />} label="Copy" size="lg" variant="secondary" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tooltip"
        title="Tooltip"
        description="Hover or focus one and its label shows in a tooltip. Move to the next and its tooltip opens at once."
        code={[
          `<IconButton icon={<MagnifyingGlass />} label="Search" />`,
          `<IconButton icon={<LinkSimple />} label="Copy link" />`,
          `<IconButton icon={<GearSix />} label="Settings" />`,
        ].join("\n")}
      >
        <Playground.Item caption="in a toolbar">
          <span className="flex items-center gap-1">
            <IconButton icon={<MagnifyingGlass />} label="Search" />
            <IconButton icon={<LinkSimple />} label="Copy link" />
            <IconButton icon={<GearSix />} label="Settings" />
          </span>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        title="States"
        description="Disabled grays the icon and drops the hover. As a menu's trigger it stays filled while its menu is open: open the last one."
        code={[
          `<IconButton icon={<Trash />} label="Delete" disabled />`,
          `<IconButton icon={<Trash />} label="Delete" variant="secondary" disabled />`,
          `<Menu>`,
          `  <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" />} />`,
          `  <MenuPopup>…</MenuPopup>`,
          `</Menu>`,
        ].join("\n")}
      >
        <Playground.Item caption="disabled">
          <IconButton icon={<Trash />} label="Delete" disabled />
        </Playground.Item>
        <Playground.Item caption="secondary · disabled">
          <IconButton icon={<Trash />} label="Delete" variant="secondary" disabled />
        </Playground.Item>
        <Playground.Item caption="menu open">
          <Menu>
            <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" />} />
            <MenuPopup className="w-56">
              <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
              <MenuItem icon={<LinkSimple />}>Copy link</MenuItem>
            </MenuPopup>
          </Menu>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tones"
        title="Tones"
        description="On a surface in a status tone, ghost and secondary take the tone, so they match it. In an alert's actions the tone is set for you."
        code={[
          `<IconButton icon={<X />} label="Dismiss" tone="danger" />`,
          `<IconButton icon={<ArrowClockwise />} label="Retry" variant="secondary" tone="danger" />`,
          ``,
          `// In an alert, they take its tone`,
          `<Alert tone="danger" icon={<WarningCircle />} onDismiss={dismiss}>…</Alert>`,
        ].join("\n")}
      >
        {STATUS_TONES.map((tone) => (
          <Playground.Item key={tone} caption={tone}>
            <div className={`flex items-center gap-2 rounded-md p-2 material-flat ${TONE_SURFACE[tone]}`}>
              <IconButton icon={<X />} label="Dismiss" size="sm" tone={tone} />
              <IconButton icon={<ArrowClockwise />} label="Retry" size="sm" variant="secondary" tone={tone} />
            </div>
          </Playground.Item>
        ))}
        <Playground.Item caption="set by an alert">
          <Alert tone="danger" icon={<WarningCircle />} onDismiss={() => {}} className="w-80">
            Couldn&apos;t sync with the Payments repo.
          </Alert>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-toggles"
        title="Toggles"
        description="With pressed or defaultPressed, an icon button stays on until it's clicked again, like the one that shows a canvas's comments. While on it looks as it does with its menu open. Ghost, muted and secondary only."
        code={[
          `<IconButton icon={<ChatCircle />} label="Comments" defaultPressed={false} />`,
          `<IconButton icon={<ChatCircle />} label="Comments" defaultPressed />`,
          `<IconButton icon={<SquaresFour />} label="Show grid" variant="secondary" defaultPressed />`,
          `<IconButton icon={<ChatCircle />} label="Comments" pressed={showComments} onPressedChange={setShowComments} />`,
        ].join("\n")}
      >
        <Playground.Item caption="off">
          <IconButton icon={<ChatCircle />} label="Comments" defaultPressed={false} />
        </Playground.Item>
        <Playground.Item caption="on">
          <IconButton icon={<ChatCircle />} label="Comments" defaultPressed />
        </Playground.Item>
        <Playground.Item caption="secondary · on">
          <IconButton icon={<SquaresFour />} label="Show grid" variant="secondary" defaultPressed />
        </Playground.Item>
        <Playground.Item caption="controlled · shows a pane">
          <CommentsPaneToggle />
        </Playground.Item>
      </Playground>
    </div>
  );
}

// A mock photo for Avatar: an abstract gradient in the app's public folder, never a real person.
const MOCK_PHOTO = "/mock/avatar-photo.svg";

// One icon per tone, saying the same thing as its color.
const AVATAR_TONES = [
  { tone: "neutral", icon: <Bell />, name: "Bell" },
  { tone: "info", icon: <Info />, name: "Info" },
  { tone: "success", icon: <CheckCircle />, name: "CheckCircle" },
  { tone: "warning", icon: <Warning />, name: "Warning" },
  { tone: "danger", icon: <XCircle />, name: "XCircle" },
] as const;

const toneProp = (tone: string) => (tone === "neutral" ? "" : ` tone="${tone}"`);

function AvatarSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-variants"
        title="Variants"
        description="Default for product UI, quiet in tables, menus and rows. Outlined adds a ring and a soft shadow, for emphasis, like an alert or a feature announcement."
        code={[
          `<Avatar name="Maya Chen" />`,
          `<Avatar name="Maya Chen" variant="outlined" />`,
          `<Avatar icon={<Browser />} shape="square" />`,
          `<Avatar icon={<Browser />} shape="square" variant="outlined" />`,
        ].join("\n")}
      >
        <Playground.Item caption="default">
          <Avatar name="Maya Chen" />
        </Playground.Item>
        <Playground.Item caption="outlined">
          <Avatar name="Maya Chen" variant="outlined" />
        </Playground.Item>
        <Playground.Item caption="icon · default">
          <Avatar icon={<Browser />} shape="square" />
        </Playground.Item>
        <Playground.Item caption="icon · outlined">
          <Avatar icon={<Browser />} shape="square" variant="outlined" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tones"
        title="Tones"
        description="A status color, only to mark a state, on an icon that says the same thing. Never to tell people or spaces apart; they stay neutral."
        code={AVATAR_TONES.map((t) => `<Avatar icon={<${t.name} />} shape="square"${toneProp(t.tone)} />`).join("\n")}
      >
        {AVATAR_TONES.map((t) => (
          <Playground.Item key={t.tone} caption={t.tone}>
            <Avatar icon={t.icon} shape="square" tone={t.tone} />
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-outlined-tones"
        title="Outlined tones"
        description="Outlined in a tone, the ring takes the status color too. The most expressive avatar: one per view, to lead an alert or an announcement."
        code={AVATAR_TONES.map((t) => `<Avatar icon={<${t.name} />} shape="square" variant="outlined"${toneProp(t.tone)} />`).join("\n")}
      >
        {AVATAR_TONES.map((t) => (
          <Playground.Item key={t.tone} caption={`outlined · ${t.tone}`}>
            <Avatar icon={t.icon} shape="square" variant="outlined" tone={t.tone} />
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-shapes"
        title="Shapes"
        description="Round for people, square for things, like a space or a canvas, so the two never look alike."
        code={[`<Avatar name="Maya Chen" />`, `<Avatar name="Design systems" shape="square" />`].join("\n")}
      >
        <Playground.Item caption="round">
          <Avatar name="Maya Chen" />
        </Playground.Item>
        <Playground.Item caption="square">
          <Avatar name="Design systems" shape="square" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Medium, 32px, is the default and starts a canvas row. Small for people in tables and menus, large for a person's detail panel. A square's corners grow with it."
        code={[
          `<Avatar name="Maya Chen" size="sm" />`,
          `<Avatar name="Maya Chen" />`,
          `<Avatar name="Maya Chen" size="lg" />`,
          `<Avatar name="Design systems" shape="square" size="sm" />`,
          `<Avatar name="Design systems" shape="square" />`,
          `<Avatar name="Design systems" shape="square" size="lg" />`,
        ].join("\n")}
      >
        <Playground.Item caption="sm">
          <Avatar name="Maya Chen" size="sm" />
        </Playground.Item>
        <Playground.Item caption="md">
          <Avatar name="Maya Chen" />
        </Playground.Item>
        <Playground.Item caption="lg">
          <Avatar name="Maya Chen" size="lg" />
        </Playground.Item>
        <Playground.Item caption="square · sm">
          <Avatar name="Design systems" shape="square" size="sm" />
        </Playground.Item>
        <Playground.Item caption="square · md">
          <Avatar name="Design systems" shape="square" />
        </Playground.Item>
        <Playground.Item caption="square · lg">
          <Avatar name="Design systems" shape="square" size="lg" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icon-tiles"
        title="Icon tiles"
        description="An icon instead of initials, on a lighter tile with a ring, for a thing like a canvas. Inverse marks the current space in the switcher."
        code={[
          `<Avatar icon={<Browser />} shape="square" size="sm" />`,
          `<Avatar icon={<Browser />} shape="square" />`,
          `<Avatar icon={<Browser />} shape="square" size="lg" />`,
          `<Avatar icon={<SquaresFour />} shape="square" inverse />`,
        ].join("\n")}
      >
        <Playground.Item caption="icon · sm">
          <Avatar icon={<Browser />} shape="square" size="sm" />
        </Playground.Item>
        <Playground.Item caption="icon">
          <Avatar icon={<Browser />} shape="square" />
        </Playground.Item>
        <Playground.Item caption="icon · lg">
          <Avatar icon={<Browser />} shape="square" size="lg" />
        </Playground.Item>
        <Playground.Item caption="inverse">
          <Avatar icon={<SquaresFour />} shape="square" inverse />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-photo"
        title="Photo"
        description="A person's photo when there is one, always with their name. Initials show while it loads, and stay if it fails. Outlined gives it an edge and a soft shadow."
        code={[
          `<Avatar name="Maya Chen" src="/mock/avatar-photo.svg" size="sm" />`,
          `<Avatar name="Maya Chen" src="/mock/avatar-photo.svg" />`,
          `<Avatar name="Maya Chen" src="/mock/avatar-photo.svg" size="lg" />`,
          `<Avatar name="Maya Chen" src="/mock/avatar-photo.svg" size="lg" variant="outlined" />`,
        ].join("\n")}
      >
        <Playground.Item caption="src · sm">
          <Avatar name="Maya Chen" src={MOCK_PHOTO} size="sm" />
        </Playground.Item>
        <Playground.Item caption="src">
          <Avatar name="Maya Chen" src={MOCK_PHOTO} />
        </Playground.Item>
        <Playground.Item caption="src · lg">
          <Avatar name="Maya Chen" src={MOCK_PHOTO} size="lg" />
        </Playground.Item>
        <Playground.Item caption="src · lg · outlined">
          <Avatar name="Maya Chen" src={MOCK_PHOTO} size="lg" variant="outlined" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-emphasis"
        title="For emphasis"
        description="A large outlined tile leads an alert or a feature announcement, its tone and icon saying the same thing, beside a title and a line of text."
        code={[
          `<span className="flex items-start gap-3">`,
          `  <Avatar icon={<Sparkle />} shape="square" size="lg" variant="outlined" tone="info" />`,
          `  <span className="flex flex-col gap-0.5">`,
          `    <span className="text-label-14-medium">Spec trees on every page</span>`,
          `    <span className="text-body-13 text-secondary">Every case, linked to its example.</span>`,
          `  </span>`,
          `</span>`,
        ].join("\n")}
      >
        <Playground.Item caption="outlined · info" className="w-80 max-w-full">
          <span className="flex items-start gap-3">
            <Avatar icon={<Sparkle />} shape="square" size="lg" variant="outlined" tone="info" />
            <span className="flex flex-col gap-0.5">
              <span className="text-label-14-medium">Spec trees on every page</span>
              <span className="text-body-13 text-secondary">Every case, linked to its example.</span>
            </span>
          </span>
        </Playground.Item>
        <Playground.Item caption="outlined · warning" className="w-80 max-w-full">
          <span className="flex items-start gap-3">
            <Avatar icon={<Warning />} shape="square" size="lg" variant="outlined" tone="warning" />
            <span className="flex flex-col gap-0.5">
              <span className="text-label-14-medium">3 canvases use off-system colors</span>
              <span className="text-body-13 text-secondary">Swap them for semantic tokens before the review.</span>
            </span>
          </span>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-with-a-name"
        title="With a name"
        description="Show the name beside a person's avatar: small in a table or a menu. A medium tile starts a canvas row, above its area."
        code={[
          `<span className="flex items-center gap-2">`,
          `  <Avatar name="Priya Rao" size="sm" />`,
          `  Priya Rao`,
          `</span>`,
        ].join("\n")}
      >
        <Playground.Item caption="sm · person">
          <span className="flex items-center gap-2">
            <Avatar name="Priya Rao" size="sm" />
            <span>Priya Rao</span>
          </span>
        </Playground.Item>
        <Playground.Item caption="md · icon tile">
          <span className="flex items-center gap-3">
            <Avatar icon={<Browser />} shape="square" />
            <span className="flex flex-col">
              <span className="text-label-14-medium">Submission policy</span>
              <span className="text-label-12 text-tertiary">Expenses</span>
            </span>
          </span>
        </Playground.Item>
      </Playground>
    </div>
  );
}

const GROUP_PEOPLE = [
  { id: "p1", name: "Priya Nair", detail: "Viewing Web" },
  { id: "p2", name: "Tom Becker", detail: "Viewing Mobile" },
  { id: "p3", name: "Lena Ortiz", detail: "Viewing Web" },
  { id: "p4", name: "Jon Park", detail: "Viewing Components" },
  { id: "p5", name: "Ava Chen", detail: "Viewing Web" },
  { id: "p6", name: "Marco Ruiz", detail: "Viewing Web", away: true },
  { id: "p7", name: "Noa Levi", detail: "Viewing Mobile" },
];
const GROUP_YOU = { id: "me", name: "Sam S", detail: "Viewing Web", you: true };

function AvatarGroupSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-people"
        title="People"
        description="Square 24px avatars, each 2px over the one before with a ring in the panel's fill. The most recent first, the viewer last. Hover one for their name and where they are."
        code={`<AvatarGroup label="In this canvas" people={[{ id, name, detail: "Viewing Web" }, …, { id, name, you: true }]} />`}
      >
        <Playground.Item caption="2 people">
          <AvatarGroup label="In this canvas" people={[GROUP_PEOPLE[0], GROUP_YOU]} />
        </Playground.Item>
        <Playground.Item caption="3 people">
          <AvatarGroup label="In this canvas" people={[...GROUP_PEOPLE.slice(0, 2), GROUP_YOU]} />
        </Playground.Item>
        <Playground.Item caption="only you">
          <AvatarGroup label="In this canvas" people={[GROUP_YOU]} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-overflow"
        title="Overflow"
        description="Past max, 4 by default, the rest become +N, which lists everyone with the page they're on. The viewer always shows, last."
        code={`<AvatarGroup label="In this canvas" people={eightPeople} />`}
      >
        <Playground.Item caption="8 people">
          <AvatarGroup label="In this canvas" people={[...GROUP_PEOPLE, GROUP_YOU]} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-away"
        title="Away"
        description="Someone whose tab is in the background stays in the row, lighter. The ring stays solid."
        code={`<AvatarGroup people={[{ id, name, away: true }, …]} />`}
      >
        <Playground.Item caption="away">
          <AvatarGroup label="In this canvas" people={[GROUP_PEOPLE[0], { ...GROUP_PEOPLE[1], away: true }, GROUP_YOU]} />
        </Playground.Item>
      </Playground>
    </div>
  );
}

// One label per tone: neutral for an area, a status only for a state.
const BADGE_TONES = [
  { tone: "neutral", label: "Expenses" },
  { tone: "info", label: "In progress" },
  { tone: "success", label: "Approved" },
  { tone: "warning", label: "Pending" },
  { tone: "danger", label: "Failed" },
] as const;

function BadgeSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-variants"
        title="Variants"
        description="Default for most badges, a fill that stays quiet in tables and rows. Outlined adds a border, to stand out a little, like a version after a title or a new feature."
        code={[
          `<Badge>Expenses</Badge>`,
          `<Badge variant="outlined">Expenses</Badge>`,
          `<Badge tone="info">In progress</Badge>`,
          `<Badge variant="outlined" tone="info">In progress</Badge>`,
        ].join("\n")}
      >
        <Playground.Item caption="default">
          <Badge>Expenses</Badge>
        </Playground.Item>
        <Playground.Item caption="outlined">
          <Badge variant="outlined">Expenses</Badge>
        </Playground.Item>
        <Playground.Item caption="info · default">
          <Badge tone="info">In progress</Badge>
        </Playground.Item>
        <Playground.Item caption="info · outlined">
          <Badge variant="outlined" tone="info">
            In progress
          </Badge>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tones"
        title="Tones"
        description="Neutral for areas, roles and versions. A status color only for a state: info, success, warning or danger."
        code={BADGE_TONES.map((t) => `<Badge${t.tone === "neutral" ? "" : ` tone="${t.tone}"`}>${t.label}</Badge>`).join("\n")}
      >
        {BADGE_TONES.map((t) => (
          <Playground.Item key={t.tone} caption={t.tone}>
            <Badge tone={t.tone}>{t.label}</Badge>
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-outlined-tones"
        title="Outlined tones"
        description="Outlined in a tone, the border takes the status color. Keep one variant per row or column, so a table reads evenly."
        code={BADGE_TONES.map((t) => `<Badge variant="outlined"${t.tone === "neutral" ? "" : ` tone="${t.tone}"`}>${t.label}</Badge>`).join("\n")}
      >
        {BADGE_TONES.map((t) => (
          <Playground.Item key={t.tone} caption={`outlined · ${t.tone}`}>
            <Badge variant="outlined" tone={t.tone}>
              {t.label}
            </Badge>
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-status-dots"
        title="Status dots"
        description="A dot on a neutral badge: the quiet way to show a state. Prefer it to a status tone when there are many on screen."
        code={[
          `<Badge dot="success">Live</Badge>`,
          `<Badge dot="info">Building</Badge>`,
          `<Badge dot="warning">Experimental</Badge>`,
          `<Badge dot="danger">Check failed</Badge>`,
        ].join("\n")}
      >
        <Playground.Item caption='dot="success"'>
          <Badge dot="success">Live</Badge>
        </Playground.Item>
        <Playground.Item caption='dot="info"'>
          <Badge dot="info">Building</Badge>
        </Playground.Item>
        <Playground.Item caption='dot="warning"'>
          <Badge dot="warning">Experimental</Badge>
        </Playground.Item>
        <Playground.Item caption='dot="danger"'>
          <Badge dot="danger">Check failed</Badge>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icons"
        title="Icons"
        description="A 12px icon before the label, when it says what the count is, like flags or comments."
        code={[
          `<Badge tone="warning" icon={<Flag />}>3 off-system</Badge>`,
          `<Badge tone="info" icon={<Sparkle />}>Claude building</Badge>`,
          `<Badge icon={<ChatCircle />}>7 comments</Badge>`,
        ].join("\n")}
      >
        <Playground.Item caption="warning · icon">
          <Badge tone="warning" icon={<Flag />}>
            3 off-system
          </Badge>
        </Playground.Item>
        <Playground.Item caption="info · icon">
          <Badge tone="info" icon={<Sparkle />}>
            Claude building
          </Badge>
        </Playground.Item>
        <Playground.Item caption="neutral · icon">
          <Badge icon={<ChatCircle />}>7 comments</Badge>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Medium, 22px, is the default. Small, 16px, sits inline with 14px text, like after a canvas title. No more than two after a title."
        code={[
          `<Badge>v4</Badge>`,
          `<span className="flex items-center gap-2">`,
          `  Submission policy`,
          `  <Badge size="sm" tone="warning" icon={<Flag />}>3 off-system</Badge>`,
          `  <Badge size="sm">v4</Badge>`,
          `</span>`,
        ].join("\n")}
      >
        <Playground.Item caption="md">
          <Badge>v4</Badge>
        </Playground.Item>
        <Playground.Item caption="sm · after a title">
          <span className="flex items-center gap-2">
            <span className="text-label-14-medium">Submission policy</span>
            <Badge size="sm" tone="warning" icon={<Flag />}>
              3 off-system
            </Badge>
            <Badge size="sm">v4</Badge>
          </span>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** A canvas's trail, from the top down; the last one is the page. Mock data. */
const CANVAS_TRAIL = ["Payments", "Checkout redesign", "Card form", "Versions", "Version 12", "Comments"];
const LONG_TRAIL = ["Payments and invoicing for small teams", "Checkout redesign with saved cards and wallets", "Card form error states and inline validation"];

/** Linked crumbs from labels, to `#breadcrumbs` here. */
const links = (labels: string[]) =>
  labels.map((label) => (
    <Breadcrumb key={label} href="#breadcrumbs">
      {label}
    </Breadcrumb>
  ));

/** A trail from labels: links, then the last one as the current page. */
const crumbs = (labels: string[]) => [...links(labels.slice(0, -1)), <Breadcrumb key={labels.at(-1)}>{labels.at(-1)}</Breadcrumb>];

/** The code for a trail of labels, one crumb per line. */
function crumbsCode(labels: string[], props = "") {
  return [
    `<Breadcrumbs${props}>`,
    ...labels.map((label, i) =>
      i < labels.length - 1 ? `  <Breadcrumb render={<Link href="…" />}>${label}</Breadcrumb>` : `  <Breadcrumb>${label}</Breadcrumb>`,
    ),
    `</Breadcrumbs>`,
  ].join("\n");
}

const TRAIL = ["Settings", "Members", "Maya Chen"];

const DESIGN_SYSTEMS = [
  { value: "internal-app", name: "Internal app" },
  { value: "slash-ds", name: "Slash DS" },
];

const SWITCHER_CODE = [
  `<Breadcrumbs>`,
  `  <Breadcrumb`,
  `    render={<Link href="/design-systems/internal-app" />}`,
  `    switcher={{`,
  `      label: "Design systems",`,
  `      items: [{ value: "internal-app", name: "Internal app" }, { value: "slash-ds", name: "Slash DS" }],`,
  `      value: "internal-app",`,
  `      onValueChange: (value) => router.push(\`/design-systems/\${value}\`),`,
  `    }}`,
  `  >`,
  `    Internal app`,
  `  </Breadcrumb>`,
  `  <Breadcrumb>Components</Breadcrumb>`,
  `  <Breadcrumb>Button</Breadcrumb>`,
  `</Breadcrumbs>`,
].join("\n");

/** A crumb with a switcher, starting on the first sibling. Picking one renames the crumb and moves the check; here it goes nowhere. */
function SwitcherCrumb({ label, items }: { label: string; items: Array<{ value: string; name: string }> }) {
  const [value, setValue] = useState(items[0].value);
  return (
    <Breadcrumb href="#breadcrumbs" switcher={{ label, items, value, onValueChange: setValue }}>
      {items.find((i) => i.value === value)?.name}
    </Breadcrumb>
  );
}

/** "Internal app ⇅", a crumb that switches between the design systems. */
const SystemCrumb = () => <SwitcherCrumb label="Design systems" items={DESIGN_SYSTEMS} />;

function BreadcrumbsSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-trail"
        title="A trail"
        description="Links back up, then the page you're on. The last crumb is the current page: primary, and not a link."
        code={crumbsCode(TRAIL)}
      >
        <Breadcrumbs>{crumbs(TRAIL)}</Breadcrumbs>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Both medium weight. md, label-14, is the default: the page header uses it, at the size of the sidebar's space switcher. lg, label-16, is for a trail that needs more weight."
        code={[`<Breadcrumbs>…</Breadcrumbs>`, `<Breadcrumbs size="lg">…</Breadcrumbs>`].join("\n")}
      >
        <Playground.Item caption="md">
          <Breadcrumbs>{crumbs(TRAIL)}</Breadcrumbs>
        </Playground.Item>
        <Playground.Item caption="lg">
          <Breadcrumbs size="lg">{crumbs(TRAIL)}</Breadcrumbs>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-plain-text"
        title="A level with no page"
        description="A crumb without a link is plain text, for a level that groups pages but has none of its own, like Components here."
        code={[
          `<Breadcrumbs>`,
          `  <Breadcrumb render={<Link href="/design-systems/internal-app" />}>Internal app</Breadcrumb>`,
          `  <Breadcrumb>Components</Breadcrumb>`,
          `  <Breadcrumb>Table</Breadcrumb>`,
          `</Breadcrumbs>`,
        ].join("\n")}
      >
        <Breadcrumbs>
          <Breadcrumb href="#breadcrumbs">Internal app</Breadcrumb>
          <Breadcrumb>Components</Breadcrumb>
          <Breadcrumb>Table</Breadcrumb>
        </Breadcrumbs>
      </Playground>
      <Playground
        id="example-page-header"
        resizable
        title="In a page header"
        description="Pass the crumbs above the page to the page header. It draws a large trail and adds the title as the last crumb, as the page's h1."
        code={[
          `<PageHeader`,
          `  breadcrumbs={[`,
          `    <Breadcrumb key="settings" render={<Link href="/settings" />}>Settings</Breadcrumb>,`,
          `    <Breadcrumb key="members" render={<Link href="/settings/members" />}>Members</Breadcrumb>,`,
          `  ]}`,
          `  title="Maya Chen"`,
          `/>`,
        ].join("\n")}
      >
        <div className={HEADER_SURFACE}>
          <PageHeader breadcrumbs={links(TRAIL.slice(0, -1))} title="Maya Chen" />
        </div>
      </Playground>
      <Playground
        id="example-switch-spaces"
        title="Switch spaces"
        description="A crumb can carry a caret that lists its siblings, like the other design systems. Pick one to switch without going up a level first. The name still links to its own page."
        code={SWITCHER_CODE}
      >
        <Playground.Item caption="md">
          <Breadcrumbs>
            <SystemCrumb />
            <Breadcrumb>Components</Breadcrumb>
            <Breadcrumb>Button</Breadcrumb>
          </Breadcrumbs>
        </Playground.Item>
        <Playground.Item caption="lg · in a page header" className="w-120 max-w-full">
          <div className={HEADER_SURFACE}>
            <PageHeader
              breadcrumbs={[
                <SystemCrumb key="system" />,
                <Breadcrumb key="components">Components</Breadcrumb>,
              ]}
              title="Button"
            />
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-long-names"
        resizable
        title="Long names"
        description="The trail stays on one line. Earlier crumbs stop at 192px and give up their room first; the page you're on truncates last. Narrow it."
        code={crumbsCode(LONG_TRAIL)}
      >
        <div className="flex w-full">
          <Breadcrumbs>{crumbs(LONG_TRAIL)}</Breadcrumbs>
        </div>
      </Playground>
      <Playground
        id="example-folded"
        title="Long trails"
        description="Past four crumbs, the first and the last two stay, and the ones between fold into a menu of their links. maxItems moves the cut."
        code={crumbsCode(CANVAS_TRAIL)}
      >
        <Playground.Item caption="6 crumbs">
          <Breadcrumbs>{crumbs(CANVAS_TRAIL)}</Breadcrumbs>
        </Playground.Item>
        <Playground.Item caption="maxItems={3}">
          <Breadcrumbs maxItems={3}>{crumbs(CANVAS_TRAIL)}</Breadcrumbs>
        </Playground.Item>
      </Playground>
    </div>
  );
}

// Inputs, selects and fields fill their width, so their canvases are resizable and each item has a
// width the control fills; narrowing the canvas wraps the items, then narrows them.
const FILL = "w-60 max-w-full";
const FILL_WIDE = "w-72 max-w-full";

const SLASH_KEY = <Kbd size="sm">/</Kbd>;

function InputSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-text"
        resizable
        title="Text"
        description="One line of text, like a name, a URL or a search. The placeholder is an example of what goes in, never the label."
        code={[`<Input aria-label="Email" placeholder="name@slash.com" />`, `<Input aria-label="Canvas name" defaultValue="Submission policy" />`].join("\n")}
      >
        <Playground.Item caption="placeholder" className={FILL}>
          <Input aria-label="Email" placeholder="name@slash.com" />
        </Playground.Item>
        <Playground.Item caption="value" className={FILL}>
          <Input aria-label="Canvas name" defaultValue="Submission policy" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        resizable
        title="Sizes"
        description="Medium, 32px, is the default. Small for filters in a dense toolbar, large for forms in a side panel. The same heights as Select and Button."
        code={[
          `<Input aria-label="Search" placeholder="Small" size="sm" />`,
          `<Input aria-label="Search" placeholder="Medium" />`,
          `<Input aria-label="Search" placeholder="Large" size="lg" />`,
        ].join("\n")}
      >
        <Playground.Item caption="sm" className={FILL}>
          <Input aria-label="Search" placeholder="Small" size="sm" />
        </Playground.Item>
        <Playground.Item caption="md" className={FILL}>
          <Input aria-label="Search" placeholder="Medium" />
        </Playground.Item>
        <Playground.Item caption="lg" className={FILL}>
          <Input aria-label="Search" placeholder="Large" size="lg" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icon-and-end"
        resizable
        title="Icon and end"
        description="An icon at the start, like a magnifying glass on search. Something at the end, like a shortcut hint or a unit."
        code={[
          `<Input aria-label="Search canvases" placeholder="Search canvases" icon={<MagnifyingGlass />} end={<Kbd size="sm">/</Kbd>} />`,
          `<Input aria-label="Limit" defaultValue="2,500" end={<span>USD</span>} />`,
        ].join("\n")}
      >
        <Playground.Item caption="icon · end" className={FILL_WIDE}>
          <Input aria-label="Search canvases" placeholder="Search canvases" icon={<MagnifyingGlass />} end={SLASH_KEY} />
        </Playground.Item>
        <Playground.Item caption="end" className={FILL}>
          <Input aria-label="Limit" defaultValue="2,500" end={<span className="text-label-13 text-tertiary">USD</span>} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        resizable
        title="States"
        description="Invalid draws a red border; the field around it says what's wrong. Disabled fills it and grays the text. Hover and focus are live."
        code={[`<Input aria-label="Email" defaultValue="maya@" invalid />`, `<Input aria-label="Workspace" defaultValue="Slash" disabled />`].join("\n")}
      >
        <Playground.Item caption="invalid" className={FILL}>
          <Input aria-label="Email" defaultValue="maya@" invalid />
        </Playground.Item>
        <Playground.Item caption="disabled" className={FILL}>
          <Input aria-label="Workspace" defaultValue="Slash" disabled />
        </Playground.Item>
      </Playground>
    </div>
  );
}

function FieldSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-hint"
        resizable
        title="Label and hint"
        description="A label that says what goes in, always visible, and a hint of one line under the control when it helps. Around one input or one select."
        code={[
          `<Field label="Canvas name" description="People see this in the canvases table.">`,
          `  <Input placeholder="Submission policy" />`,
          `</Field>`,
          `<Field label="Role" description="What they can do in their areas.">`,
          `  <Select items={roles} defaultValue="builder" />`,
          `</Field>`,
        ].join("\n")}
      >
        <Playground.Item caption="input · description" className={FILL_WIDE}>
          <Field label="Canvas name" description="People see this in the canvases table." className="w-full">
            <Input placeholder="Submission policy" />
          </Field>
        </Playground.Item>
        <Playground.Item caption="select · description" className={FILL_WIDE}>
          <Field label="Role" description="What they can do in their areas." className="w-full">
            <Select items={ROLES} defaultValue="builder" />
          </Field>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-error"
        resizable
        title="Error"
        description="Invalid turns the control red and the error takes the hint's place. Write it as what to do, not what went wrong."
        code={[
          `<Field`,
          `  label="Email"`,
          `  description="Where review requests go."`,
          `  invalid`,
          `  error="Use a work email, like name@slash.com."`,
          `>`,
          `  <Input defaultValue="maya@" />`,
          `</Field>`,
        ].join("\n")}
      >
        <Playground.Item caption="invalid · error" className={FILL_WIDE}>
          <Field label="Email" description="Where review requests go." invalid error="Use a work email, like name@slash.com." className="w-full">
            <Input defaultValue="maya@" />
          </Field>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-disabled"
        resizable
        title="Disabled"
        description="The label and the control turn gray. Use the hint to say why it can't be changed."
        code={[`<Field label="Workspace" description="Set by your admin." disabled>`, `  <Input defaultValue="Slash" />`, `</Field>`].join("\n")}
      >
        <Playground.Item caption="disabled" className={FILL_WIDE}>
          <Field label="Workspace" description="Set by your admin." disabled className="w-full">
            <Input defaultValue="Slash" />
          </Field>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-stacked"
        resizable
        title="Stacked"
        description="Fields in a form go in one column: 6px between a label and its control, 16px between fields."
        code={[
          `<div className="flex flex-col gap-4">`,
          `  <Field label="Name">`,
          `    <Input defaultValue="Maya Chen" />`,
          `  </Field>`,
          `  <Field label="Email" description="Where review requests go.">`,
          `    <Input defaultValue="maya@slash.com" />`,
          `  </Field>`,
          `  <Field label="Role">`,
          `    <Select items={roles} defaultValue="builder" />`,
          `  </Field>`,
          `</div>`,
        ].join("\n")}
      >
        <div className="flex w-80 max-w-full flex-col gap-4">
          <Field label="Name">
            <Input defaultValue="Maya Chen" />
          </Field>
          <Field label="Email" description="Where review requests go.">
            <Input defaultValue="maya@slash.com" />
          </Field>
          <Field label="Role">
            <Select items={ROLES} defaultValue="builder" />
          </Field>
        </div>
      </Playground>
      <Playground
        id="example-fieldset"
        resizable
        title="Fieldset"
        description="A long form's fields, a few at a time under a legend that names them, with a line under it. 32px between fieldsets."
        code={[
          `<Fieldset legend="Profile" description="People see these on your comments.">`,
          `  <Field label="Name">`,
          `    <Input defaultValue="Maya Chen" />`,
          `  </Field>`,
          `  <Field label="Email">`,
          `    <Input defaultValue="maya@slash.com" />`,
          `  </Field>`,
          `</Fieldset>`,
          `<Fieldset legend="Reviews">`,
          `  <Field label="Default reviewer">`,
          `    <Select items={members} defaultValue="jp" />`,
          `  </Field>`,
          `  <Checkbox label="Email me when a review is done" defaultChecked />`,
          `</Fieldset>`,
        ].join("\n")}
      >
        <div className="flex w-80 max-w-full flex-col gap-8">
          <Fieldset legend="Profile" description="People see these on your comments.">
            <Field label="Name">
              <Input defaultValue="Maya Chen" />
            </Field>
            <Field label="Email">
              <Input defaultValue="maya@slash.com" />
            </Field>
          </Fieldset>
          <Fieldset legend="Reviews">
            <Field label="Default reviewer">
              <Select items={REVIEWERS} defaultValue="jp" />
            </Field>
            <Checkbox label="Email me when a review is done" defaultChecked />
          </Fieldset>
        </div>
      </Playground>
    </div>
  );
}

const REVIEWERS = [
  { value: "mc", label: "Maya Chen" },
  { value: "jp", label: "Jonah Park" },
  { value: "tw", label: "Theo Walsh" },
];

const MEMBER_ROLES = [
  { id: "mc", name: "Maya Chen", role: "builder" },
  { id: "jp", name: "Jonah Park", role: "reviewer" },
  { id: "tw", name: "Theo Walsh", role: "admin" },
];

const ACCESS = [
  { value: "private", label: "Only me", icon: <Lock /> },
  { value: "team", label: "Team", icon: <Users /> },
  { value: "link", label: "Anyone with the link", icon: <LinkSimple /> },
];

const ROLE_FILTERS = [{ value: "all", label: "All roles" }, ...ROLES];

const SYSTEM_ITEMS: SelectItem[] = [
  { value: "internal-app", label: "Internal app", avatar: { icon: <AppWindow />, shape: "square", inverse: true } },
  { value: "slash-app", label: "Slash app", avatar: { icon: <CreditCard />, shape: "square", inverse: true } },
];

const ASSIGNEES = [
  { value: "mc", label: "Maya Chen", avatar: { name: "Maya Chen" } },
  { value: "jp", label: "Jonah Park", avatar: { name: "Jonah Park" } },
  { value: "tw", label: "Theo Walsh", avatar: { name: "Theo Walsh" } },
];

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "name", label: "Name" },
];

function SelectSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-placeholder"
        resizable
        title="Placeholder and value"
        description="Pick one from a short list. Until something is picked, the placeholder says what to pick."
        code={[`<Select aria-label="Role" items={roles} placeholder="Role" />`, `<Select aria-label="Role" items={roles} defaultValue="builder" />`].join("\n")}
      >
        <Playground.Item caption="placeholder" className={FILL}>
          <Select aria-label="Role" items={ROLES} placeholder="Role" />
        </Playground.Item>
        <Playground.Item caption="value" className={FILL}>
          <Select aria-label="Role" items={ROLES} defaultValue="builder" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        resizable
        title="Sizes"
        description="Medium, 32px, is the default. Small inside a table row, large in a side panel. The same heights as Input."
        code={[
          `<Select aria-label="Role" items={roles} defaultValue="reviewer" size="sm" />`,
          `<Select aria-label="Role" items={roles} defaultValue="reviewer" />`,
          `<Select aria-label="Role" items={roles} defaultValue="reviewer" size="lg" />`,
        ].join("\n")}
      >
        <Playground.Item caption="sm" className={FILL}>
          <Select aria-label="Role" items={ROLES} defaultValue="reviewer" size="sm" />
        </Playground.Item>
        <Playground.Item caption="md" className={FILL}>
          <Select aria-label="Role" items={ROLES} defaultValue="reviewer" />
        </Playground.Item>
        <Playground.Item caption="lg" className={FILL}>
          <Select aria-label="Role" items={ROLES} defaultValue="reviewer" size="lg" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icons"
        resizable
        title="Icons"
        description="Options with their own icons show the current one before the value. A fixed icon, like a funnel for a filter, stays the same whatever is picked."
        code={[
          `const access = [`,
          `  { value: "private", label: "Only me", icon: <Lock /> },`,
          `  { value: "team", label: "Team", icon: <Users /> },`,
          `  { value: "link", label: "Anyone with the link", icon: <LinkSimple /> },`,
          `];`,
          `<Select aria-label="Who can see it" items={access} defaultValue="team" />`,
          `<Select aria-label="Role" icon={<Funnel />} items={roleFilters} defaultValue="all" />`,
        ].join("\n")}
      >
        <Playground.Item caption="each option's" className={FILL}>
          <Select aria-label="Who can see it" items={ACCESS} defaultValue="team" />
        </Playground.Item>
        <Playground.Item caption="fixed" className={FILL}>
          <Select aria-label="Role" icon={<Funnel />} items={ROLE_FILTERS} defaultValue="all" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-avatars"
        resizable
        title="Avatars"
        description="For people or spaces. Each option takes Avatar's props, and Select sizes it, 20px, as far from the left edge as from the top and bottom."
        code={[
          `const assignees = [{ value: "mc", label: "Maya Chen", avatar: { name: "Maya Chen" } }, …];`,
          `<Select aria-label="Assignee" items={assignees} placeholder="Assignee" />`,
          `<Select aria-label="Assignee" items={assignees} defaultValue="mc" />`,
          `<Select aria-label="System" items={systems} defaultValue="internal-app" />`,
        ].join("\n")}
      >
        <Playground.Item caption="placeholder" className={FILL}>
          <Select aria-label="Assignee" items={ASSIGNEES} placeholder="Assignee" />
        </Playground.Item>
        <Playground.Item caption="person" className={FILL}>
          <Select aria-label="Assignee" items={ASSIGNEES} defaultValue="mc" />
        </Playground.Item>
        <Playground.Item caption="space" className={FILL}>
          <Select aria-label="System" items={SYSTEM_ITEMS} defaultValue="internal-app" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-ghost"
        resizable
        title="Ghost"
        description="No frame until it's hovered, and a medium label, for a select that stands alone: a switcher in a sidebar, with each option's tile, or a sort in a toolbar."
        code={[
          `const systems = [`,
          `  { value: "internal-app", label: "Internal app", avatar: { icon: <AppWindow />, shape: "square", inverse: true } },`,
          `  { value: "slash-app", label: "Slash app", avatar: { icon: <CreditCard />, shape: "square", inverse: true } },`,
          `];`,
          `<Select variant="ghost" aria-label="System" items={systems} defaultValue="internal-app" />`,
          `<Select variant="ghost" size="sm" aria-label="Sort" icon={<SortAscending />} items={sorts} defaultValue="newest" />`,
        ].join("\n")}
      >
        <Playground.Item caption="switcher" className={FILL}>
          <Select variant="ghost" aria-label="System" items={SYSTEM_ITEMS} defaultValue="internal-app" />
        </Playground.Item>
        <Playground.Item caption="sort">
          <Select variant="ghost" size="sm" aria-label="Sort" icon={<SortAscending />} items={SORTS} defaultValue="newest" />
        </Playground.Item>
        <Playground.Item caption="disabled" className={FILL}>
          <Select variant="ghost" aria-label="System" items={SYSTEM_ITEMS} defaultValue="slash-app" disabled />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        resizable
        title="States"
        description="Invalid draws a red border. Disabled grays it and keeps it shut. Open one: the list sits below, at least as wide, with a check on the current option."
        code={[
          `<Select aria-label="Role" items={roles} placeholder="Role" invalid />`,
          `<Select aria-label="Role" items={roles} defaultValue="admin" disabled />`,
          `<Select aria-label="Role" items={roles} defaultValue="builder" />`,
        ].join("\n")}
      >
        <Playground.Item caption="invalid" className={FILL}>
          <Select aria-label="Role" items={ROLES} placeholder="Role" invalid />
        </Playground.Item>
        <Playground.Item caption="disabled" className={FILL}>
          <Select aria-label="Role" items={ROLES} defaultValue="admin" disabled />
        </Playground.Item>
        <Playground.Item caption="open" className={FILL}>
          <Select aria-label="Role" items={ROLES} defaultValue="builder" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-in-a-table"
        resizable
        title="In a table row"
        description="Small, with a name that says whose it is, like “Role for Maya Chen”."
        code={[
          `<TableCell>`,
          `  <Select aria-label={\`Role for \${m.name}\`} items={roles} defaultValue={m.role} size="sm" />`,
          `</TableCell>`,
        ].join("\n")}
      >
        <Table aria-label="Member roles" frame className="w-full">
          <TableHeader>
            <TableColumn isRowHeader nowrap>
              Member
            </TableColumn>
            <TableColumn className="w-40">Role</TableColumn>
          </TableHeader>
          <TableBody>
            {MEMBER_ROLES.map((m) => (
              <TableRow key={m.id} id={m.id}>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Avatar name={m.name} size="sm" />
                    {m.name}
                  </span>
                </TableCell>
                <TableCell>
                  <Select aria-label={`Role for ${m.name}`} items={ROLES} defaultValue={m.role} size="sm" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Playground>
    </div>
  );
}

// Overlays open from their triggers, so each canvas shows the trigger and says to open it.

// Each in its entry's order, the default first.
const POPOVER_SIDES = ["bottom", "top", "left", "right"] as const;
const TOOLTIP_SIDES = ["top", "bottom", "left", "right"] as const;
const sideName = (side: string) => side[0].toUpperCase() + side.slice(1);

function MenuSpecimen() {
  const [sort, setSort] = useState("changed");
  const [shown, setShown] = useState(["summary", "status", "updated"]);
  const show = (column: string) => (on: boolean) => setShown((s) => (on ? [...s, column] : s.filter((c) => c !== column)));
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-actions"
        title="Actions"
        description="Actions on one thing, like a canvas. Icons before labels, a shortcut as meta, a disabled item, and the destructive one last after a separator. Open it."
        code={[
          `<Menu>`,
          `  <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" variant="secondary" />} />`,
          `  <MenuPopup>`,
          `    <MenuItem icon={<PencilSimple />}>Rename</MenuItem>`,
          `    <MenuItem icon={<LinkSimple />} meta="⌘L">Copy link</MenuItem>`,
          `    <MenuItem icon={<Copy />} disabled>Duplicate</MenuItem>`,
          `    <MenuSeparator />`,
          `    <MenuItem icon={<Trash />} destructive>Delete canvas</MenuItem>`,
          `  </MenuPopup>`,
          `</Menu>`,
        ].join("\n")}
      >
        <Playground.Item caption="icon · meta · disabled · destructive">
          <Menu>
            <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" variant="secondary" />} />
            <MenuPopup className="w-56">
              <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
              <MenuItem icon={<LinkSimple />} meta="⌘L">
                Copy link
              </MenuItem>
              <MenuItem icon={<Copy />} disabled>
                Duplicate
              </MenuItem>
              <MenuSeparator />
              <MenuItem icon={<Trash />} destructive>
                Delete canvas
              </MenuItem>
            </MenuPopup>
          </Menu>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-choices"
        title="Choices"
        description="Pick one, like a sort order: a check on the current choice, and a pick closes the menu. A button with a caret opens it."
        code={[
          `<Menu>`,
          `  <MenuTrigger render={<Button iconEnd={<CaretDown />}>Sort</Button>} />`,
          `  <MenuPopup>`,
          `    <MenuGroup>`,
          `      <MenuGroupLabel>Sort by</MenuGroupLabel>`,
          `      <MenuRadioGroup value={sort} onValueChange={setSort}>`,
          `        <MenuRadioItem value="changed">Date changed</MenuRadioItem>`,
          `        <MenuRadioItem value="created">Date created</MenuRadioItem>`,
          `        <MenuRadioItem value="name">Name</MenuRadioItem>`,
          `      </MenuRadioGroup>`,
          `    </MenuGroup>`,
          `  </MenuPopup>`,
          `</Menu>`,
        ].join("\n")}
      >
        <Playground.Item caption="radio">
          <Menu>
            <MenuTrigger render={<Button iconEnd={<CaretDown />}>Sort</Button>} />
            <MenuPopup className="w-56">
              <MenuGroup>
                <MenuGroupLabel>Sort by</MenuGroupLabel>
                <MenuRadioGroup value={sort} onValueChange={(v: string) => setSort(v)}>
                  <MenuRadioItem value="changed">Date changed</MenuRadioItem>
                  <MenuRadioItem value="created">Date created</MenuRadioItem>
                  <MenuRadioItem value="name">Name</MenuRadioItem>
                </MenuRadioGroup>
              </MenuGroup>
            </MenuPopup>
          </Menu>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-checkbox"
        title="On and off"
        description="Settings that each turn on and off, like the columns a table shows: a check on each one that's on, and the menu stays open so several can change. One that has to stay on is disabled."
        code={[
          `<Menu>`,
          `  <MenuTrigger render={<Button icon={<Columns />}>Columns</Button>} />`,
          `  <MenuPopup>`,
          `    <MenuGroup>`,
          `      <MenuGroupLabel>Show columns</MenuGroupLabel>`,
          `      <MenuCheckboxItem checked disabled>Canvas</MenuCheckboxItem>`,
          `      <MenuCheckboxItem checked={shown.includes("summary")} onCheckedChange={show("summary")}>Summary</MenuCheckboxItem>`,
          `      …`,
          `    </MenuGroup>`,
          `  </MenuPopup>`,
          `</Menu>`,
        ].join("\n")}
      >
        <Playground.Item caption="checkbox">
          <Menu>
            <MenuTrigger render={<Button icon={<Columns />}>Columns</Button>} />
            <MenuPopup className="w-56">
              <MenuGroup>
                <MenuGroupLabel>Show columns</MenuGroupLabel>
                <MenuCheckboxItem checked disabled>
                  Canvas
                </MenuCheckboxItem>
                {[
                  ["summary", "Summary"],
                  ["status", "Status"],
                  ["owner", "Owner"],
                  ["updated", "Updated"],
                ].map(([id, name]) => (
                  <MenuCheckboxItem key={id} checked={shown.includes(id)} onCheckedChange={show(id)}>
                    {name}
                  </MenuCheckboxItem>
                ))}
              </MenuGroup>
            </MenuPopup>
          </Menu>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-groups"
        title="Groups"
        description="Related items under a small label, split by separators. A small tile can stand in for an icon, like a space's. Keep a menu under ten items."
        code={[
          `<MenuPopup>`,
          `  <MenuItem icon={<PencilSimple />}>Rename</MenuItem>`,
          `  <MenuItem icon={<LinkSimple />}>Copy link</MenuItem>`,
          `  <MenuSeparator />`,
          `  <MenuGroup>`,
          `    <MenuGroupLabel>Move to</MenuGroupLabel>`,
          `    <MenuItem icon={<Avatar icon={<Browser />} shape="square" size="sm" />}>App design</MenuItem>`,
          `    …`,
          `  </MenuGroup>`,
          `</MenuPopup>`,
        ].join("\n")}
      >
        <Playground.Item caption="group · label · separator">
          <Menu>
            <MenuTrigger render={<Button iconEnd={<CaretDown />}>Canvas</Button>} />
            <MenuPopup className="w-60">
              <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
              <MenuItem icon={<LinkSimple />}>Copy link</MenuItem>
              <MenuSeparator />
              <MenuGroup>
                <MenuGroupLabel>Move to</MenuGroupLabel>
                {SPACES.map((s) => (
                  <MenuItem key={s.value} icon={<Avatar icon={s.icon} shape="square" size="sm" />} meta={s.meta}>
                    {s.name}
                  </MenuItem>
                ))}
              </MenuGroup>
            </MenuPopup>
          </Menu>
        </Playground.Item>
      </Playground>
    </div>
  );
}

const LINKS = [
  { name: "DES-865 Submission policy", app: "Linear" },
  { name: "Card policy spec", app: "Notion" },
  { name: "Walkthrough · 3 min", app: "Loom" },
  { name: "Explorations", app: "Paper" },
];

/** A canvas's links: content, not actions. Rows sized from padding, like menu items. */
function LinkRows() {
  return LINKS.map((l) => (
    <a
      key={l.name}
      href="#popover"
      className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-label-14 transition outline-none hover:bg-muted focus-visible:bg-muted"
    >
      <LinkSimple className="size-icon-md shrink-0 text-secondary" />
      <span className="min-w-0 flex-1 truncate">{l.name}</span>
      <span className="text-label-12 text-tertiary">{l.app}</span>
    </a>
  ));
}

function PopoverSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-content"
        title="Content"
        description="Something to read or follow, not a list of actions, like a canvas's links. A heading row names it, with a count at the end. Open it."
        code={[
          `<Popover>`,
          `  <PopoverTrigger render={<Button size="sm" icon={<LinkSimple />} aria-label="4 links">4</Button>} />`,
          `  <PopoverPopup title="Links" meta={4}>`,
          `    <a href="…" className="flex items-center gap-2 rounded-sm px-2 py-1.5 …">…</a>`,
          `  </PopoverPopup>`,
          `</Popover>`,
        ].join("\n")}
      >
        <Playground.Item caption="title · meta">
          <Popover>
            <PopoverTrigger
              render={
                <Button size="sm" icon={<LinkSimple />} aria-label={`${LINKS.length} links`}>
                  {LINKS.length}
                </Button>
              }
            />
            <PopoverPopup title="Links" meta={LINKS.length}>
              <LinkRows />
            </PopoverPopup>
          </Popover>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-form"
        title="A small form"
        description="A filter or a setting that takes a moment, like when a canvas changed. Anything longer belongs in a dialog or a side panel."
        code={[
          `<Popover>`,
          `  <PopoverTrigger render={<Button iconEnd={<CaretDown />}>Changed</Button>} />`,
          `  <PopoverPopup title="Changed">`,
          `    <Select aria-label="Changed within" items={ranges} defaultValue="30" />`,
          `    <Button size="sm" variant="ghost">Clear</Button>`,
          `    <Button size="sm" variant="cta">Apply</Button>`,
          `  </PopoverPopup>`,
          `</Popover>`,
        ].join("\n")}
      >
        <Playground.Item caption="title">
          <Popover>
            <PopoverTrigger render={<Button iconEnd={<CaretDown />}>Changed</Button>} />
            <PopoverPopup title="Changed">
              <div className="flex flex-col gap-3 px-2 pt-1 pb-2">
                <Select aria-label="Changed within" items={[{ value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }]} defaultValue="30" />
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost">
                    Clear
                  </Button>
                  <Button size="sm" variant="cta">
                    Apply
                  </Button>
                </div>
              </div>
            </PopoverPopup>
          </Popover>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sides"
        title="Sides"
        description="Below by default, and it flips when there's no room. Above, like from the account box at the bottom of the sidebar."
        code={POPOVER_SIDES.map((side) => `<PopoverPopup title="Links"${side === "bottom" ? "" : ` side="${side}"`}>…</PopoverPopup>`).join("\n")}
      >
        {POPOVER_SIDES.map((side) => (
          <Playground.Item key={side} caption={side}>
            <Popover>
              <PopoverTrigger render={<Button size="sm">{sideName(side)}</Button>} />
              <PopoverPopup title="Links" meta={LINKS.length} side={side}>
                <LinkRows />
              </PopoverPopup>
            </Popover>
          </Playground.Item>
        ))}
      </Playground>
    </div>
  );
}

// A dialog tray's own rows: a link at the end of a status, and step progress. Mock content only.
const TRAY_LINK = "shrink-0 text-label-13-medium text-primary underline decoration-(--border-color-primary) underline-offset-3";
const TRAY_STEP = "h-1 w-5 rounded-full";

function DialogSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-task"
        title="Task"
        description="A task that has to finish or be cancelled before going on, like connecting Claude. The header, body and actions sit on one card, and a status sits in the tray under it. Open it."
        code={[
          `<Dialog>`,
          `  <DialogTrigger render={<Button icon={<Sparkle />}>Connect Claude</Button>} />`,
          `  <DialogPopup icon={<Sparkle />} title="Connect Claude" description="…">`,
          `    <DialogBody>…</DialogBody>`,
          `    <DialogActions>`,
          `      <Button variant="cta" icon={<Copy />}>Copy prompt for chat</Button>`,
          `    </DialogActions>`,
          `    <DialogTray>`,
          `      <span className="size-1.5 rounded-full bg-success-solid" />`,
          `      <span className="flex-1">Connected as Maya Chen · Builder · 2 sessions</span>`,
          `      <a href="…">Manage sessions</a>`,
          `    </DialogTray>`,
          `  </DialogPopup>`,
          `</Dialog>`,
        ].join("\n")}
      >
        <Playground.Item caption="icon · actions · status tray">
          <Dialog>
            <DialogTrigger render={<Button icon={<Sparkle />}>Connect Claude</Button>} />
            <DialogPopup
              icon={<Sparkle />}
              title="Connect Claude"
              description="Claude builds canvases right here, with the Slash app system and a mock API. People review."
            >
              <DialogBody>
                <Field label="Claude Code">
                  <CodeBlock language="shell" code="claude mcp add slash-universe https://universe.example.com/mcp" />
                </Field>
                <Field label="MCP server">
                  <Input readOnly defaultValue="https://universe.example.com/mcp" />
                </Field>
              </DialogBody>
              <DialogActions>
                <Button variant="cta" icon={<Copy />}>
                  Copy prompt for chat
                </Button>
              </DialogActions>
              <DialogTray>
                <span className="size-1.5 shrink-0 rounded-full bg-success-solid" />
                <span className="min-w-0 flex-1">Connected as Maya Chen · Builder · 2 sessions</span>
                <button type="button" className={TRAY_LINK}>
                  Manage sessions
                </button>
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-form"
        title="A form"
        description="A short form, titled with what it does. Cancel, then the main action last. With nothing to say there's no tray, and the dialog is just the card."
        code={[
          `<DialogPopup title="Rename canvas">`,
          `  <DialogBody>`,
          `    <Field label="Name"><Input defaultValue="Submission policy" /></Field>`,
          `  </DialogBody>`,
          `  <DialogActions>`,
          `    <DialogClose render={<Button variant="ghost">Cancel</Button>} />`,
          `    <Button variant="cta">Rename</Button>`,
          `  </DialogActions>`,
          `</DialogPopup>`,
        ].join("\n")}
      >
        <Playground.Item caption="body · actions · no tray">
          <Dialog>
            <DialogTrigger render={<Button icon={<PencilSimple />}>Rename canvas</Button>} />
            <DialogPopup title="Rename canvas">
              <DialogBody>
                <Field label="Name" description="People see this in the canvases table.">
                  <Input defaultValue="Submission policy" />
                </Field>
              </DialogBody>
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose render={<Button variant="cta">Rename</Button>} />
              </DialogActions>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-confirm"
        title="Confirm a delete"
        description="An alert dialog: no close button, and a click outside doesn't close it, so only Cancel, Delete or Escape answers. A danger button opens it; the title asks, the description says what goes with it. With no body the actions follow the header, and a danger tray says what can't be undone."
        code={[
          `<Dialog alert>`,
          `  <DialogTrigger render={<Button variant="danger">Delete canvas</Button>} />`,
          `  <DialogPopup title="Delete Submission policy?" description="Its versions, comments and links go too.">`,
          `    <DialogActions>`,
          `      <DialogClose render={<Button variant="ghost">Cancel</Button>} />`,
          `      <Button variant="danger-bold" icon={<Trash />}>Delete canvas</Button>`,
          `    </DialogActions>`,
          `    <DialogTray tone="danger" icon={<WarningCircle />}>This can't be undone.</DialogTray>`,
          `  </DialogPopup>`,
          `</Dialog>`,
        ].join("\n")}
      >
        <Playground.Item caption="alert · no body · danger tray">
          <Dialog alert>
            <DialogTrigger render={<Button variant="danger">Delete canvas</Button>} />
            <DialogPopup title="Delete Submission policy?" description="Its versions, comments and links go too.">
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose
                  render={
                    <Button variant="danger-bold" icon={<Trash />}>
                      Delete canvas
                    </Button>
                  }
                />
              </DialogActions>
              <DialogTray tone="danger" icon={<WarningCircle />}>
                This can&apos;t be undone.
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tray-tones"
        title="Tray tones"
        description="A message in a tone when it's a state: info for news, success for checks that passed, warning for something to know before going on. Neutral for anything else. Its icon says the same as its tone."
        code={[
          `<DialogTray icon={<Info />} title="Links keep working">`,
          `  Old links to this canvas point to the new name.`,
          `</DialogTray>`,
          `<DialogTray tone="info" icon={<Info />} title="Joins as a guest">…</DialogTray>`,
          `<DialogTray tone="success" icon={<CheckCircle />} title="All checks passed">…</DialogTray>`,
          `<DialogTray tone="warning" icon={<Warning />} title="Claude is still building a draft">…</DialogTray>`,
        ].join("\n")}
      >
        <Playground.Item caption="neutral">
          <Dialog>
            <DialogTrigger render={<Button icon={<PencilSimple />}>Rename canvas</Button>} />
            <DialogPopup title="Rename canvas">
              <DialogBody>
                <Field label="Name">
                  <Input defaultValue="Submission policy" />
                </Field>
              </DialogBody>
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose render={<Button variant="cta">Rename</Button>} />
              </DialogActions>
              <DialogTray icon={<Info />} title="Links keep working">
                Old links to this canvas point to the new name.
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
        <Playground.Item caption='tone="info"'>
          <Dialog>
            <DialogTrigger render={<Button icon={<Plus />}>Invite people</Button>} />
            <DialogPopup title="Invite people" description="They get an email and sign in with Google.">
              <DialogBody>
                <Field label="Email">
                  <Input defaultValue="ines@studionorth.co" />
                </Field>
                <Field label="Role" description="Can comment, approve and request changes. Building needs Builder.">
                  <Select items={ROLES} defaultValue="reviewer" />
                </Field>
              </DialogBody>
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose render={<Button variant="cta">Send invite</Button>} />
              </DialogActions>
              <DialogTray tone="info" icon={<Info />} title="Joins as a guest">
                studionorth.co is outside slash.com. Guests keep access until Dec 31, and you can change that later.
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
        <Playground.Item caption='tone="success"'>
          <Dialog>
            <DialogTrigger render={<Button>Publish Expenses</Button>} />
            <DialogPopup title="Publish Expenses v4?" description="Everyone in Expenses sees it next time they open it.">
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose render={<Button variant="cta">Publish</Button>} />
              </DialogActions>
              <DialogTray tone="success" icon={<CheckCircle />} title="All checks passed">
                18 canvases, no off-system colors.
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
        <Playground.Item caption='tone="warning"'>
          <Dialog>
            <DialogTrigger render={<Button icon={<Check />}>Approve v4</Button>} />
            <DialogPopup title="Approve v4?" description="Submission policy moves to approved, and Maya gets a note.">
              <DialogBody>
                <Field label="Note for Maya">
                  <Input placeholder="Optional" />
                </Field>
              </DialogBody>
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose render={<Button variant="cta" icon={<Check />}>Approve v4</Button>} />
              </DialogActions>
              <DialogTray tone="warning" icon={<Warning />} title="Claude is still building a draft">
                The draft isn&apos;t part of v4. It stays open for Maya after you approve.
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tray-rows"
        title="Rows of your own"
        description="Without a title, the tray is one row for anything short: key hints, so the actions stay clean, or where you are in steps, with Back on the left."
        code={[
          `<DialogTray>`,
          `  <Kbd meta>Enter</Kbd> to send  <Kbd>Esc</Kbd> to close`,
          `</DialogTray>`,
          ``,
          `<DialogActions>`,
          `  <Button variant="ghost" className="mr-auto">Back</Button>`,
          `  <Button variant="cta">Continue</Button>`,
          `</DialogActions>`,
          `<DialogTray>`,
          `  <span className="flex gap-1">…</span>`,
          `  Step 2 of 3 · Who can see it`,
          `</DialogTray>`,
        ].join("\n")}
      >
        <Playground.Item caption="key hints">
          <Dialog>
            <DialogTrigger render={<Button icon={<ChatCircle />}>Request changes</Button>} />
            <DialogPopup title="Request changes" description="Maya gets your note and the canvas goes back to her.">
              <DialogBody>
                <Field label="What to change">
                  <Input defaultValue="Use the policy name from the card, not the code." />
                </Field>
              </DialogBody>
              <DialogActions>
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <DialogClose render={<Button variant="cta">Send</Button>} />
              </DialogActions>
              <DialogTray className="gap-4">
                <span className="flex items-center gap-1.5">
                  <Kbd meta>Enter</Kbd>
                  to send
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd>Esc</Kbd>
                  to close
                </span>
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
        <Playground.Item caption="steps">
          <Dialog>
            <DialogTrigger render={<Button icon={<Plus />}>New space</Button>} />
            <DialogPopup title="Who can see it" description="Pick the areas whose people can open this space.">
              <DialogBody>
                <Field label="Areas">
                  <Input defaultValue="Expenses, Cards" />
                </Field>
              </DialogBody>
              <DialogActions>
                <Button variant="ghost" className="mr-auto">
                  Back
                </Button>
                <Button variant="cta">Continue</Button>
              </DialogActions>
              <DialogTray className="gap-3">
                <span aria-hidden className="flex shrink-0 gap-1">
                  <span className={`${TRAY_STEP} bg-inverse-primary`} />
                  <span className={`${TRAY_STEP} bg-inverse-primary`} />
                  <span className={`${TRAY_STEP} bg-(--border-color-secondary)`} />
                </span>
                Step 2 of 3 · Who can see it
              </DialogTray>
            </DialogPopup>
          </Dialog>
        </Playground.Item>
      </Playground>
    </div>
  );
}

function TooltipSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-sides"
        title="Sides"
        description="Above by default, and it flips when there's no room. To the right, like beside a collapsed sidebar. Hover or focus each."
        code={TOOLTIP_SIDES.map((side) => `<Tooltip content="Copy link"${side === "top" ? "" : ` side="${side}"`}>…</Tooltip>`).join("\n")}
      >
        {TOOLTIP_SIDES.map((side) => (
          <Playground.Item key={side} caption={side}>
            <Tooltip content="Copy link" side={side}>
              <Button size="sm" icon={<LinkSimple />}>
                {sideName(side)}
              </Button>
            </Tooltip>
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-shortcuts"
        title="Shortcuts"
        description="A shortcut for a control that already shows its name. Move from one to the next: the next opens at once, without the delay or the fade."
        code={[
          `<Tooltip content="/">`,
          `  <Button size="sm" variant="ghost" icon={<MagnifyingGlass />}>Search</Button>`,
          `</Tooltip>`,
          `<Tooltip content="⌘L">`,
          `  <Button size="sm" variant="ghost" icon={<LinkSimple />}>Copy link</Button>`,
          `</Tooltip>`,
          `<Tooltip content="C">`,
          `  <Button size="sm" variant="ghost" icon={<Plus />}>New canvas</Button>`,
          `</Tooltip>`,
        ].join("\n")}
      >
        <Playground.Item caption="instant">
          <span className="flex items-center gap-1">
            <Tooltip content="/">
              <Button size="sm" variant="ghost" icon={<MagnifyingGlass />}>
                Search
              </Button>
            </Tooltip>
            <Tooltip content="⌘L">
              <Button size="sm" variant="ghost" icon={<LinkSimple />}>
                Copy link
              </Button>
            </Tooltip>
            <Tooltip content="C">
              <Button size="sm" variant="ghost" icon={<Plus />}>
                New canvas
              </Button>
            </Tooltip>
          </span>
        </Playground.Item>
      </Playground>
    </div>
  );
}

// A canvas's views, for the Tabs examples and playground.
const CANVAS_TABS = [
  { value: "overview", label: "Overview", panel: "What the canvas is for, who's on it, and where it stands." },
  { value: "versions", label: "Versions", count: 5, panel: "Five published versions, newest first." },
  { value: "comments", label: "Comments", count: 7, panel: "Seven comments, two open." },
  { value: "checks", label: "Checks", count: 3, panel: "Three off-system checks to look at." },
];

/** Tabs that fill their width, each with a panel. On a surface, as on a page, so they read off the dot grid. */
function CanvasTabs({ counts = false, disabled = false }: { counts?: boolean; disabled?: boolean }) {
  return (
    <Tabs defaultValue="overview" className="flex w-full flex-col gap-4 rounded-md bg-primary px-4 pt-1 pb-4 material-flat">
      <TabList>
        {CANVAS_TABS.map((t) => (
          <Tab key={t.value} value={t.value} count={counts ? t.count : undefined} disabled={disabled && t.value === "checks"}>
            {t.label}
          </Tab>
        ))}
      </TabList>
      {CANVAS_TABS.map((t) => (
        <TabPanel key={t.value} value={t.value} className="text-body-14 text-secondary">
          {t.panel}
        </TabPanel>
      ))}
    </Tabs>
  );
}

function TabsSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-views"
        resizable
        title="Views"
        description="Views of the same thing, each with its own panel, like a canvas's overview and versions. One or two words each, five tabs at most. The underline slides to the active one."
        code={[
          `<Tabs defaultValue="overview">`,
          `  <TabList>`,
          `    <Tab value="overview">Overview</Tab>`,
          `    <Tab value="versions">Versions</Tab>`,
          `    …`,
          `  </TabList>`,
          `  <TabPanel value="overview">…</TabPanel>`,
          `  <TabPanel value="versions">…</TabPanel>`,
          `</Tabs>`,
        ].join("\n")}
      >
        <CanvasTabs />
      </Playground>
      <Playground
        id="example-counts"
        resizable
        title="Counts"
        description="A count after a label, when how many is worth knowing before opening it."
        code={[`<Tab value="versions" count={5}>Versions</Tab>`, `<Tab value="comments" count={7}>Comments</Tab>`].join("\n")}
      >
        <CanvasTabs counts />
      </Playground>
      <Playground
        id="example-disabled"
        resizable
        title="Disabled"
        description="A view that isn't there yet, like checks before the first run: gray, and the arrow keys reach it but can't select it."
        code={`<Tab value="checks" disabled>Checks</Tab>`}
      >
        <CanvasTabs disabled />
      </Playground>
    </div>
  );
}

const SETTINGS = [
  { label: "Email me when a canvas needs my review", on: true },
  { label: "Let Claude publish versions", on: false },
  { label: "Show off-system checks", on: false, disabled: true },
];

function SwitchSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-states"
        title="States"
        description="On or off, and it takes effect at once. Disabled mutes the track. Without a label beside it, pass aria-label."
        code={[
          `<Switch aria-label="Email me" />`,
          `<Switch aria-label="Email me" defaultChecked />`,
          `<Switch aria-label="Email me" disabled />`,
          `<Switch aria-label="Email me" defaultChecked disabled />`,
        ].join("\n")}
      >
        <Playground.Item caption="off">
          <Switch aria-label="Email me" />
        </Playground.Item>
        <Playground.Item caption="on">
          <Switch aria-label="Email me" defaultChecked />
        </Playground.Item>
        <Playground.Item caption="disabled">
          <Switch aria-label="Email me" disabled />
        </Playground.Item>
        <Playground.Item caption="on · disabled">
          <Switch aria-label="Email me" defaultChecked disabled />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-label"
        resizable
        title="With a label"
        description="The label at the start, the switch at the end, and the whole row toggles it. Say what it turns on, not “Enabled”."
        code={[
          `<Switch label="Email me when a canvas needs my review" defaultChecked />`,
          `<Switch label="Let Claude publish versions" />`,
          `<Switch label="Show off-system checks" disabled />`,
        ].join("\n")}
      >
        <div className="flex w-80 max-w-full flex-col gap-3">
          {SETTINGS.map((s) => (
            <Switch key={s.label} label={s.label} defaultChecked={s.on} disabled={s.disabled} />
          ))}
        </div>
      </Playground>
    </div>
  );
}

const SHOW = [
  { value: "members", label: "Members", count: 21 },
  { value: "guests", label: "Guests", count: 3 },
];

const LAYOUTS = [
  { value: "list", label: "List", icon: <Rows /> },
  { value: "grid", label: "Grid", icon: <SquaresFour /> },
];

const SHOW_LABELS = SHOW.map(({ value, label }) => ({ value, label }));

// ---- Drawer, Context menu, Hover card -------------------------------------------------

/** A canvas's facts, a label and a value on each row. Mock content only. */
function Facts({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="flex flex-col">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-4 border-b border-divider-secondary py-2 last:border-b-0">
          <dt className="text-label-14 text-secondary">{r.label}</dt>
          <dd className="flex min-w-0 items-center gap-2 text-label-14 text-primary">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const CANVAS_FACTS = [
  { label: "Area", value: "Expenses" },
  {
    label: "Owner",
    value: (
      <>
        <Avatar name="Maya Chen" size="sm" />
        Maya Chen
      </>
    ),
  },
  { label: "Status", value: <Badge tone="info">In review</Badge> },
  { label: "Versions", value: "4" },
  { label: "Changed", value: "Now" },
];

function CanvasDetails() {
  return (
    <>
      <Facts rows={CANVAS_FACTS} />
      <div className="flex flex-col gap-1">
        <p className="text-label-12-medium text-tertiary">Links</p>
        <div className="-mx-2 flex flex-col">
          <LinkRows />
        </div>
      </div>
    </>
  );
}

const AREA_ITEMS = ["Expenses", "Cards", "Onboarding", "Accounting"].map((a) => ({ value: a.toLowerCase(), label: a }));
const FILTER_AREAS = ["Expenses", "Cards", "Onboarding", "Accounting", "Payments", "Treasury", "Rewards", "Settings"];
const CANVAS_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "review", label: "In review" },
  { value: "changes", label: "Changes requested" },
  { value: "approved", label: "Approved" },
];

/** Its own state: Save submits the form from the actions, and closes the drawer when it's valid. */
function CanvasSettingsDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<Button icon={<GearSix />}>Settings</Button>} />
      <DrawerPopup title="Canvas settings" description="Submission policy" size="lg">
        <DrawerBody>
          <Form id="canvas-settings" onFormSubmit={() => setOpen(false)}>
            <Field label="Name" name="name" error="Enter a name.">
              <Input required defaultValue="Submission policy" />
            </Field>
            <Field label="Area" name="area">
              <Select items={AREA_ITEMS} defaultValue="expenses" />
            </Field>
            <Field label="Description" name="description" description="People see it under the name in the canvases table.">
              <Textarea rows={3} defaultValue="Which receipts a card spend needs, and when finance asks for them." />
            </Field>
            <RadioGroup label="Who can see it" name="access" defaultValue="area">
              <Radio value="area" label="People in Expenses" />
              <Radio value="everyone" label="Everyone at Slash" />
            </RadioGroup>
          </Form>
        </DrawerBody>
        <DrawerActions>
          <DrawerClose render={<Button variant="ghost">Cancel</Button>} />
          <Button type="submit" form="canvas-settings" variant="cta">
            Save
          </Button>
        </DrawerActions>
      </DrawerPopup>
    </Drawer>
  );
}

function DrawerSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-details"
        title="Details"
        description="A closer look at one thing while the page stays behind it, like a canvas's facts and links. md, a detail panel's width. It only shows things, so it has no actions; the close button is enough. Open it."
        code={[
          `<Drawer>`,
          `  <DrawerTrigger render={<Button icon={<Info />}>Details</Button>} />`,
          `  <DrawerPopup title="Submission policy" description="Canvas in Expenses · v4">`,
          `    <DrawerBody>…</DrawerBody>`,
          `  </DrawerPopup>`,
          `</Drawer>`,
        ].join("\n")}
      >
        <Playground.Item caption="md · description · no actions">
          <Drawer>
            <DrawerTrigger render={<Button icon={<Info />}>Details</Button>} />
            <DrawerPopup title="Submission policy" description="Canvas in Expenses · v4">
              <DrawerBody>
                <CanvasDetails />
              </DrawerBody>
            </DrawerPopup>
          </Drawer>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-form"
        title="A form"
        description="A longer form than a dialog holds, like a canvas's settings. lg, a dialog's width. Cancel, then Save last along the bottom; Save submits the form in the body, so its errors show under its fields. Empty the name and save."
        code={[
          `<Drawer open={open} onOpenChange={setOpen}>`,
          `  <DrawerTrigger render={<Button icon={<GearSix />}>Settings</Button>} />`,
          `  <DrawerPopup title="Canvas settings" description="Submission policy" size="lg">`,
          `    <DrawerBody>`,
          `      <Form id="canvas-settings" onFormSubmit={save}>`,
          `        <Field label="Name" name="name" error="Enter a name."><Input required … /></Field>`,
          `        …`,
          `      </Form>`,
          `    </DrawerBody>`,
          `    <DrawerActions>`,
          `      <DrawerClose render={<Button variant="ghost">Cancel</Button>} />`,
          `      <Button type="submit" form="canvas-settings" variant="cta">Save</Button>`,
          `    </DrawerActions>`,
          `  </DrawerPopup>`,
          `</Drawer>`,
        ].join("\n")}
      >
        <Playground.Item caption='size="lg" · actions'>
          <CanvasSettingsDrawer />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-filters"
        title="Long content"
        description="More than fits, like a table's filters. The body scrolls; the header and the actions stay in view. Clear goes first, on the left, and the main action says what it does."
        code={[
          `<DrawerPopup title="Filters" description="18 canvases in App design">`,
          `  <DrawerBody>`,
          `    <CheckboxGroup label="Area" defaultValue={["Expenses"]}>…</CheckboxGroup>`,
          `    <CheckboxGroup label="Status">…</CheckboxGroup>`,
          `    <RadioGroup label="Changed" defaultValue="30">…</RadioGroup>`,
          `    <CheckboxGroup label="Owner">…</CheckboxGroup>`,
          `  </DrawerBody>`,
          `  <DrawerActions>`,
          `    <Button variant="ghost" className="mr-auto">Clear</Button>`,
          `    <DrawerClose render={<Button variant="cta">Show 12 canvases</Button>} />`,
          `  </DrawerActions>`,
          `</DrawerPopup>`,
        ].join("\n")}
      >
        <Playground.Item caption="the body scrolls">
          <Drawer>
            <DrawerTrigger render={<Button icon={<Funnel />}>Filters</Button>} />
            <DrawerPopup title="Filters" description="18 canvases in App design">
              <DrawerBody>
                <CheckboxGroup label="Area" defaultValue={["Expenses", "Cards"]}>
                  {FILTER_AREAS.map((a) => (
                    <Checkbox key={a} value={a} label={a} />
                  ))}
                </CheckboxGroup>
                <CheckboxGroup label="Status" defaultValue={["review"]}>
                  {CANVAS_STATUSES.map((s) => (
                    <Checkbox key={s.value} value={s.value} label={s.label} />
                  ))}
                </CheckboxGroup>
                <RadioGroup label="Changed" defaultValue="30">
                  <Radio value="7" label="In the last 7 days" />
                  <Radio value="30" label="In the last 30 days" />
                  <Radio value="any" label="Any time" />
                </RadioGroup>
                <CheckboxGroup label="Owner">
                  {MEMBERS.map((m) => (
                    <Checkbox key={m.id} value={m.id} label={m.name} />
                  ))}
                </CheckboxGroup>
              </DrawerBody>
              <DrawerActions>
                <Button variant="ghost" className="mr-auto">
                  Clear
                </Button>
                <DrawerClose render={<Button variant="cta">Show 12 canvases</Button>} />
              </DrawerActions>
            </DrawerPopup>
          </Drawer>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** A canvas's actions, written once for its context menu and its More button. */
function CanvasActions() {
  return (
    <>
      <MenuItem icon={<ArrowUpRight />}>Open</MenuItem>
      <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
      <MenuItem icon={<LinkSimple />} meta="⌘L">
        Copy link
      </MenuItem>
      <MenuItem icon={<Copy />} disabled>
        Duplicate
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Trash />} destructive>
        Delete canvas
      </MenuItem>
    </>
  );
}

/** A row's status and where it lives, the same in its context menu and its More button. */
function RowActions({ status, onStatusChange }: { status: string; onStatusChange: (value: string) => void }) {
  return (
    <>
      <MenuGroup>
        <MenuGroupLabel>Status</MenuGroupLabel>
        <MenuRadioGroup value={status} onValueChange={(v: string) => onStatusChange(v)}>
          {CANVAS_STATUSES.map((s) => (
            <MenuRadioItem key={s.value} value={s.value}>
              {s.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuGroup>
      <MenuSeparator />
      <MenuGroup>
        <MenuGroupLabel>Move to</MenuGroupLabel>
        {SPACES.map((s) => (
          <MenuItem key={s.value} icon={<Avatar icon={s.icon} shape="square" size="sm" />}>
            {s.name}
          </MenuItem>
        ))}
      </MenuGroup>
    </>
  );
}

function CanvasRows() {
  const [status, setStatus] = useState<Record<string, string>>({ "865": "review", "879": "draft", "871": "approved" });
  return (
    <div className="flex w-96 max-w-full flex-col divide-y divide-divider-secondary rounded-md bg-primary material-flat">
      {CANVASES.map((c) => {
        const set = (v: string) => setStatus((s) => ({ ...s, [c.id]: v }));
        return (
          <ContextMenu key={c.id}>
            <ContextMenuTrigger className="flex items-center gap-3 py-1.5 pr-1.5 pl-3 transition select-none first:rounded-t-md last:rounded-b-md data-popup-open:bg-muted">
              <span className="min-w-0 flex-1 truncate text-label-14-medium">{c.name}</span>
              <span className="shrink-0 text-label-12 text-tertiary">{CANVAS_STATUSES.find((s) => s.value === status[c.id])?.label}</span>
              <Menu>
                <MenuTrigger render={<IconButton icon={<DotsThree />} label={`More for ${c.name}`} size="sm" />} />
                <MenuPopup align="end" className="w-56">
                  <RowActions status={status[c.id]} onStatusChange={set} />
                </MenuPopup>
              </Menu>
            </ContextMenuTrigger>
            <ContextMenuPopup className="w-56">
              <RowActions status={status[c.id]} onStatusChange={set} />
            </ContextMenuPopup>
          </ContextMenu>
        );
      })}
    </div>
  );
}

function ContextMenuSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-actions"
        title="Actions"
        description="Right click the card, or long press it on a touch screen: the menu opens at the pointer. Its More button opens the same items, for anyone who doesn't right click. Icons, a shortcut as meta, a disabled item, and the destructive one last."
        code={[
          `function CanvasActions() {`,
          `  return (`,
          `    <>`,
          `      <MenuItem icon={<ArrowUpRight />}>Open</MenuItem>`,
          `      <MenuItem icon={<LinkSimple />} meta="⌘L">Copy link</MenuItem>`,
          `      …`,
          `      <MenuSeparator />`,
          `      <MenuItem icon={<Trash />} destructive>Delete canvas</MenuItem>`,
          `    </>`,
          `  );`,
          `}`,
          ``,
          `<ContextMenu>`,
          `  <ContextMenuTrigger className="flex w-60 flex-col gap-3 rounded-md bg-primary p-3 material-flat">`,
          `    …`,
          `    <Menu>`,
          `      <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" size="sm" />} />`,
          `      <MenuPopup align="end"><CanvasActions /></MenuPopup>`,
          `    </Menu>`,
          `  </ContextMenuTrigger>`,
          `  <ContextMenuPopup><CanvasActions /></ContextMenuPopup>`,
          `</ContextMenu>`,
        ].join("\n")}
      >
        <Playground.Item caption="right click the card">
          <ContextMenu>
            <ContextMenuTrigger className="flex w-60 flex-col gap-3 rounded-md bg-primary p-3 material-flat select-none">
              <div className="flex h-28 items-center justify-center rounded-sm bg-secondary text-tertiary">
                <Browser className="size-icon-md" />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-14-medium">Submission policy</span>
                  <span className="truncate text-label-12 text-tertiary">Expenses · v4 · Now</span>
                </div>
                <Menu>
                  <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" size="sm" />} />
                  <MenuPopup align="end" className="w-56">
                    <CanvasActions />
                  </MenuPopup>
                </Menu>
              </div>
            </ContextMenuTrigger>
            <ContextMenuPopup className="w-56">
              <CanvasActions />
            </ContextMenuPopup>
          </ContextMenu>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-rows"
        title="Rows"
        description="One menu per row, like in a table of canvases. The row takes a fill while its menu is open. Choices under a label, with a check on the current one, and a group of places to move it to."
        code={[
          `<ContextMenu>`,
          `  <ContextMenuTrigger className="flex items-center gap-3 … data-popup-open:bg-muted">…</ContextMenuTrigger>`,
          `  <ContextMenuPopup>`,
          `    <MenuGroup>`,
          `      <MenuGroupLabel>Status</MenuGroupLabel>`,
          `      <MenuRadioGroup value={status} onValueChange={setStatus}>`,
          `        <MenuRadioItem value="draft">Draft</MenuRadioItem>`,
          `        …`,
          `      </MenuRadioGroup>`,
          `    </MenuGroup>`,
          `    <MenuSeparator />`,
          `    <MenuGroup>`,
          `      <MenuGroupLabel>Move to</MenuGroupLabel>`,
          `      …`,
          `    </MenuGroup>`,
          `  </ContextMenuPopup>`,
          `</ContextMenu>`,
        ].join("\n")}
      >
        <Playground.Item caption="choices · groups">
          <CanvasRows />
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** Who someone is, for a hover card on their name. Mock content only. */
function PersonCard({ member }: { member: Member }) {
  const where = member.areas.length ? ` in ${member.areas.join(" and ")}` : "";
  return (
    <>
      <div className="flex items-center gap-2.5">
        <Avatar name={member.name} size="md" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-label-14-medium text-primary">{member.name}</span>
          <span className="truncate text-label-12 text-tertiary">{member.email}</span>
        </div>
      </div>
      <p className="text-body-13 text-secondary">
        {member.role}
        {where}. Active {member.active === "Now" ? "now" : member.active}.
      </p>
    </>
  );
}

/** A canvas's thumbnail, name and status, for a hover card on a link to it. Mock content only. */
function CanvasPreview() {
  return (
    <>
      <div className="flex h-28 items-center justify-center rounded-sm bg-secondary text-tertiary">
        <Browser className="size-icon-md" />
      </div>
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label-14-medium text-primary">Submission policy</span>
          <span className="truncate text-label-12 text-tertiary">Expenses · v4 · Maya Chen</span>
        </div>
        <Badge tone="info" size="sm">
          In review
        </Badge>
      </div>
    </>
  );
}

function HoverCardSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-person"
        title="A person"
        description="A name in a sentence, like in a comment. Rest the pointer on it, or tab to it: the card shows their role and when they were last here. Their profile has the same."
        code={[
          `<p>`,
          `  <HoverCard>`,
          `    <HoverCardTrigger href="/people/maya">Maya Chen</HoverCardTrigger>`,
          `    <HoverCardPopup>`,
          `      <div className="flex items-center gap-2.5"><Avatar name="Maya Chen" size="md" />…</div>`,
          `      <p className="text-body-13 text-secondary">Builder in Expenses and Cards. Active now.</p>`,
          `    </HoverCardPopup>`,
          `  </HoverCard>{" "}`,
          `  asked for changes on v4.`,
          `</p>`,
        ].join("\n")}
      >
        <Playground.Item caption="inline · avatar · facts">
          <p className="w-72 max-w-full text-body-14 text-secondary">
            <HoverCard>
              <HoverCardTrigger href="#example-person">Maya Chen</HoverCardTrigger>
              <HoverCardPopup>
                <PersonCard member={MEMBERS[0]} />
              </HoverCardPopup>
            </HoverCard>{" "}
            asked for changes on v4. The card needs the policy&apos;s name, not its code.
          </p>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-canvas"
        title="A canvas"
        description="A link to another canvas: its thumbnail, name and status, before anyone follows it. Move the pointer onto the card and it stays open."
        code={[
          `<HoverCard>`,
          `  <HoverCardTrigger href="/app-design/865">Submission policy</HoverCardTrigger>`,
          `  <HoverCardPopup>`,
          `    <div className="h-28 rounded-sm bg-secondary">…</div>`,
          `    <div className="flex items-start gap-2">…<Badge tone="info" size="sm">In review</Badge></div>`,
          `  </HoverCardPopup>`,
          `</HoverCard>`,
        ].join("\n")}
      >
        <Playground.Item caption="thumbnail · status">
          <p className="w-72 max-w-full text-body-14 text-secondary">
            Builds on{" "}
            <HoverCard>
              <HoverCardTrigger href="#example-canvas">Submission policy</HoverCardTrigger>
              <HoverCardPopup>
                <CanvasPreview />
              </HoverCardPopup>
            </HoverCard>
            , with the card rules from finance.
          </p>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sides"
        title="Sides"
        description="Below by default, lined up with the link's start, and it flips when there's no room. Above for a link low in a panel, to the right for one in a sidebar."
        code={POPOVER_SIDES.map((side) => `<HoverCardPopup${side === "bottom" ? "" : ` side="${side}"`}>…</HoverCardPopup>`).join("\n")}
      >
        {POPOVER_SIDES.map((side, i) => (
          <Playground.Item key={side} caption={side}>
            <p className="text-body-14 text-secondary">
              <HoverCard>
                <HoverCardTrigger href={`#example-sides`}>{MEMBERS[i].name}</HoverCardTrigger>
                <HoverCardPopup side={side}>
                  <PersonCard member={MEMBERS[i]} />
                </HoverCardPopup>
              </HoverCard>
            </p>
          </Playground.Item>
        ))}
      </Playground>
    </div>
  );
}

// ---- Accordion, Collapsible, Separator, Scroll area, Kbd -----------------------------

/** A canvas's checks, for an accordion. Mock content only. */
const CANVAS_CHECKS = [
  {
    value: "contrast",
    icon: <WarningCircle />,
    iconName: "WarningCircle",
    title: "Contrast",
    meta: "2 issues",
    body: (
      <>
        <p>The receipt total is tertiary text on a secondary background. The empty state&apos;s link is under 4.5:1 in dark.</p>
        <Button size="sm" iconEnd={<ArrowUpRight />} className="self-start">
          Show on canvas
        </Button>
      </>
    ),
  },
  {
    value: "tokens",
    icon: <CheckCircle />,
    iconName: "CheckCircle",
    title: "Tokens",
    meta: "Passed",
    body: <p>Every color, radius and text style comes from Internal app.</p>,
  },
  {
    value: "components",
    icon: <Warning />,
    iconName: "Warning",
    title: "Components",
    meta: "1 off-system",
    body: <p>The receipt preview is drawn by hand. Use Skeleton while it loads.</p>,
  },
];

/** Questions from a guide, for an accordion. Mock content only. */
const GUIDE_QUESTIONS = [
  { value: "access", title: "Who can see a canvas?", body: "People in its area, and admins. Change it in the canvas's settings." },
  {
    value: "publish",
    title: "What happens when I publish a version?",
    body: "The draft freezes as the next version and reviewers get a link. What you change after that goes to a new draft.",
  },
  {
    value: "reopen",
    title: "Can I reopen a resolved comment, or should I start a new thread on the same frame?",
    body: "Reopen it from resolved comments, so the history stays in one thread.",
  },
];

function AccordionSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-checks"
        resizable
        title="Checks"
        description="A canvas's checks: an icon for how each went and the count in the meta, so people open only the one that failed. It starts with that one open, and opening another closes it."
        code={[
          `<Accordion defaultValue={["contrast"]}>`,
          `  <AccordionItem value="contrast" icon={<WarningCircle />} title="Contrast" meta="2 issues">`,
          `    <p>The receipt total is tertiary text on a secondary background. …</p>`,
          `    <Button size="sm" iconEnd={<ArrowUpRight />} className="self-start">Show on canvas</Button>`,
          `  </AccordionItem>`,
          `  <AccordionItem value="tokens" icon={<CheckCircle />} title="Tokens" meta="Passed">…</AccordionItem>`,
          `  <AccordionItem value="components" icon={<Warning />} title="Components" meta="1 off-system">…</AccordionItem>`,
          `</Accordion>`,
        ].join("\n")}
      >
        <Playground.Item caption="icon · meta · one open" className="w-96 max-w-full">
          <Accordion defaultValue={["contrast"]} className="w-full">
            {CANVAS_CHECKS.map((c) => (
              <AccordionItem key={c.value} value={c.value} icon={c.icon} title={c.title} meta={c.meta}>
                {c.body}
              </AccordionItem>
            ))}
          </Accordion>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-questions"
        resizable
        title="Questions"
        description="A guide's questions, text only. Multiple, so people can keep two answers open and compare them. A long question wraps."
        code={[
          `<Accordion multiple>`,
          `  <AccordionItem value="access" title="Who can see a canvas?">`,
          `    People in its area, and admins. …`,
          `  </AccordionItem>`,
          `  …`,
          `</Accordion>`,
        ].join("\n")}
      >
        <Playground.Item caption="multiple" className="w-96 max-w-full">
          <Accordion multiple className="w-full">
            {GUIDE_QUESTIONS.map((q) => (
              <AccordionItem key={q.value} value={q.value} title={q.title}>
                {q.body}
              </AccordionItem>
            ))}
          </Accordion>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        title="States"
        description="A disabled section is gray and doesn't open, like approvals before anyone can review. Hover darkens the caret; focus is live."
        code={[
          `<Accordion>`,
          `  <AccordionItem value="versions" title="Versions" meta="4">…</AccordionItem>`,
          `  <AccordionItem value="approvals" title="Approvals" meta="Needs a reviewer" disabled>…</AccordionItem>`,
          `</Accordion>`,
        ].join("\n")}
      >
        <Playground.Item caption="disabled" className="w-80 max-w-full">
          <Accordion className="w-full">
            <AccordionItem value="versions" title="Versions" meta="4">
              v4 is in review. v1 to v3 were approved by Priya.
            </AccordionItem>
            <AccordionItem value="approvals" title="Approvals" meta="Needs a reviewer" disabled>
              No one has approved this version yet.
            </AccordionItem>
          </Accordion>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** Threads on a canvas, for a collapsible of resolved ones. Mock content only. */
const OPEN_THREADS = [
  { name: "Priya Rao", time: "2h", body: "The card needs the policy's name, not its code.", meta: "Receipt · 1 reply" },
  { name: "Theo Walsh", time: "1d", body: "Can the limit show in the person's currency?", meta: "Limits" },
];

const RESOLVED_THREADS = [
  { name: "Maya Chen", time: "3d", body: "Moved the total under the line items.", meta: "Receipt · 2 replies" },
  { name: "Jonah Park", time: "4d", body: "Empty state copy is from the guide now.", meta: "Empty state" },
  { name: "Priya Rao", time: "Nov 8", body: "Dark theme looks right.", meta: "Overview" },
];

function CommentsWithResolved() {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-col">
        {OPEN_THREADS.map((t) => (
          <CommentRow key={t.body} {...t} />
        ))}
      </div>
      <Collapsible>
        {/* px-1.5 lines the caret up with the rows' avatars. */}
        <CollapsibleTrigger meta={RESOLVED_THREADS.length} className="px-1.5">
          Resolved comments
        </CollapsibleTrigger>
        <CollapsiblePanel className="gap-0">
          {RESOLVED_THREADS.map((t) => (
            <CommentRow key={t.body} {...t} />
          ))}
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}

function AdvancedSettingsForm() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <Form
      className="w-full"
      onFormSubmit={() => setSaved(true)}
      // Before Form checks the fields, open the section if one inside fails, so Form can focus it.
      onSubmitCapture={(event) => {
        if (event.currentTarget.querySelector("[data-advanced] :invalid")) flushSync(() => setOpen(true));
      }}
      onChange={() => setSaved(false)}
    >
      <Field label="Name" name="name" error="Enter a name.">
        <Input required defaultValue="Submission policy" />
      </Field>
      <Collapsible open={open} onOpenChange={setOpen} data-advanced>
        <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
        <CollapsiblePanel className="gap-4">
          <Field label="Link" name="slug" description="Lowercase letters, numbers and dashes." error="Use lowercase letters, numbers and dashes.">
            <Input required pattern="[a-z0-9\-]+" defaultValue="submission-policy" />
          </Field>
          <Field label="Version label" name="label">
            <Input placeholder="v5" />
          </Field>
        </CollapsiblePanel>
      </Collapsible>
      <Collapsible disabled>
        <CollapsibleTrigger meta="Admins only">Transfer ownership</CollapsibleTrigger>
        <CollapsiblePanel>Only admins can move a canvas to someone else.</CollapsiblePanel>
      </Collapsible>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="cta">
          Save
        </Button>
        {saved ? <span className="text-label-13 text-secondary">Saved</span> : null}
      </div>
    </Form>
  );
}

function CollapsibleSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-comments"
        resizable
        title="Out of the way"
        description="What people need now and then, under the rest. Resolved comments after the open ones, with a count, and a fact sheet's rarer rows, open from the start where people likely want them."
        code={[
          `<Collapsible>`,
          `  <CollapsibleTrigger meta={3} className="px-1.5">Resolved comments</CollapsibleTrigger>`,
          `  <CollapsiblePanel className="gap-0">`,
          `    <CommentRow name="Maya Chen" time="3d" body="Moved the total under the line items." />`,
          `    …`,
          `  </CollapsiblePanel>`,
          `</Collapsible>`,
          ``,
          `<Collapsible defaultOpen>`,
          `  <CollapsibleTrigger>More details</CollapsibleTrigger>`,
          `  <CollapsiblePanel>…</CollapsiblePanel>`,
          `</Collapsible>`,
        ].join("\n")}
      >
        <Playground.Item caption="meta" className="w-80 max-w-full">
          <CommentsWithResolved />
        </Playground.Item>
        <Playground.Item caption="defaultOpen" className="w-72 max-w-full">
          <div className="flex w-full flex-col gap-1">
            <Facts rows={CANVAS_FACTS.slice(0, 2)} />
            <Collapsible defaultOpen>
              <CollapsibleTrigger>More details</CollapsibleTrigger>
              <CollapsiblePanel className="pt-0">
                <Facts rows={CANVAS_FACTS.slice(2)} />
              </CollapsiblePanel>
            </Collapsible>
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-form"
        resizable
        title="In a form"
        description="Settings most people leave alone, closed. Clear the link and save: the section opens so its error shows. One that isn't yours to open is disabled, with the reason in its meta."
        code={[
          `const [open, setOpen] = useState(false);`,
          ``,
          `<Form`,
          `  onSubmitCapture={(event) => {`,
          `    if (event.currentTarget.querySelector("[data-advanced] :invalid")) flushSync(() => setOpen(true));`,
          `  }}`,
          `>`,
          `  <Field label="Name" name="name">…</Field>`,
          `  <Collapsible open={open} onOpenChange={setOpen} data-advanced>`,
          `    <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>`,
          `    <CollapsiblePanel className="gap-4">`,
          `      <Field label="Link" name="slug">…</Field>`,
          `    </CollapsiblePanel>`,
          `  </Collapsible>`,
          `  <Collapsible disabled>`,
          `    <CollapsibleTrigger meta="Admins only">Transfer ownership</CollapsibleTrigger>`,
          `    …`,
          `  </Collapsible>`,
          `</Form>`,
        ].join("\n")}
      >
        <Playground.Item caption="controlled · disabled" className="w-72 max-w-full">
          <AdvancedSettingsForm />
        </Playground.Item>
      </Playground>
    </div>
  );
}

function SeparatorSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-sections"
        title="Sections"
        description="Horizontal. Primary, the stronger line, between a panel's sections; secondary between groups in one. The column's gap spaces them."
        code={[
          `<div className="flex flex-col gap-3">`,
          `  <div>…title…</div>`,
          `  <Separator variant="primary" />`,
          `  <div>…owner…</div>`,
          `  <Separator />`,
          `  <div>…reviewers…</div>`,
          `</div>`,
        ].join("\n")}
      >
        <Playground.Item caption="primary · secondary" className="w-72 max-w-full">
          <div className="flex w-full flex-col gap-3 rounded-md bg-primary p-3 material-flat">
            <div className="flex flex-col">
              <span className="text-label-14-medium text-primary">Submission policy</span>
              <span className="text-label-12 text-tertiary">Expenses · v4</span>
            </div>
            <Separator variant="primary" />
            <div className="flex items-center justify-between gap-3 text-label-13">
              <span className="text-secondary">Owner</span>
              <span className="flex items-center gap-2 text-primary">
                <Avatar name="Maya Chen" size="sm" />
                Maya Chen
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-3 text-label-13">
              <span className="text-secondary">Reviewers</span>
              <span className="flex -space-x-1">
                {MEMBERS.slice(1, 3).map((m) => (
                  <Avatar key={m.id} name={m.name} size="sm" />
                ))}
              </span>
            </div>
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-row"
        title="In a row"
        description="Vertical, as tall as its row. Between facts in a line of meta, and between groups of tools."
        code={[
          `<div className="flex items-center gap-3">`,
          `  <span>3 screens</span>`,
          `  <Separator orientation="vertical" />`,
          `  <span>2 flows</span>`,
          `  …`,
          `</div>`,
          ``,
          `<div className="flex gap-2">`,
          `  <div className="flex gap-1">…</div>`,
          `  <Separator orientation="vertical" />`,
          `  <div className="flex gap-1">…</div>`,
          `</div>`,
        ].join("\n")}
      >
        <Playground.Item caption="vertical · facts">
          <div className="flex items-center gap-3 text-label-13 text-secondary">
            <span>3 screens</span>
            <Separator orientation="vertical" />
            <span>2 flows</span>
            <Separator orientation="vertical" />
            <span>Updated 2h ago</span>
          </div>
        </Playground.Item>
        <Playground.Item caption="vertical · groups">
          <div className="flex gap-2">
            <div className="flex gap-1">
              <IconButton variant="ghost" icon={<Cursor />} label="Select" />
              <IconButton variant="ghost" icon={<Hand />} label="Pan" />
              <IconButton variant="ghost" icon={<ChatCircle />} label="Comment" />
            </div>
            <Separator orientation="vertical" />
            <div className="flex gap-1">
              <IconButton variant="ghost" icon={<MagnifyingGlassMinus />} label="Zoom out" />
              <IconButton variant="ghost" icon={<MagnifyingGlassPlus />} label="Zoom in" />
            </div>
          </div>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** Canvases in a space, for a list that scrolls. Mock content only. */
const CANVAS_NAMES = [
  "Submission policy",
  "Card limits",
  "Receipt matching",
  "Spend alerts",
  "Team budgets",
  "Approval chains",
  "Merchant rules",
  "Monthly close",
  "Vendor payments",
  "Travel policy",
  "Per diem",
  "Reimbursements",
];

const AREAS = ["Expenses", "Cards", "Onboarding", "Payments", "Treasury", "Accounting", "Travel", "Bill pay", "Reporting", "Settings"];

const RENDER_LOG = [
  "12:04:11  render  Overview          ok      214ms",
  "12:04:11  render  Receipt           ok      188ms",
  "12:04:12  render  Empty state       error   TypeError: Cannot read properties of undefined (reading 'total') at ReceiptTotal (receipt.tsx:42:18)",
  "12:04:12  render  Limits            ok      163ms",
  "12:04:13  check   contrast          2 issues  receipt total 3.9:1, empty state link 4.2:1 in dark",
  "12:04:13  check   tokens            passed",
  "12:04:14  check   components        1 off-system  receipt preview",
  "12:04:14  publish draft             blocked  fix the render error first",
];

function CanvasList({ fade, scrollbar, focusable }: { fade?: boolean; scrollbar?: boolean; focusable?: boolean }) {
  return (
    <ScrollArea fade={fade} scrollbar={scrollbar} focusable={focusable} className="h-56 w-full rounded-md bg-primary material-flat" contentClassName="flex flex-col p-1">
      {CANVAS_NAMES.map((name) => (
        <button key={name} type="button" className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-left text-label-14 text-primary transition hover:bg-muted">
          <Browser className="size-icon-md shrink-0 text-secondary" />
          <span className="truncate">{name}</span>
        </button>
      ))}
    </ScrollArea>
  );
}

function ScrollAreaSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-list"
        title="A list"
        description="Vertical, the default. A space's canvases in a panel of fixed height. The scrollbar shows while the pointer is over it. Fade softens the edge where there's more, so a cut-off row reads as more to come."
        code={[
          `<ScrollArea fade className="h-56 rounded-md bg-primary material-flat" contentClassName="flex flex-col p-1">`,
          `  {canvases.map((c) => <button key={c.id} …>{c.name}</button>)}`,
          `</ScrollArea>`,
        ].join("\n")}
      >
        <Playground.Item caption="fade" className={FILL}>
          <CanvasList fade />
        </Playground.Item>
        <Playground.Item caption="no fade" className={FILL}>
          <CanvasList />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-quiet"
        title="No scrollbar"
        description="For a quiet panel, like a canvas sidebar's layers: it scrolls the same, with no bar at all, and the faded edges say there's more. Here focusable is off too: Tab goes straight to the first row, and the box scrolls to the focused one."
        code={[`<ScrollArea fade scrollbar={false} focusable={false} className="h-56" contentClassName="flex flex-col p-1">`, `  …`, `</ScrollArea>`].join("\n")}
      >
        <Playground.Item caption="fade · no scrollbar · not focusable" className={FILL}>
          <CanvasList fade scrollbar={false} focusable={false} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-chips"
        resizable
        title="A row"
        description="Horizontal, for a row of chips that's wider than its box. With room for all of them, there's nothing to scroll and no scrollbar."
        code={[
          `<ScrollArea orientation="horizontal" fade contentClassName="flex gap-1.5 pb-3">`,
          `  {areas.map((a) => <Badge key={a}>{a}</Badge>)}`,
          `</ScrollArea>`,
        ].join("\n")}
      >
        <Playground.Item caption="horizontal · fade" className={FILL_WIDE}>
          <ScrollArea orientation="horizontal" fade className="w-full" contentClassName="flex gap-1.5 pb-3">
            {AREAS.map((a) => (
              <Badge key={a}>{a}</Badge>
            ))}
          </ScrollArea>
        </Playground.Item>
        <Playground.Item caption="fits" className={FILL_WIDE}>
          <ScrollArea orientation="horizontal" fade className="w-full" contentClassName="flex gap-1.5 pb-3">
            {AREAS.slice(0, 3).map((a) => (
              <Badge key={a}>{a}</Badge>
            ))}
          </ScrollArea>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-log"
        resizable
        title="Both ways"
        description="A render log with long lines, in a short box. Tab to the box and scroll it with the arrow keys."
        code={[
          `<ScrollArea orientation="both" className="h-40 rounded-md bg-secondary" contentClassName="p-3">`,
          `  <pre className="text-mono-label-12 text-secondary">{log}</pre>`,
          `</ScrollArea>`,
        ].join("\n")}
      >
        <Playground.Item caption="both" className="w-96 max-w-full">
          <ScrollArea orientation="both" className="h-40 w-full rounded-md bg-secondary" contentClassName="p-3">
            <pre className="text-mono-label-12 text-secondary">{RENDER_LOG.join("\n")}</pre>
          </ScrollArea>
        </Playground.Item>
      </Playground>
    </div>
  );
}

const SHORTCUTS = [
  { label: "Search", keys: <Kbd meta>K</Kbd> },
  { label: "Comment", keys: <Kbd>C</Kbd> },
  { label: "Next frame", keys: <Kbd>→</Kbd> },
  { label: "Zoom to fit", keys: <Kbd shift>1</Kbd> },
  { label: "Publish version", keys: <Kbd meta shift>P</Kbd> },
];

function KbdSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-hints"
        title="Hints"
        description="md, the default, in a line that teaches a shortcut, like a dialog's tray. One key per shortcut, its modifiers inside."
        code={[`<Kbd meta>Enter</Kbd> to send`, `<Kbd>Esc</Kbd> to close`].join("\n")}
      >
        <Playground.Item caption="md · in a hint">
          <div className="flex items-center gap-4 rounded-md bg-secondary px-3 py-2 text-label-13 text-secondary">
            <span className="flex items-center gap-1.5">
              <Kbd meta>Enter</Kbd>
              to send
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              to close
            </span>
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-shortcuts"
        title="Shortcuts"
        description="A list of what the keyboard does. Modifiers always come in the Mac's order, ⌃ ⌥ ⇧ ⌘, and screen readers hear their names."
        code={SHORTCUTS.map((s) => `<Kbd${s.keys.props.meta ? " meta" : ""}${s.keys.props.shift ? " shift" : ""}>${s.keys.props.children}</Kbd>`).join("\n")}
      >
        <Playground.Item caption="modifiers" className={FILL_WIDE}>
          <dl className="flex w-full flex-col">
            {SHORTCUTS.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-4 border-b border-divider-secondary py-2 last:border-b-0">
                <dt className="text-label-14 text-secondary">{s.label}</dt>
                <dd>{s.keys}</dd>
              </div>
            ))}
          </dl>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-field"
        resizable
        title="Small"
        description="sm, 16px, beside small text, like at the end of a search field or in a line under it."
        code={[
          `<Input aria-label="Search canvases" placeholder="Search canvases" icon={<MagnifyingGlass />} end={<Kbd size="sm">/</Kbd>} />`,
          `<p>Press <Kbd size="sm">?</Kbd> for every shortcut</p>`,
        ].join("\n")}
      >
        <Playground.Item caption="sm · in a field" className={FILL_WIDE}>
          <Input aria-label="Search canvases" placeholder="Search canvases" icon={<MagnifyingGlass />} end={SLASH_KEY} />
        </Playground.Item>
        <Playground.Item caption="sm · in text">
          <p className="flex items-center gap-1 text-label-12 text-tertiary">
            Press <Kbd size="sm">?</Kbd> for every shortcut
          </p>
        </Playground.Item>
      </Playground>
    </div>
  );
}

// ---- Search and selection: Combobox, Command menu -------------------------------------

// A team long enough to need search. Two people share a name; their roles tell them apart. Mock names only.
const TEAM: ComboboxItem[] = [
  ["mc", "Maya Chen", "Builder"],
  ["jp", "Jonah Park", "Builder"],
  ["pr", "Priya Rao", "Reviewer"],
  ["tw", "Theo Walsh", "Admin"],
  ["am", "Ava Moreno", "Reviewer"],
  ["ln", "Liam Novak", "Builder"],
  ["sr", "Sofia Rossi", "Reviewer"],
  ["nk", "Noah Kim", "Builder"],
  ["el", "Emma Lindqvist", "Reviewer"],
  ["lf", "Lucas Ferreira", "Builder"],
  ["mh", "Mia Hoffmann", "Admin"],
  ["eb", "Ethan Brooks", "Reviewer"],
  ["za", "Zara Ahmed", "Builder"],
  ["og", "Oliver Grant", "Reviewer"],
  ["cd", "Chloe Dubois", "Builder"],
  ["ms", "Mateo Silva", "Reviewer"],
  ["hs", "Hana Sato", "Builder"],
  ["km", "Kofi Mensah", "Reviewer"],
  ["ak", "Alex Kim", "Builder"],
  ["ak2", "Alex Kim", "Reviewer"],
].map(([value, label, meta]) => ({ value, label, meta, avatar: { name: label } }));

const TEAM_AWAY = TEAM.map((p) => (p.value === "tw" ? { ...p, meta: "Away", disabled: true } : p));

const AREA_OPTIONS: ComboboxItem[] = [...AREAS, "Payments and invoicing for small teams"].map((label) => ({
  value: label.toLowerCase().replaceAll(" ", "-"),
  label,
}));

const CANVAS_OPTIONS: ComboboxItem[] = CANVAS_NAMES.map((label) => ({ value: label.toLowerCase().replaceAll(" ", "-"), label, icon: <Browser /> }));

const TEAM_CODE = `const team = [{ value: "mc", label: "Maya Chen", meta: "Builder", avatar: { name: "Maya Chen" } }, …];`;

function RequestReviewForm() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Form onFormSubmit={(values) => setSent(TEAM.find((p) => p.value === values.reviewer)?.label ?? null)} className="w-72 max-w-full">
      <Field label="Reviewer" name="reviewer" error="Pick someone to review it.">
        <Combobox items={TEAM} placeholder="Search people" required />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="cta" onClick={() => setSent(null)}>
          Request review
        </Button>
        {sent ? <Sent>Sent to {sent}.</Sent> : null}
      </div>
    </Form>
  );
}

function ComboboxSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-reviewer"
        resizable
        title="Placeholder and value"
        description="Twenty people, too many to scan. Type a few letters and the list narrows; Enter picks the highlighted one. With a pick, the field shows its avatar and a clear button."
        code={[
          TEAM_CODE,
          `<Field label="Reviewer">`,
          `  <Combobox items={team} placeholder="Search people" empty="No people match" />`,
          `</Field>`,
          `<Field label="Reviewer">`,
          `  <Combobox items={team} defaultValue="pr" />`,
          `</Field>`,
        ].join("\n")}
      >
        <Playground.Item caption="placeholder" className={FILL}>
          <Field label="Reviewer" className="w-full">
            <Combobox items={TEAM} placeholder="Search people" empty="No people match" />
          </Field>
        </Playground.Item>
        <Playground.Item caption="value" className={FILL}>
          <Field label="Reviewer" className="w-full">
            <Combobox items={TEAM} defaultValue="pr" empty="No people match" />
          </Field>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-multiple"
        resizable
        title="Multiple"
        description="Each pick is a chip, with a button to remove it. Backspace in the empty field removes the last one, and Left from the field's start moves to the chips. The field grows a line at a time."
        code={[
          `<Field label="Areas">`,
          `  <Combobox multiple items={areas} defaultValue={["expenses", "cards"]} placeholder="Add areas" />`,
          `</Field>`,
        ].join("\n")}
      >
        <Playground.Item caption="multiple" className={FILL_WIDE}>
          <Field label="Areas" className="w-full">
            <Combobox multiple items={AREA_OPTIONS} defaultValue={["expenses", "cards"]} placeholder="Add areas" empty="No areas match" />
          </Field>
        </Playground.Item>
        <Playground.Item caption="wraps · long label" className={FILL_WIDE}>
          <Field label="Areas" className="w-full">
            <Combobox
              multiple
              items={AREA_OPTIONS}
              defaultValue={["expenses", "cards", "onboarding", "treasury", "payments-and-invoicing-for-small-teams"]}
              placeholder="Add areas"
              empty="No areas match"
            />
          </Field>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icons"
        resizable
        title="Icons"
        description="Options with their own icons, like canvases. A fixed icon at the start, like a magnifying glass, says it's a search and takes the place of a pick's avatar."
        code={[
          `<Combobox aria-label="Canvas" items={canvases} placeholder="Move to canvas" />`,
          `<Combobox aria-label="Person" icon={<MagnifyingGlass />} items={team} placeholder="Search people" />`,
        ].join("\n")}
      >
        <Playground.Item caption="each option's" className={FILL}>
          <Combobox aria-label="Canvas" items={CANVAS_OPTIONS} placeholder="Move to canvas" empty="No canvases match" />
        </Playground.Item>
        <Playground.Item caption="fixed" className={FILL}>
          <Combobox aria-label="Person" icon={<MagnifyingGlass />} items={TEAM} placeholder="Search people" empty="No people match" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        resizable
        title="Sizes"
        description="Medium, 32px, is the default. Small in a table row or a filter bar, large in a side panel. The same heights as Input and Select."
        code={[
          `<Combobox aria-label="Reviewer" items={team} defaultValue="mc" size="sm" />`,
          `<Combobox aria-label="Reviewer" items={team} defaultValue="mc" />`,
          `<Combobox aria-label="Reviewer" items={team} defaultValue="mc" size="lg" />`,
          `<Combobox aria-label="Areas" multiple items={areas} defaultValue={["cards"]} size="sm" />`,
        ].join("\n")}
      >
        {(["sm", "md", "lg"] as const).map((size) => (
          <Playground.Item key={size} caption={size} className={FILL}>
            <div className="flex w-full flex-col gap-2">
              <Combobox aria-label="Reviewer" items={TEAM} defaultValue="mc" size={size} />
              <Combobox aria-label="Areas" multiple items={AREA_OPTIONS} defaultValue={["cards"]} size={size} />
            </div>
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-states"
        resizable
        title="States"
        description="Request review with no one picked: the field turns red and says why. Disabled grays it and keeps it shut; one option can be disabled too, like someone away. Type “zz” to see no matches."
        code={[
          `<Form onFormSubmit={send}>`,
          `  <Field label="Reviewer" name="reviewer" error="Pick someone to review it.">`,
          `    <Combobox items={team} placeholder="Search people" required />`,
          `  </Field>`,
          `  <Button type="submit" variant="cta">Request review</Button>`,
          `</Form>`,
          `<Combobox aria-label="Reviewer" items={team} defaultValue="mc" disabled />`,
          `<Combobox aria-label="Reviewer" items={teamWithOneAway} placeholder="Search people" />`,
        ].join("\n")}
      >
        <Playground.Item caption="required">
          <RequestReviewForm />
        </Playground.Item>
        <Playground.Item caption="disabled" className={FILL}>
          <Combobox aria-label="Reviewer" items={TEAM} defaultValue="mc" disabled />
        </Playground.Item>
        <Playground.Item caption="a disabled option" className={FILL}>
          <Combobox aria-label="Reviewer" items={TEAM_AWAY} placeholder="Search people" empty="No people match" />
        </Playground.Item>
      </Playground>
    </div>
  );
}

function CommandMenuDemo() {
  const [ran, setRan] = useState<string | null>(null);
  const groups: CommandGroup[] = useMemo(
    () => [
      {
        label: "Canvases",
        items: CANVAS_NAMES.map((name) => ({
          value: `canvas-${name}`,
          label: name,
          icon: <Browser />,
          meta: "Expenses",
          onSelect: () => setRan(`Opened ${name}.`),
        })),
      },
      {
        label: "Spaces",
        items: SPACES.map((s) => ({ value: `space-${s.value}`, label: s.name, icon: s.icon, meta: s.meta, onSelect: () => setRan(`Opened ${s.name}.`) })),
      },
      {
        label: "Actions",
        items: [
          { value: "new-canvas", label: "New canvas", icon: <Plus />, keywords: ["create", "add"], onSelect: () => setRan("Started a new canvas.") },
          { value: "invite", label: "Invite member", icon: <Users />, keywords: ["people", "team"], onSelect: () => setRan("Opened the invite.") },
          { value: "copy-link", label: "Copy link", icon: <LinkSimple />, keywords: ["share", "url"], onSelect: () => setRan("Copied the link.") },
          { value: "publish", label: "Publish version", icon: <PaperPlaneRight />, meta: "Nothing new", disabled: true, onSelect: () => {} },
          { value: "dark-mode", label: "Dark mode", icon: <GearSix />, keywords: ["theme", "appearance"], onSelect: () => setRan("Switched to dark mode.") },
          { value: "sign-out", label: "Sign out", icon: <SignOut />, keywords: ["log out"], onSelect: () => setRan("Signed out.") },
        ],
      },
    ],
    [],
  );
  return (
    <div className="flex flex-col items-start gap-3">
      <CommandMenu groups={groups} placeholder="Search canvases and actions" empty="No canvases or actions match">
        <CommandMenuTrigger render={<Button icon={<MagnifyingGlass />} iconEnd={<Kbd size="sm" meta>K</Kbd>}>Search</Button>} />
      </CommandMenu>
      {ran ? <Sent>{ran}</Sent> : null}
    </div>
  );
}

function CommandMenuSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-menu"
        title="Command menu"
        description="Click Search or press ⌘K. Type “canvas” or “theme”, which finds Dark mode by a keyword. Arrow keys move, Enter runs the highlighted command and closes the menu, Esc closes it."
        code={[
          `const groups = [`,
          `  { label: "Canvases", items: canvases.map((c) => ({ value: c.id, label: c.name, icon: <Browser />, meta: c.area, onSelect: () => open(c) })) },`,
          `  { label: "Actions", items: [`,
          `    { value: "new-canvas", label: "New canvas", icon: <Plus />, keywords: ["create", "add"], onSelect: create },`,
          `    { value: "dark-mode", label: "Dark mode", icon: <GearSix />, keywords: ["theme"], onSelect: toggleTheme },`,
          `  ] },`,
          `];`,
          ``,
          `<CommandMenu groups={groups} placeholder="Search canvases and actions" empty="No canvases or actions match">`,
          `  <CommandMenuTrigger render={<Button icon={<MagnifyingGlass />} iconEnd={<Kbd size="sm" meta>K</Kbd>}>Search</Button>} />`,
          `</CommandMenu>`,
        ].join("\n")}
      >
        <Playground.Item caption="trigger and ⌘K">
          <CommandMenuDemo />
        </Playground.Item>
      </Playground>
    </div>
  );
}

// ---- Calendar, Date picker, Progress, Meter --------------------------------------------

// The team's December: a canvas due date, a review window, publishing from early December to the
// end of January, and the days the office is closed.
const DUE = parseDate("2026-12-18");
const REVIEW_WINDOW = { start: parseDate("2026-12-14"), end: parseDate("2026-12-23") };
const OPENS = parseDate("2026-12-07");
const CLOSES = parseDate("2027-01-29");
const CLOSED_DAYS = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"];
const isClosed = (date: DateValue) => CLOSED_DAYS.includes(date.toString());
const CLOSED_CODE = `const closed = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"];`;
const WINDOW_CODE = `{ start: parseDate("2026-12-14"), end: parseDate("2026-12-23") }`;

function CalendarSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-date"
        title="A date"
        description="Click a day, or use the keyboard: Left and Right move a day, Up and Down a week, Page Up and Page Down a month. Enter picks. Today has a dot under it."
        code={`<Calendar aria-label="Due date" defaultValue={parseDate("2026-12-18")} />`}
      >
        <Playground.Item caption="single">
          <Calendar aria-label="Due date" defaultValue={DUE} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-range"
        title="Range"
        description="The first pick starts the range and the second ends it; until then the band follows the pointer. The band rounds where a week starts or ends."
        code={`<Calendar range aria-label="Review window" defaultValue={${WINDOW_CODE}} />`}
      >
        <Playground.Item caption="range">
          <Calendar range aria-label="Review window" defaultValue={REVIEW_WINDOW} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-two-months"
        title="Two months"
        description="Two months side by side, for a range that often runs into the next month. Previous sits over the first and Next over the last."
        code={`<Calendar range months={2} aria-label="Review window" defaultValue={${WINDOW_CODE}} />`}
      >
        <Playground.Item caption="months={2}">
          <Calendar range months={2} aria-label="Review window" defaultValue={REVIEW_WINDOW} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-limits"
        title="Min, max and unavailable days"
        description="Days before min and after max are gray, and Previous and Next stop at their months. Days the office is closed are struck through: the arrow keys still reach them, but they can't be picked."
        code={[
          CLOSED_CODE,
          ``,
          `<Calendar`,
          `  aria-label="Publish on"`,
          `  min={parseDate("2026-12-07")}`,
          `  max={parseDate("2027-01-29")}`,
          `  isDateUnavailable={(date) => closed.includes(date.toString())}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="min · max · unavailable">
          <Calendar aria-label="Publish on" min={OPENS} max={CLOSES} isDateUnavailable={isClosed} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-invalid"
        title="Invalid"
        description="A pick on a day that can't be picked, like one set before the office closed, turns red. Say why nearby."
        code={[
          CLOSED_CODE,
          ``,
          `<Calendar`,
          `  aria-label="Publish on"`,
          `  isDateUnavailable={(date) => closed.includes(date.toString())}`,
          `  defaultValue={parseDate("2026-12-25")}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="a closed day">
          <Calendar aria-label="Publish on" isDateUnavailable={isClosed} defaultValue={parseDate("2026-12-25")} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        title="Read only and disabled"
        description="Read only shows the pick and still moves between months, but the pick won't change. Disabled turns off every day; say why nearby."
        code={[
          `<Calendar aria-label="Due date" defaultValue={parseDate("2026-12-18")} readOnly />`,
          `<Calendar aria-label="Due date" defaultValue={parseDate("2026-12-18")} disabled />`,
        ].join("\n")}
      >
        <Playground.Item caption="read only">
          <Calendar aria-label="Due date" defaultValue={DUE} readOnly />
        </Playground.Item>
        <Playground.Item caption="disabled">
          <Calendar aria-label="Due date" defaultValue={DUE} disabled />
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** Asks for a review by a date. The Form doesn't check a date picker, so the submit does. */
function RequestReviewByForm() {
  const [due, setDue] = useState<DateValue | null>(null);
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Form
      onFormSubmit={() => {
        setMissing(!due);
        setSent(due ? due.toString() : null);
      }}
      className="w-60 max-w-full"
    >
      <DatePicker
        label="Due date"
        name="due"
        required
        value={due}
        onValueChange={(date) => {
          setDue(date);
          setMissing(false);
        }}
        invalid={missing}
        error="Pick the day the review is due."
      />
      <div className="flex items-center gap-3">
        <Button type="submit" variant="cta">
          Request review
        </Button>
        {sent ? <Sent>Due {sent}.</Sent> : null}
      </div>
    </Form>
  );
}

function DatePickerSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-date"
        title="A date"
        description="Type the date a part at a time: digits fill a part and move on, Up and Down change it, Tab moves to the next. Or open the calendar with its button, or Alt and Down; Esc closes it. Empty parts show the locale's format."
        code={[
          `<DatePicker label="Due date" description="Reviewers see it on the canvas." />`,
          `<DatePicker label="Due date" defaultValue={parseDate("2026-12-18")} />`,
        ].join("\n")}
      >
        <Playground.Item caption="placeholder · hint" className={FILL}>
          <DatePicker label="Due date" description="Reviewers see it on the canvas." />
        </Playground.Item>
        <Playground.Item caption="filled" className={FILL}>
          <DatePicker label="Due date" defaultValue={DUE} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-range"
        title="Range"
        description="A start and an end in one field, picked from two months side by side."
        code={`<DatePicker range label="Review window" defaultValue={${WINDOW_CODE}} />`}
      >
        <Playground.Item caption="range" className={FILL_WIDE}>
          <DatePicker range label="Review window" defaultValue={REVIEW_WINDOW} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Input's heights, so it lines up with the fields beside it. Small in a filter bar, large in a side panel."
        code={[`sm`, `md`, `lg`].map((s) => `<DatePicker label="Due date" size="${s}" defaultValue={parseDate("2026-12-18")} />`).join("\n")}
      >
        {(["sm", "md", "lg"] as const).map((s) => (
          <Playground.Item key={s} caption={s} className={FILL}>
            <DatePicker label="Due date" size={s} defaultValue={DUE} />
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-limits"
        title="Min, max and unavailable days"
        description="Type 12/1/2026 or 12/25/2026, then leave the field: React Aria's own message says what's wrong. In the calendar, days outside the limits are gray and closed days struck through."
        code={[
          CLOSED_CODE,
          ``,
          `<DatePicker`,
          `  label="Publish on"`,
          `  description="Not on a day the office is closed."`,
          `  min={parseDate("2026-12-07")}`,
          `  max={parseDate("2027-01-29")}`,
          `  isDateUnavailable={(date) => closed.includes(date.toString())}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="min · max · unavailable" className={FILL_WIDE}>
          <DatePicker label="Publish on" description="Not on a day the office is closed." min={OPENS} max={CLOSES} isDateUnavailable={isClosed} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        title="States"
        description="Invalid takes a red border and the error in place of the hint. Read only shows the date but won't change it. Disabled grays it all out; say why nearby."
        code={[
          `<DatePicker label="Due date" defaultValue={parseDate("2026-12-18")} invalid error="Pick a day after the version is published." />`,
          `<DatePicker label="Due date" defaultValue={parseDate("2026-12-18")} readOnly />`,
          `<DatePicker label="Due date" defaultValue={parseDate("2026-12-18")} disabled />`,
        ].join("\n")}
      >
        <Playground.Item caption="invalid" className={FILL}>
          <DatePicker label="Due date" defaultValue={DUE} invalid error="Pick a day after the version is published." />
        </Playground.Item>
        <Playground.Item caption="read only" className={FILL}>
          <DatePicker label="Due date" defaultValue={DUE} readOnly />
        </Playground.Item>
        <Playground.Item caption="disabled" className={FILL}>
          <DatePicker label="Due date" defaultValue={DUE} disabled />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-form"
        title="In a form"
        description="Submit without a date. The Form checks only Base UI fields, so its submit checks the date and sets invalid; the error clears as soon as there's a date."
        code={[
          `const [due, setDue] = useState<DateValue | null>(null);`,
          `const [missing, setMissing] = useState(false);`,
          ``,
          `<Form onFormSubmit={() => (due ? send(due.toString()) : setMissing(true))}>`,
          `  <DatePicker`,
          `    label="Due date"`,
          `    name="due"`,
          `    required`,
          `    value={due}`,
          `    onValueChange={(date) => { setDue(date); setMissing(false); }}`,
          `    invalid={missing}`,
          `    error="Pick the day the review is due."`,
          `  />`,
          `  <Button type="submit" variant="cta">Request review</Button>`,
          `</Form>`,
        ].join("\n")}
      >
        <Playground.Item caption="required">
          <RequestReviewByForm />
        </Playground.Item>
      </Playground>
    </div>
  );
}

const SCREENSHOTS = 5;

/** A mock upload of five screenshots: the bar fills a step at a time, then gives way to the result. */
function UploadDemo() {
  const [count, setCount] = useState(2);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => clearInterval(timer.current ?? undefined), []);
  const start = () => {
    clearInterval(timer.current ?? undefined);
    let n = 0;
    setCount(0);
    // One more tick after the last screenshot, so the full bar shows before the result replaces it.
    timer.current = setInterval(() => {
      n += 1;
      setCount(n);
      if (n > SCREENSHOTS) clearInterval(timer.current ?? undefined);
    }, 700);
  };
  const done = count > SCREENSHOTS;
  return (
    <div className="flex w-72 max-w-full flex-col items-start gap-3">
      <div className="flex h-9 w-full items-center">
        {done ? (
          <Sent>Uploaded {SCREENSHOTS} screenshots.</Sent>
        ) : (
          <Progress label={`Uploading ${SCREENSHOTS} screenshots`} value={count} max={SCREENSHOTS} meta={`${count} of ${SCREENSHOTS}`} />
        )}
      </div>
      <Button size="sm" icon={<ArrowClockwise />} onClick={start}>
        Upload again
      </Button>
    </div>
  );
}

function ProgressSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-value"
        title="Label and value"
        description="What's running at the start, and how far it's got at the end. Count in the task's own units when they mean more, like screenshots. Without a label row, pass aria-label."
        code={[
          `<Progress label="Uploading 3 screenshots" value={40} />`,
          `<Progress label="Screenshots" value={2} max={5} meta="2 of 5" />`,
          `<Progress aria-label="Uploading 3 screenshots" value={40} />`,
        ].join("\n")}
      >
        <Playground.Item caption="label · value" className={FILL_WIDE}>
          <Progress label="Uploading 3 screenshots" value={40} />
        </Playground.Item>
        <Playground.Item caption="meta" className={FILL_WIDE}>
          <Progress label="Screenshots" value={2} max={5} meta="2 of 5" />
        </Playground.Item>
        <Playground.Item caption="aria-label" className={FILL_WIDE}>
          <Progress aria-label="Uploading 3 screenshots" value={40} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-upload"
        title="Progressing and complete"
        description="The fill moves a step at a time as the value rises. When it's done, the result takes its place."
        code={[
          `{done ? (`,
          `  <p role="status">Uploaded 5 screenshots.</p>`,
          `) : (`,
          `  <Progress label="Uploading 5 screenshots" value={count} max={5} meta={\`\${count} of 5\`} />`,
          `)}`,
        ].join("\n")}
      >
        <Playground.Item caption="progressing · complete">
          <UploadDemo />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-indeterminate"
        title="Indeterminate"
        description="While the length isn't known, a shorter bar slides across. With reduced motion it fills the track and fades instead. Switch to a value as soon as there is one."
        code={`<Progress label="Publishing version 4" value={null} />`}
      >
        <Playground.Item caption="value={null}" className={FILL_WIDE}>
          <Progress label="Publishing version 4" value={null} />
        </Playground.Item>
      </Playground>
    </div>
  );
}

function MeterSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-value"
        title="Label and value"
        description="What's measured at the start, and the amount at the end, in its own units when they mean more than a percentage. Without a label row, pass aria-label."
        code={[
          `<Meter label="Storage" value={7.2} max={10} meta="7.2 of 10 GB" />`,
          `<Meter label="Storage" value={72} />`,
          `<Meter aria-label="Storage" value={72} />`,
        ].join("\n")}
      >
        <Playground.Item caption="meta" className={FILL_WIDE}>
          <Meter label="Storage" value={7.2} max={10} meta="7.2 of 10 GB" />
        </Playground.Item>
        <Playground.Item caption="value" className={FILL_WIDE}>
          <Meter label="Storage" value={72} />
        </Playground.Item>
        <Playground.Item caption="aria-label" className={FILL_WIDE}>
          <Meter aria-label="Storage" value={72} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-tones"
        title="Tones"
        description="Gray until the amount needs action. Warning when it's nearly full, danger when it's full; say what to do next to it. Info and success are rarer: a figure worth knowing, a target reached."
        code={[
          `<Meter label="Storage" value={4.8} max={10} meta="4.8 of 10 GB" />`,
          `<Meter label="Comments this month" value={340} max={1000} meta="340 of 1,000" tone="info" />`,
          `<Meter label="Reviews this week" value={12} max={12} meta="12 of 12" tone="success" />`,
          `<Meter label="Seats" value={9} max={10} meta="9 of 10" tone="warning" />`,
          `<Meter label="Storage" value={10} max={10} meta="Full" tone="danger" />`,
        ].join("\n")}
      >
        <Playground.Item caption="neutral" className={FILL_WIDE}>
          <Meter label="Storage" value={4.8} max={10} meta="4.8 of 10 GB" />
        </Playground.Item>
        <Playground.Item caption="info" className={FILL_WIDE}>
          <Meter label="Comments this month" value={340} max={1000} meta="340 of 1,000" tone="info" />
        </Playground.Item>
        <Playground.Item caption="success" className={FILL_WIDE}>
          <Meter label="Reviews this week" value={12} max={12} meta="12 of 12" tone="success" />
        </Playground.Item>
        <Playground.Item caption="warning" className={FILL_WIDE}>
          <Meter label="Seats" value={9} max={10} meta="9 of 10" tone="warning" />
        </Playground.Item>
        <Playground.Item caption="danger" className={FILL_WIDE}>
          <Meter label="Storage" value={10} max={10} meta="Full" tone="danger" />
        </Playground.Item>
      </Playground>
    </div>
  );
}

// ---- Textarea, Toolbar, Comments ------------------------------------------------------

function TextareaSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-framed"
        resizable
        title="Framed"
        description="Text over more than one line, like a description. It grows with what's typed, then scrolls. In a Field for its label."
        code={[`<Field label="Description">`, `  <Textarea rows={3} placeholder="What changes, and why" />`, `</Field>`].join("\n")}
      >
        <Playground.Item caption="rows={3}" className={FILL_WIDE}>
          <Field label="Description" className="w-full">
            <Textarea rows={3} placeholder="What changes, and why" />
          </Field>
        </Playground.Item>
        <Playground.Item caption="sm" className={FILL}>
          <Textarea aria-label="Note" size="sm" defaultValue="Ask Maya about the empty state." />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-end"
        resizable
        title="End and bare"
        description="A send button at the end, for a reply. Bare drops the frame, for text typed straight onto a surface, like a new comment."
        code={[
          `<Textarea aria-label="Reply" placeholder="Reply" end={<IconButton size="xs" icon={<PaperPlaneRight />} label="Send" />} />`,
          `<Textarea variant="bare" aria-label="Comment" placeholder="Add a comment" rows={2} />`,
        ].join("\n")}
      >
        <Playground.Item caption="end" className={FILL_WIDE}>
          <Textarea aria-label="Reply" placeholder="Reply" end={<IconButton size="xs" icon={<PaperPlaneRight />} label="Send" />} />
        </Playground.Item>
        <Playground.Item caption="bare" className={FILL_WIDE}>
          <Textarea variant="bare" aria-label="Comment" placeholder="Add a comment" rows={2} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-states"
        resizable
        title="States"
        description="Invalid draws a red border; disabled fills it and grays the text. Focus is live."
        code={[`<Textarea aria-label="Reason" defaultValue="Because" invalid />`, `<Textarea aria-label="Reason" defaultValue="Locked" disabled />`].join("\n")}
      >
        <Playground.Item caption="invalid" className={FILL}>
          <Textarea aria-label="Reason" defaultValue="Because" invalid />
        </Playground.Item>
        <Playground.Item caption="disabled" className={FILL}>
          <Textarea aria-label="Reason" defaultValue="Locked" disabled />
        </Playground.Item>
      </Playground>
    </div>
  );
}

function ToolbarSpecimen() {
  const [tool, setTool] = useState("select");
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-tools"
        title="Tools"
        description="One tool on at a time, each with its name and key in a tooltip. The page listens for the keys. Floats at the bottom of a canvas."
        code={[
          `<CanvasToolbar label="Canvas tools">`,
          `  <CanvasToolbarTools label="Tool" value={tool} onValueChange={setTool}>`,
          `    <CanvasToolbarTool value="select" icon={<Cursor />} label="Select" shortcut="V" />`,
          `    <CanvasToolbarTool value="hand" icon={<Hand />} label="Hand" shortcut="H" />`,
          `    <CanvasToolbarTool value="comment" icon={<ChatCircle />} label="Comment" shortcut="C" />`,
          `  </CanvasToolbarTools>`,
          `</CanvasToolbar>`,
        ].join("\n")}
      >
        <Playground.Item caption="three tools">
          <CanvasToolbar label="Canvas tools">
            <CanvasToolbarTools label="Tool" value={tool} onValueChange={setTool}>
              <CanvasToolbarTool value="select" icon={<Cursor />} label="Select" shortcut="V" />
              <CanvasToolbarTool value="hand" icon={<Hand />} label="Hand" shortcut="H" />
              <CanvasToolbarTool value="comment" icon={<ChatCircle />} label="Comment" shortcut="C" />
            </CanvasToolbarTools>
          </CanvasToolbar>
        </Playground.Item>
        <Playground.Item caption="separator · disabled">
          <CanvasToolbar label="Canvas tools">
            <CanvasToolbarTools label="Tool" value="select" onValueChange={() => {}}>
              <CanvasToolbarTool value="select" icon={<Cursor />} label="Select" shortcut="V" />
            </CanvasToolbarTools>
            <CanvasToolbarSeparator />
            <CanvasToolbarTools label="Comment" value="select" onValueChange={() => {}}>
              <CanvasToolbarTool value="comment" icon={<ChatCircle />} label="Comment" shortcut="C" disabled />
            </CanvasToolbarTools>
          </CanvasToolbar>
        </Playground.Item>
      </Playground>
    </div>
  );
}

function CommentsSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-pins"
        title="Pins"
        description="The author's initials in a bubble whose bottom-left corner sits on the spot. White while it waits, dark while unread, dark and raised when open, quiet when resolved."
        code={[
          `<CommentPin name="Jonah Park" label="Jonah Park's comment" />`,
          `<CommentPin name="Ana Ruiz" label="Ana Ruiz's comment, unread" state="unread" />`,
          `<CommentPin name="Maya Chen" label="Maya Chen's comment, open" state="open" />`,
          `<CommentPin name="Leo Brandt" label="Leo Brandt's comment, resolved" state="resolved" />`,
        ].join("\n")}
      >
        <Playground.Item caption="default">
          <CommentPin name="Jonah Park" label="Jonah Park's comment" />
        </Playground.Item>
        <Playground.Item caption="unread">
          <CommentPin name="Ana Ruiz" label="Ana Ruiz's comment, unread" state="unread" />
        </Playground.Item>
        <Playground.Item caption="open">
          <CommentPin name="Maya Chen" label="Maya Chen's comment, open" state="open" />
        </Playground.Item>
        <Playground.Item caption="resolved">
          <CommentPin name="Leo Brandt" label="Leo Brandt's comment, resolved" state="resolved" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-thread"
        title="Thread"
        description="The popup by an open pin: where it is, resolve and close, the comments, and a reply field where Enter sends."
        code={[
          `<CommentPopup`,
          `  aria-label="Jonah Park's thread on Ready to submit"`,
          `  title="Ready to submit"`,
          `  actions={<><IconButton size="xs" icon={<CheckCircle />} label="Resolve" /><IconButton size="xs" icon={<X />} label="Close" /></>}`,
          `  footer={<Textarea aria-label="Reply" placeholder="Reply" end={<IconButton size="xs" icon={<PaperPlaneRight />} label="Send" />} />}`,
          `>`,
          `  <Comment name="Jonah Park" time="2h" lead>Should Submit stay disabled, or show what's missing on click?</Comment>`,
          `  <Comment name="Maya Chen" time="1h" meta="via Claude">Disabled for now. The checklist already says what's missing.</Comment>`,
          `</CommentPopup>`,
        ].join("\n")}
      >
        <Playground.Item caption="thread">
          <CommentPopup
            aria-label="Jonah Park's thread on Ready to submit"
            title="Ready to submit"
            actions={
              <>
                <IconButton size="xs" icon={<CheckCircle />} label="Resolve" />
                <IconButton size="xs" icon={<X />} label="Close" />
              </>
            }
            footer={<Textarea aria-label="Reply" placeholder="Reply" end={<IconButton size="xs" icon={<PaperPlaneRight />} label="Send" />} />}
          >
            <Comment name="Jonah Park" time="2h" lead>
              Should Submit stay disabled, or show what&apos;s missing on click?
            </Comment>
            <Comment name="Maya Chen" time="1h" meta="via Claude">
              Disabled for now. The checklist already says what&apos;s missing.
            </Comment>
          </CommentPopup>
        </Playground.Item>
        <Playground.Item caption="new comment">
          <CommentPopup
            aria-label="New comment on Submitted"
            title="Submitted"
            footer={
              <div className="flex flex-col gap-3">
                <Textarea variant="bare" aria-label="Comment" placeholder="Add a comment" rows={2} defaultValue={`The copy should read "Submitted for review" here`} />
                <div className="flex justify-end">
                  <Button size="sm" variant="cta">
                    Post
                  </Button>
                </div>
              </div>
            }
          />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-rows"
        title="Rows"
        description="Threads in a list, newest first: who, when, the first comment cut to three lines, and where it is with its replies. The open thread's row is selected."
        code={[
          `<CommentRow name="Jonah Park" time="2h" body="Should Submit stay disabled…" meta="Ready to submit · 1 reply" selected />`,
          `<CommentRow name="Ana Ruiz" time="Yesterday" body="What if the receipt amount…" meta="Reply with receipt · 3 replies" />`,
        ].join("\n")}
      >
        <Playground.Item caption="selected · default" className="w-72 max-w-full">
          <div className="flex w-full flex-col">
            <CommentRow name="Jonah Park" time="2h" body="Should Submit stay disabled, or show what's missing on click?" meta="Ready to submit · 1 reply" selected />
            <CommentRow name="Ana Ruiz" time="Yesterday" body="What if the receipt amount doesn't match the expense?" meta="Reply with receipt · 3 replies" />
          </div>
        </Playground.Item>
      </Playground>
    </div>
  );
}

// ---- Frame ----------------------------------------------------------------------------

/** A page of a mock prototype, drawn small: a top bar, a title, a few lines and a button. */
function FramePage({ title, lines = 3 }: { title: string; lines?: number }) {
  return (
    <div className="flex size-full flex-col gap-2 bg-primary p-3" aria-hidden>
      <span className="flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-muted" />
        <span className="h-1.5 w-1/4 rounded-xs bg-muted" />
      </span>
      <span className="text-label-10-medium text-primary">{title}</span>
      {["w-4/5", "w-3/5", "w-2/3", "w-1/2"].slice(0, lines).map((w) => (
        <span key={w} className={cn("h-1.5 rounded-xs bg-tertiary", w)} />
      ))}
      <span className="mt-auto h-4 w-1/4 self-end rounded-xs bg-inverse-primary" />
    </div>
  );
}

const COMPOSER_SIZE = { width: 480, height: 280 };
const COMPOSER_STATES = [
  { id: "empty", title: "Empty" },
  { id: "typing", title: "Typing" },
  { id: "sending", title: "Sending" },
] as const;

/** A drawn composer, for a frame that shows one component on its own: a box to type in, with a send button. */
function FrameComposer({ state }: { state: (typeof COMPOSER_STATES)[number]["id"] }) {
  return (
    <div className="flex size-full items-end bg-secondary p-[5%]" aria-hidden>
      <div className="flex w-full flex-col gap-2 rounded-md bg-primary p-3 material-flat">
        {state === "empty" ? (
          <span className="h-1.5 w-2/5 rounded-xs bg-muted" />
        ) : (
          <>
            <span className="h-1.5 w-4/5 rounded-xs bg-tertiary" />
            <span className="h-1.5 w-1/2 rounded-xs bg-tertiary" />
          </>
        )}
        <span className="flex items-center justify-between">
          <span className="size-3 rounded-xs bg-muted" />
          <span className={cn("size-4 rounded-full", state === "empty" ? "bg-muted" : state === "sending" ? "bg-tertiary" : "bg-inverse-primary")} />
        </span>
      </div>
    </div>
  );
}

/** How to play: full screen first, as the cta; the canvas under it, quieter. */
function FramePlayButtons({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("flex flex-col items-stretch gap-1.5", className)}>
      <Button size="sm" variant="cta" icon={<Play weight="fill" />}>
        {label}
      </Button>
      <Button size="sm">Play on canvas</Button>
    </span>
  );
}

/** A prototype's cover while it's asleep, in the middle of its screen. */
function FramePlay() {
  return (
    <span className="absolute inset-0 flex items-center justify-center">
      <FramePlayButtons label="Play" />
    </span>
  );
}

/** A step's hover actions, at the screen's bottom right. Shown on hover and keyboard focus, or always. */
function FramePlayFromHere({ shown = false }: { shown?: boolean }) {
  return (
    <FramePlayButtons
      label="Play from here"
      className={cn("absolute right-2 bottom-2 transition", shown ? "opacity-100" : "opacity-0 group-hover:opacity-100 has-focus-visible:opacity-100")}
    />
  );
}

const PLAY_BUTTONS_CODE = [
  `<span className="flex flex-col items-stretch gap-1.5">`,
  `  <Button size="sm" variant="cta" icon={<Play weight="fill" />}>Play</Button>`,
  `  <Button size="sm">Play on canvas</Button>`,
  `</span>`,
];

const FRAME_WIDTHS = [
  { width: "1280", name: "Laptop" },
  { width: "1440", name: "Desktop" },
  { width: "1920", name: "Wide screen" },
];

/** A frame's width and theme: a menu of widths and a dark theme toggle. */
function FrameViewControls() {
  const [width, setWidth] = useState("1440");
  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <Button size="xs" variant="ghost" iconEnd={<CaretDown />} aria-label={`Width ${width}`} className="tabular-nums">
              {width}
            </Button>
          }
        />
        <MenuPopup>
          <MenuRadioGroup value={width} onValueChange={(next: string) => setWidth(next)}>
            <MenuGroupLabel>Width</MenuGroupLabel>
            {FRAME_WIDTHS.map((w) => (
              <MenuRadioItem key={w.width} value={w.width} meta={w.name}>
                {w.width}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuPopup>
      </Menu>
      <IconButton size="xs" icon={<Moon />} label="Dark theme" defaultPressed={false} />
    </>
  );
}

/** A playing prototype's buttons, for its label: its width and theme, Restart, Full screen and Stop. */
function PlayingActions() {
  return (
    <>
      <FrameViewControls />
      <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Restart" />
      <IconButton size="xs" icon={<CornersOut />} label="Full screen" />
      <IconButton size="xs" icon={<Stop weight="fill" />} label="Stop" />
    </>
  );
}

/** An awake step's buttons, for its caption: its width and theme, and Reset. */
function StepActions() {
  return (
    <>
      <FrameViewControls />
      <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Reset" />
    </>
  );
}

const STEP_ACTIONS_CODE = [
  `<CanvasFrameCaption`,
  `  index={3}`,
  `  actions={`,
  `    <>`,
  `      <Menu>…</Menu>`,
  `      <IconButton size="xs" icon={<Moon />} label="Dark theme" pressed={dark} onPressedChange={setDark} />`,
  `      <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Reset" />`,
  `    </>`,
  `  }`,
  `>`,
  `  Review`,
  `</CanvasFrameCaption>`,
];

/** A mock page at a window's size, for the full screen example: a top bar, a title, a few lines and a button. */
function FullScreenPage({ title = "Add a photo", size = "Medium" }: { title?: string; size?: string }) {
  return (
    <div className="flex size-full flex-col bg-primary" aria-hidden>
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-divider-secondary px-6">
        <span className="size-6 rounded-full bg-muted" />
        <span className="h-2.5 w-32 rounded-xs bg-muted" />
      </div>
      <div className="flex w-full max-w-180 flex-col gap-4 self-center p-10">
        <span className={cn(size === "Small" ? "text-heading-18-semibold" : "text-heading-24-semibold", "text-primary")}>{title}</span>
        {["w-4/5", "w-3/5", "w-2/3"].map((w) => (
          <span key={w} className={cn("h-2.5 rounded-xs bg-tertiary", w)} />
        ))}
        <span className={cn("mt-6 self-end rounded-sm bg-inverse-primary", size === "Small" ? "h-7 w-24" : "h-9 w-32")} />
      </div>
    </div>
  );
}

const FULL_SCREEN_CONTROLS: CanvasSpecControl[] = [
  { prop: "size", group: "Look", control: control.enum(["Small", "Medium"], { label: "Size", default: "Medium" }) },
  { prop: "title", group: "Content", control: control.text("Add a photo", { label: "Title" }) },
];

/** A frame full screen, from a button: the page fills the window, its controls in a pill people move to the top or bottom. */
function FrameFullScreenDemo({ panel = false }: { panel?: boolean }) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"top" | "bottom">("bottom");
  // The component's settings, which the panel changes and the page shows.
  const [values, setValues] = useState(() => canvasSpecDefaults(FULL_SCREEN_CONTROLS));
  return (
    <>
      <Button icon={<CornersOut />} onClick={() => setOpen(true)}>
        {panel ? "Open with settings" : "Play full screen"}
      </Button>
      <CanvasFrameFullScreen
        open={open}
        onOpenChange={setOpen}
        title="Prototype, full screen"
        placement={placement}
        onPlacementChange={setPlacement}
        panel={panel ? <CanvasSpecSettings controls={FULL_SCREEN_CONTROLS} values={values} onValueChange={(prop, value) => setValues((all) => ({ ...all, [prop]: value }))} /> : undefined}
        actions={
          <>
            <Button variant="ghost" size="sm" icon={<FlowArrow />}>
              Submit a receipt
            </Button>
            <CanvasFrameFullScreenDivider />
            <IconButton size="sm" icon={<Moon />} label="Dark theme" defaultPressed={false} />
            <IconButton size="sm" icon={<ArrowCounterClockwise />} label="Restart" />
          </>
        }
      >
        <FullScreenPage title={String(values.title)} size={String(values.size)} />
      </CanvasFrameFullScreen>
    </>
  );
}

const PLAYING_ACTIONS_CODE = [
  `<CanvasFrameLabel`,
  `  icon={<MonitorPlay />}`,
  `  title="Prototype"`,
  `  actions={`,
  `    <>`,
  `      <Menu>`,
  `        <MenuTrigger render={<Button size="xs" variant="ghost" iconEnd={<CaretDown />} aria-label="Width 1440">1440</Button>} />`,
  `        <MenuPopup>…</MenuPopup>`,
  `      </Menu>`,
  `      <IconButton size="xs" icon={<Moon />} label="Dark theme" pressed={dark} onPressedChange={setDark} />`,
  `      <IconButton size="xs" icon={<ArrowCounterClockwise />} label="Restart" />`,
  `      <IconButton size="xs" icon={<CornersOut />} label="Full screen" />`,
  `      <IconButton size="xs" icon={<Stop weight="fill" />} label="Stop" />`,
  `    </>`,
  `  }`,
  `/>`,
];

const RECEIPT_STEPS = ["Start", "Add a photo", "Review", "Submitted"];

function FrameSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-prototype"
        title="Prototype"
        description="A topic's prototype, labelled above. Asleep it shows its first step and says which build it is. Over it, Play opens it full screen, and Play on canvas, quieter, runs it in place. Playing on the canvas, it has a blue ring; its label takes a chip of buttons on the right, for its width, a dark theme, Restart, Full screen and Stop, and its caption says where it's got to."
        code={[
          `<CanvasFrame className="w-64">`,
          `  <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" actions={playing ? actions : null} />`,
          `  <CanvasFrameScreen awake={playing}>`,
          `    {page}`,
          `    {playing ? null : (`,
          ...PLAY_BUTTONS_CODE.map((line) => `      ${line}`),
          `    )}`,
          `  </CanvasFrameScreen>`,
          `  {playing ? (`,
          `    <CanvasFrameCaption live meta="Add a photo">Playing</CanvasFrameCaption>`,
          `  ) : (`,
          `    <CanvasFrameCaption meta="Live build · draft v2" />`,
          `  )}`,
          `</CanvasFrame>`,
          ``,
          ...PLAYING_ACTIONS_CODE,
        ].join("\n")}
      >
        <Playground.Item caption="asleep">
          <CanvasFrame className="w-64">
            <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" />
            <CanvasFrameScreen>
              <FramePage title="Expenses" />
              <FramePlay />
            </CanvasFrameScreen>
            <CanvasFrameCaption meta="Live build · draft v2" className="h-6" />
          </CanvasFrame>
        </Playground.Item>
        <Playground.Item caption="playing">
          <CanvasFrame className="w-64">
            <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" actions={<PlayingActions />} />
            <CanvasFrameScreen awake>
              <FramePage title="Add a photo" lines={2} />
            </CanvasFrameScreen>
            <CanvasFrameCaption live meta="Add a photo" className="h-6">
              Playing
            </CanvasFrameCaption>
          </CanvasFrame>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-steps"
        title="Steps"
        description="A flow's label on its own, then a frame per step, numbered from 1. While the prototype plays, the step it's on swaps its number for a play mark. On hover, a step's buttons show at its bottom right: Play from here, full screen, and Play on canvas under it."
        code={[
          `<CanvasFrameLabel icon={<FlowArrow />} title="Submit a receipt" meta="4 steps" />`,
          `<CanvasFrame className="group w-64">`,
          `  <CanvasFrameScreen>`,
          `    {page}`,
          `    <span className="absolute right-2 bottom-2 flex flex-col items-stretch gap-1.5 opacity-0 group-hover:opacity-100 has-focus-visible:opacity-100">`,
          `      <Button size="sm" variant="cta" icon={<Play weight="fill" />}>Play from here</Button>`,
          `      <Button size="sm">Play on canvas</Button>`,
          `    </span>`,
          `  </CanvasFrameScreen>`,
          `  <CanvasFrameCaption index={2} current>Add a photo</CanvasFrameCaption>`,
          `</CanvasFrame>`,
        ].join("\n")}
      >
        <div className="flex flex-col gap-2">
          <CanvasFrameLabel icon={<FlowArrow />} title="Submit a receipt" meta="4 steps" />
          <div className="flex flex-wrap gap-8">
            {RECEIPT_STEPS.slice(0, 3).map((step, i) => (
              <Playground.Item key={step} caption={i === 1 ? "current" : i === 2 ? "hover" : "step"}>
                <CanvasFrame className="group w-64">
                  <CanvasFrameScreen>
                    <FramePage title={step} lines={3 - i} />
                    <FramePlayFromHere shown={i === 2} />
                  </CanvasFrameScreen>
                  <CanvasFrameCaption index={i + 1} current={i === 1} className="h-4">
                    {step}
                  </CanvasFrameCaption>
                </CanvasFrame>
              </Playground.Item>
            ))}
          </div>
        </div>
      </Playground>
      <Playground
        id="example-states"
        title="States"
        description="Asleep, a still picture. Selected with the select tool, or awake and running: a blue ring. Loading: a pulsing placeholder until the page says it's ready, which is also what a page that can't load keeps showing while the canvas says why."
        code={[`<CanvasFrameScreen>{page}</CanvasFrameScreen>`, `<CanvasFrameScreen selected>{page}</CanvasFrameScreen>`, `<CanvasFrameScreen awake>{page}</CanvasFrameScreen>`, `<CanvasFrameScreen loading />`].join("\n")}
      >
        {(["asleep", "selected", "awake", "loading"] as const).map((state) => (
          <Playground.Item key={state} caption={state}>
            <CanvasFrame className="w-64">
              <CanvasFrameScreen selected={state === "selected"} awake={state === "awake"} loading={state === "loading"}>
                <FramePage title="Review" />
              </CanvasFrameScreen>
              <CanvasFrameCaption index={3} className="h-4">
                Review
              </CanvasFrameCaption>
            </CanvasFrame>
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-captions"
        title="Captions"
        description="A step's number and title. While it's awake, its buttons in a chip at the end, like the label's: its width, a dark theme and Reset, since a step has no label to hold them. A playing prototype's dot, the word Playing and where it's got to. Or quiet words alone, like the build a sleeping prototype shows."
        code={[
          `<CanvasFrameCaption index={3}>Review</CanvasFrameCaption>`,
          ...STEP_ACTIONS_CODE,
          `<CanvasFrameCaption live meta="Review">Playing</CanvasFrameCaption>`,
          `<CanvasFrameCaption meta="Live build · v1" />`,
        ].join("\n")}
      >
        <Playground.Item caption="step number" className="w-64">
          <CanvasFrameCaption index={3} className="h-6 w-full">
            Review
          </CanvasFrameCaption>
        </Playground.Item>
        <Playground.Item caption="actions" className="w-64">
          <CanvasFrameCaption index={3} actions={<StepActions />} className="h-6 w-full">
            Review
          </CanvasFrameCaption>
        </Playground.Item>
        <Playground.Item caption="playing" className="w-64">
          <CanvasFrameCaption live meta="Review" className="h-6 w-full">
            Playing
          </CanvasFrameCaption>
        </Playground.Item>
        <Playground.Item caption="quiet words only" className="w-64">
          <CanvasFrameCaption meta="Live build · v1" className="h-6 w-full" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-labels"
        title="Labels"
        description="An icon for the kind of section, its title and a quiet count. A prototype's label sits on its frame; a flow's sits on its own above the row. With actions, the label spans the frame, its buttons in a chip of their own on the right. A long title truncates, in a label and in a caption."
        code={[
          `<CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" />`,
          `<CanvasFrameLabel icon={<FlowArrow />} title="Submit a receipt" meta="4 steps" />`,
          `<CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" actions={…} />`,
        ].join("\n")}
      >
        <Playground.Item caption="prototype">
          <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" />
        </Playground.Item>
        <Playground.Item caption="flow, with a count">
          <CanvasFrameLabel icon={<FlowArrow />} title="Submit a receipt" meta="4 steps" />
        </Playground.Item>
        <Playground.Item caption="with actions" className="w-64">
          <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" actions={<PlayingActions />} className="w-full" />
        </Playground.Item>
        <Playground.Item caption="long titles" className="w-48">
          <div className="flex w-full flex-col gap-2">
            <CanvasFrameLabel icon={<FlowArrow />} title="Submit a receipt from a forwarded email" meta="6 steps" />
            <CanvasFrameCaption index={4} className="h-4">
              Match the receipt to an expense from last month
            </CanvasFrameCaption>
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-component"
        title="Component"
        description="A proposed component on its own, at its own size: here a composer, 480 by 280. Its playground first, labelled with a cube, where it runs; then its states in a row, each captioned, like a prototype and its flows."
        code={[
          `<CanvasFrame className="w-120">`,
          `  <CanvasFrameLabel icon={<Cube />} title="Playground" />`,
          `  <CanvasFrameScreen size={{ width: 480, height: 280 }}>{composer}</CanvasFrameScreen>`,
          `  <CanvasFrameCaption meta="Composer · proposed" />`,
          `</CanvasFrame>`,
          ``,
          `<CanvasFrameLabel icon={<FlowArrow />} title="States" meta="3 states" />`,
          `<CanvasFrame className="w-60">`,
          `  <CanvasFrameScreen size={{ width: 480, height: 280 }}>{empty}</CanvasFrameScreen>`,
          `  <CanvasFrameCaption index={1}>Empty</CanvasFrameCaption>`,
          `</CanvasFrame>`,
          `…`,
        ].join("\n")}
      >
        <div className="flex flex-col gap-8">
          <Playground.Item caption="playground">
            <CanvasFrame className="w-120 max-w-full">
              <CanvasFrameLabel icon={<Cube />} title="Playground" />
              <CanvasFrameScreen size={COMPOSER_SIZE}>
                <FrameComposer state="typing" />
              </CanvasFrameScreen>
              <CanvasFrameCaption meta="Composer · proposed" className="h-6" />
            </CanvasFrame>
          </Playground.Item>
          <div className="flex flex-col gap-2">
            <CanvasFrameLabel icon={<FlowArrow />} title="States" meta="3 states" />
            <div className="flex flex-wrap gap-8">
              {COMPOSER_STATES.map((state, i) => (
                <Playground.Item key={state.id} caption={state.id}>
                  <CanvasFrame className="w-60">
                    <CanvasFrameScreen size={COMPOSER_SIZE}>
                      <FrameComposer state={state.id} />
                    </CanvasFrameScreen>
                    <CanvasFrameCaption index={i + 1} className="h-4">
                      {state.title}
                    </CanvasFrameCaption>
                  </CanvasFrame>
                </Playground.Item>
              ))}
            </div>
          </div>
        </div>
      </Playground>
      <Playground
        id="example-component-tree"
        title="Component tree"
        description="A components page as a tree of a component's parts: the whole component first, then the parts it's made of to its right. Each part is a panel with its heading, playground and states inside; its heading is its path, and the whole component's is its name alone. A part that restyles a system component says which, after its title."
        code={[
          `<CanvasGroup>`,
          `  <CanvasTopic path={[]} title="Chat" note="The whole chat panel." />`,
          `  <CanvasFrame className="w-60">…</CanvasFrame>`,
          `</CanvasGroup>`,
          ``,
          `<CanvasGroup>`,
          `  <CanvasTopic path={["Chat"]} title="Composer" note="Where you write to Twin." base={<Link href="…/textarea">Textarea</Link>} />`,
          `  <CanvasFrame className="w-60">…</CanvasFrame>`,
          `</CanvasGroup>`,
          ``,
          `<CanvasConnector from={chat.right} to={composer.left} />`,
        ].join("\n")}
      >
        <Playground.Item caption="the whole component, a connector, then a part">
          {/* The panels stretch to one height, so the connector runs level from middle to middle. */}
          <div className="relative flex gap-12">
            <svg aria-hidden width={48} height={12} className="pointer-events-none absolute top-1/2 -translate-y-1/2 overflow-visible" style={{ left: TREE_PANEL }}>
              <CanvasConnector from={{ x: 0, y: 6 }} to={{ x: 48, y: 6 }} />
            </svg>
            <CanvasGroup className="flex w-72 shrink-0 flex-col gap-5">
              <CanvasTopic path={[]} title="Chat" note="The whole chat panel: header, conversation and composer." />
              <CanvasFrame className="w-60">
                <CanvasFrameLabel icon={<Cube />} title="Playground" />
                <CanvasFrameScreen size={COMPOSER_SIZE}>
                  <FrameComposer state="typing" />
                </CanvasFrameScreen>
              </CanvasFrame>
            </CanvasGroup>
            <CanvasGroup className="flex w-80 shrink-0 flex-col gap-5">
              <CanvasTopic path={["Chat"]} title="Composer" note="Where you write to Twin." base="Textarea" />
              <CanvasFrame className="w-60">
                <CanvasFrameLabel icon={<Cube />} title="Playground" />
                <CanvasFrameScreen size={COMPOSER_SIZE}>
                  <FrameComposer state="empty" />
                </CanvasFrameScreen>
              </CanvasFrame>
            </CanvasGroup>
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-directions"
        title="Directions"
        description="Two ways of solving the same thing, a row each: its letter, its title and what's different about it, then its own Prototype and flow. Directions are alternatives to one another; separate flows are different journeys."
        code={[
          `<div className="flex items-start gap-8">`,
          `  <CanvasDirection mark="A" title="Bottom right" note="Strip and panel in the page's bottom right." className="w-44" />`,
          `  <CanvasFrame className="w-40">…</CanvasFrame>`,
          `</div>`,
          ``,
          `<Layer icon={<CanvasDirectionMark size="sm">A</CanvasDirectionMark>} title="Bottom right" count={3} />`,
        ].join("\n")}
      >
        <div className="flex flex-col gap-8">
          {[
            { mark: "A", title: "Bottom right", note: "Strip and panel in the page's bottom right. Docking puts the panel on the right." },
            { mark: "B", title: "Bottom left", note: "The same strip, just right of the sidebar. Docking puts the panel on the left." },
          ].map((d) => (
            <Playground.Item key={d.mark} caption={`direction ${d.mark}`}>
              <div className="flex items-start gap-8">
                <CanvasDirection mark={d.mark} title={d.title} note={d.note} className="w-44" />
                <CanvasFrame className="w-40">
                  <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" />
                  <CanvasFrameScreen />
                </CanvasFrame>
              </div>
            </Playground.Item>
          ))}
          <Playground.Item caption="mark sizes">
            <div className="flex items-center gap-3">
              <CanvasDirectionMark>A</CanvasDirectionMark>
              <CanvasDirectionMark size="sm">B</CanvasDirectionMark>
            </div>
          </Playground.Item>
        </div>
      </Playground>
      <Playground
        id="example-variants"
        title="Variants"
        description="A whole component in rival versions, only one of which survives the pick: a lane each, lettered A, B, C one under another, with its own complete tree to its right. A rail joins one component's letters; the last letter has none."
        code={[
          `<CanvasDirection mark="A" title="Default" note="The full panel." rail={120} />`,
          `<CanvasDirection mark="B" title="Muted" note="Grey composer and outlines." rail={120} />`,
          `<CanvasDirection mark="C" title="Straight to a person" note="No Twin, Rosa only." />`,
        ].join("\n")}
      >
        <Playground.Item caption="three variants, joined by a rail">
          <div className="flex w-56 flex-col">
            {VARIANTS.map((v, i) => (
              <CanvasDirection key={v.mark} mark={v.mark} title={v.title} note={v.note} rail={i < VARIANTS.length - 1 ? VARIANT_GAP : undefined} style={{ height: VARIANT_GAP }} />
            ))}
          </div>
        </Playground.Item>
      </Playground>
      <ConnectorPlayground />
      <Playground
        id="example-full-screen"
        title="Full screen"
        description="The main way to play a prototype: its page fills the window at its real size, as it runs in a browser, with nothing of the canvas around it. A small pill at the bottom holds a dark theme, Restart and Exit. The window is its width. Escape or Exit leaves."
        code={[
          `<CanvasFrameFullScreen`,
          `  open={open}`,
          `  onOpenChange={setOpen}`,
          `  title="Prototype, full screen"`,
          `  actions={`,
          `    <>`,
          `      <IconButton size="sm" icon={<Moon />} label="Dark theme" pressed={dark} onPressedChange={setDark} />`,
          `      <IconButton size="sm" icon={<ArrowCounterClockwise />} label="Restart" />`,
          `    </>`,
          `  }`,
          `>`,
          `  {page}`,
          `</CanvasFrameFullScreen>`,
        ].join("\n")}
      >
        <Playground.Item caption="opens from Play">
          <FrameFullScreenDemo />
        </Playground.Item>
        <Playground.Item caption="panel, a component's settings">
          <FrameFullScreenDemo panel />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-overlay"
        title="Comment pins"
        description="Pins go in the screen's overlay, at their spot on the page. The page is clipped to the screen's corners; the overlay isn't, so an open thread's popup can reach past the edge."
        code={[
          `<CanvasFrameScreen`,
          `  overlay={`,
          `    <span className="absolute size-0" style={{ left: "62%", top: "40%" }}>`,
          `      <CommentPin name="Jonah Park" label="Jonah Park's comment" className="pointer-events-auto absolute bottom-0 left-0" />`,
          `    </span>`,
          `  }`,
          `>`,
          `  {page}`,
          `</CanvasFrameScreen>`,
        ].join("\n")}
      >
        <Playground.Item caption="pins · open thread" className="w-160 max-w-full">
          <CanvasFrame className="w-64">
            <CanvasFrameScreen
              overlay={
                <>
                  <span className="absolute size-0" style={{ left: "30%", top: "62%" }}>
                    <CommentPin name="Maya Chen" label="Maya Chen's comment" className="pointer-events-auto absolute bottom-0 left-0" />
                  </span>
                  <span className="absolute size-0" style={{ left: "62%", top: "40%" }}>
                    <CommentPin name="Jonah Park" label="Jonah Park's comment, open" state="open" className="pointer-events-auto absolute bottom-0 left-0" />
                    <span className="pointer-events-auto absolute -top-6 left-8">
                      <CommentPopup aria-label="Jonah Park's thread on Review" title="Review">
                        <Comment name="Jonah Park" time="2h" lead>
                          The total reads small here.
                        </Comment>
                      </CommentPopup>
                    </span>
                  </span>
                </>
              }
            >
              <FramePage title="Review" />
            </CanvasFrameScreen>
            <CanvasFrameCaption index={3} className="h-4">
              Review
            </CanvasFrameCaption>
          </CanvasFrame>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** A tree panel's width in the Component tree example, w-72: a 240px frame and 24px padding each side. */
const TREE_PANEL = 288;

const VARIANTS = [
  { mark: "A", title: "Default", note: "The full panel: header, conversation and composer." },
  { mark: "B", title: "Muted", note: "Grey composer and outlines." },
  { mark: "C", title: "Straight to a person", note: "No Twin: Rosa answers." },
];
/** From one variant's letter to the next, in the Variants example. */
const VARIANT_GAP = 96;

const CONNECTOR_CASES = [
  { caption: "strong, a step down", tone: "strong", to: 72 },
  { caption: "strong, level", tone: "strong", to: 24 },
  { caption: "muted, a step up", tone: "muted", to: 8 },
] as const;

/** Connectors between two small panels, as on the board: from the right edge of one to the left edge of the next. */
function ConnectorPlayground() {
  return (
    <Playground
      id="example-connectors"
      title="Connectors"
      description="A line from one thing on the board to the next: a dot where it leaves, a rounded step halfway when the ends aren't level, a head where it arrives. Strong for the line people follow, muted for the others. Draw it in an svg, or as a React Flow edge."
      code={[`<svg>`, `  <CanvasConnector from={{ x: 64, y: 24 }} to={{ x: 160, y: 72 }} />`, `  <CanvasConnector from={…} to={…} tone="muted" />`, `</svg>`].join("\n")}
    >
      {CONNECTOR_CASES.map((c) => (
        <Playground.Item key={c.caption} caption={c.caption}>
          <div className="relative h-24 w-56">
            <CanvasGroup className="absolute top-2 left-0 h-11 w-16 p-0" />
            <CanvasGroup className="absolute left-40 h-11 w-16 p-0" style={{ top: c.to - 22 + 8 }} />
            <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
              <CanvasConnector from={{ x: 64, y: 32 }} to={{ x: 160, y: c.to + 8 }} tone={c.tone} />
            </svg>
          </div>
        </Playground.Item>
      ))}
    </Playground>
  );
}

const FRAME_CONTROLS = {
  state: control.enum(["asleep", "selected", "awake"]),
  loading: control.boolean(),
  label: control.boolean({ default: true }),
  caption: control.enum(["step", "current", "playing", "build"], { default: "step" }),
  actions: control.boolean(),
  title: control.text("Add a photo", { label: "Title" }),
};

function FramePlayground() {
  return (
    <Playground
      title="Canvas frame"
      controls={FRAME_CONTROLS}
      code={(p) => {
        const screen = `<CanvasFrameScreen${p.state === "asleep" ? "" : ` ${p.state}`}${p.loading ? " loading" : ""}>{page}</CanvasFrameScreen>`;
        // Actions go in the label when there is one; a step, without one, keeps its width, theme and Reset in its caption.
        const labelActions = p.actions && p.label ? " actions={…}" : "";
        const captionActions = p.actions && !p.label ? ` actions={…}` : "";
        const caption =
          p.caption === "playing"
            ? `<CanvasFrameCaption live meta="${p.title}"${captionActions}>Playing</CanvasFrameCaption>`
            : p.caption === "build"
              ? `<CanvasFrameCaption meta="Live build · draft v2"${captionActions} />`
              : `<CanvasFrameCaption index={2}${p.caption === "current" ? " current" : ""}${captionActions}>${p.title}</CanvasFrameCaption>`;
        return [
          `<CanvasFrame className="w-64">`,
          ...(p.label ? [`  <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype"${labelActions} />`] : []),
          `  ${screen}`,
          `  ${caption}`,
          `</CanvasFrame>`,
        ].join("\n");
      }}
    >
      {(p) => {
        const reset = p.actions && !p.label ? <StepActions /> : undefined;
        return (
          <CanvasFrame className="w-64">
            {p.label ? <CanvasFrameLabel icon={<MonitorPlay />} title="Prototype" actions={p.actions ? <PlayingActions /> : null} /> : null}
            <CanvasFrameScreen selected={p.state === "selected"} awake={p.state === "awake"} loading={p.loading}>
              <FramePage title={p.title || "Untitled"} />
            </CanvasFrameScreen>
            {p.caption === "playing" ? (
              <CanvasFrameCaption live meta={p.title} actions={reset} className="h-6">
                Playing
              </CanvasFrameCaption>
            ) : p.caption === "build" ? (
              <CanvasFrameCaption meta="Live build · draft v2" actions={reset} className="h-6" />
            ) : (
              <CanvasFrameCaption index={2} current={p.caption === "current"} actions={reset} className="h-6">
                {p.title}
              </CanvasFrameCaption>
            )}
          </CanvasFrame>
        );
      }}
    </Playground>
  );
}

// ---- Layers ---------------------------------------------------------------------------

/** A canvas's left panel, for Layers to sit in. */
function LayersPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("flex w-72 flex-col rounded-md bg-primary p-3 text-primary material-medium", className)}>{children}</div>;
}

const LAYER_FLOWS = [
  { id: "submit", title: "Submit a receipt", steps: ["Start", "Add a photo", "Review", "Submitted"] },
  { id: "rejected", title: "A rejected receipt", steps: ["Notice", "Fix and resend"] },
];
const LAYERS_OPEN = ["receipts", "submit", "rejected", "review", "queue"];

/** The receipts canvas's layers: two topics, a prototype each, three flows. `short` leaves out Review's flow. */
function ReceiptLayers({
  onAction,
  flowTitle = "Submit a receipt",
  counts = true,
  icons = true,
  short = false,
}: {
  onAction?: (title: string) => void;
  flowTitle?: string;
  counts?: boolean;
  icons?: boolean;
  short?: boolean;
}) {
  const act = (title: string) => (onAction ? () => onAction(title) : undefined);
  return (
    <>
      <Layer id="receipts" title="Receipts" icon={icons ? <Rows /> : undefined} onAction={act("Receipts")}>
        <Layer id="prototype" title="Prototype" icon={icons ? <MonitorPlay /> : undefined} onAction={act("Prototype")} />
        {LAYER_FLOWS.map((flow) => {
          const title = flow.id === "submit" ? flowTitle || "Untitled" : flow.title;
          return (
            <Layer key={flow.id} id={flow.id} title={title} icon={icons ? <FlowArrow /> : undefined} count={counts ? flow.steps.length : undefined} onAction={act(title)}>
              {flow.steps.map((step, i) => (
                <Layer key={step} id={`${flow.id}/${step}`} index={i + 1} title={step} onAction={act(step)} />
              ))}
            </Layer>
          );
        })}
      </Layer>
      <Layer id="review" title="Review" icon={icons ? <Rows /> : undefined} onAction={act("Review")}>
        {short ? (
          <Layer id="review/prototype" title="Prototype" icon={icons ? <MonitorPlay /> : undefined} onAction={act("Review's prototype")} />
        ) : (
          <Layer id="queue" title="Review queue" icon={icons ? <FlowArrow /> : undefined} count={counts ? 2 : undefined} onAction={act("Review queue")}>
            <Layer id="queue/Queue" index={1} title="Queue" onAction={act("Queue")} />
            <Layer id="queue/Receipt" index={2} title="Receipt" onAction={act("Receipt")} />
          </Layer>
        )}
      </Layer>
    </>
  );
}

function LayersSpecimen() {
  const [zoomed, setZoomed] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-canvas"
        title="Canvas"
        description="A canvas's layers: its topics, each topic's prototype and flows, and each flow's steps. A click or Enter zooms the board to the row. Tab into it once, then use the arrow keys."
        code={[
          `<Layers foldable={parents} expandedKeys={open} onExpandedChange={setOpen}>`,
          `  <Layer id="receipts" icon={<Rows />} title="Receipts" onAction={() => zoom("receipts")}>`,
          `    <Layer id="prototype" icon={<MonitorPlay />} title="Prototype" onAction={…} />`,
          `    <Layer id="submit" icon={<FlowArrow />} title="Submit a receipt" count={4} onAction={…}>`,
          `      <Layer id="submit/start" index={1} title="Start" onAction={…} />`,
          `      …`,
          `    </Layer>`,
          `  </Layer>`,
          `</Layers>`,
        ].join("\n")}
      >
        <Playground.Item caption={zoomed ? `zoomed to ${zoomed}` : "click a row, or Tab in"}>
          <LayersPanel>
            <Layers foldable={LAYERS_OPEN} defaultExpandedKeys={LAYERS_OPEN}>
              <ReceiptLayers onAction={setZoomed} short />
            </Layers>
          </LayersPanel>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-levels"
        title="Levels"
        description="Topics at the top, in medium. Each level sits 16px further in, and a row without a caret keeps its space, so icons line up. A flow whose steps haven't shown up yet has no caret and no count."
        code={[
          `<Layers foldable={["approvals", "approve"]} defaultExpandedKeys={["approvals", "approve"]}>`,
          `  <Layer id="approvals" icon={<Rows />} title="Approvals">`,
          `    <Layer id="prototype" icon={<MonitorPlay />} title="Prototype" />`,
          `    <Layer id="approve" icon={<FlowArrow />} title="Approve a receipt" count={2}>`,
          `      <Layer id="approve/open" index={1} title="Open it" />`,
          `      <Layer id="approve/approve" index={2} title="Approve" />`,
          `    </Layer>`,
          `    <Layer id="reject" icon={<FlowArrow />} title="Reject a receipt" />`,
          `  </Layer>`,
          `</Layers>`,
        ].join("\n")}
      >
        <LayersPanel>
          <Layers foldable={["approvals", "approve"]} defaultExpandedKeys={["approvals", "approve"]}>
            <Layer id="approvals" icon={<Rows />} title="Approvals">
              <Layer id="prototype" icon={<MonitorPlay />} title="Prototype" />
              <Layer id="approve" icon={<FlowArrow />} title="Approve a receipt" count={2}>
                <Layer id="approve/open" index={1} title="Open it" />
                <Layer id="approve/approve" index={2} title="Approve" />
              </Layer>
              <Layer id="reject" icon={<FlowArrow />} title="Reject a receipt" />
            </Layer>
          </Layers>
        </LayersPanel>
      </Playground>
      <Playground
        id="example-folded"
        title="Folded"
        description="Rows that hold rows fold with their caret, or with Left; Right opens them again. Here Review and one flow start folded."
        code={[`<Layers foldable={parents} defaultExpandedKeys={["receipts", "submit"]}>`, `  …`, `</Layers>`].join("\n")}
      >
        <LayersPanel>
          <Layers foldable={LAYERS_OPEN} defaultExpandedKeys={["receipts", "submit"]}>
            <ReceiptLayers />
          </Layers>
        </LayersPanel>
      </Playground>
      <Playground
        id="example-long"
        title="Long titles"
        description="A title takes the rest of the row and truncates; the count stays."
        code={[`<Layer id="submit" icon={<FlowArrow />} title="Submit a receipt from the phone, with a photo and a note" count={4} />`].join("\n")}
      >
        <LayersPanel className="w-56">
          <Layers foldable={["receipts"]} defaultExpandedKeys={["receipts"]}>
            <Layer id="receipts" icon={<Rows />} title="Receipts and the expenses they belong to">
              <Layer id="submit" icon={<FlowArrow />} title="Submit a receipt from the phone, with a photo and a note" count={4} />
              <Layer id="rejected" icon={<FlowArrow />} title="A receipt finance sends back" count={12} />
            </Layer>
          </Layers>
        </LayersPanel>
      </Playground>
    </div>
  );
}

const LAYERS_CONTROLS = {
  folded: control.boolean(),
  icons: control.boolean({ default: true }),
  counts: control.boolean({ default: true }),
  toggle: control.boolean({ default: true, label: "Collapse and expand all" }),
  title: control.text("Submit a receipt", { label: "Flow title" }),
};

function LayersPlayground() {
  return (
    <Playground
      title="Layers"
      controls={LAYERS_CONTROLS}
      code={(p) => {
        const open = p.folded ? `["receipts"]` : `["receipts", "submit", "rejected", "review", "queue"]`;
        const icon = (name: string) => (p.icons ? ` icon={<${name} />}` : "");
        return [
          `<Layers${p.toggle ? ` foldable={["receipts", "submit", "rejected", "review", "queue"]}` : ""} defaultExpandedKeys={${open}}>`,
          `  <Layer id="receipts"${icon("Rows")} title="Receipts">`,
          `    <Layer id="prototype"${icon("MonitorPlay")} title="Prototype" />`,
          `    <Layer id="submit"${icon("FlowArrow")} title="${p.title}"${p.counts ? " count={4}" : ""}>`,
          `      <Layer id="submit/start" index={1} title="Start" />`,
          `      …`,
          `    </Layer>`,
          `  </Layer>`,
          `</Layers>`,
        ].join("\n");
      }}
    >
      {(p) => (
        <LayersPanel>
          {/* Keyed, so turning Folded on and off starts the tree over from it. */}
          <Layers key={String(p.folded)} foldable={p.toggle ? LAYERS_OPEN : undefined} defaultExpandedKeys={p.folded ? ["receipts"] : LAYERS_OPEN}>
            <ReceiptLayers flowTitle={p.title} counts={p.counts} icons={p.icons} />
          </Layers>
        </LayersPanel>
      )}
    </Playground>
  );
}

// ---- Page list ------------------------------------------------------------------------

const PAGES = [
  { id: "web", title: "Web", icon: <Browser />, iconName: "Browser", count: 19 },
  { id: "mobile-web", title: "Mobile web", icon: <DeviceMobile />, iconName: "DeviceMobile", count: 12 },
  { id: "email", title: "Email", icon: <EnvelopeSimple />, iconName: "EnvelopeSimple", count: 4 },
  { id: "components", title: "Components", icon: <Cube />, iconName: "Cube", count: 14 },
];

function PageListSpecimen() {
  const [page, setPage] = useState<Key>("web");
  const [onePage, setOnePage] = useState<Key>("web");
  const [longPage, setLongPage] = useState<Key>("expenses");
  const picked = PAGES.find((p) => p.id === page)?.title;
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-canvas"
        title="Canvas"
        description="A canvas's pages: its screens for the web, mobile web and email, and the components they need. One is picked, and the board shows it. Tab in once, then Up and Down move and pick as they go."
        code={[
          `<PageList selectedKey={page} onSelectionChange={setPage} meta={4}>`,
          `  <PageListItem id="web" icon={<Browser />} title="Web" count={19} />`,
          `  <PageListItem id="mobile-web" icon={<DeviceMobile />} title="Mobile web" count={12} />`,
          `  <PageListItem id="email" icon={<EnvelopeSimple />} title="Email" count={4} />`,
          `  <PageListItem id="components" icon={<Cube />} title="Components" count={14} />`,
          `</PageList>`,
        ].join("\n")}
      >
        <Playground.Item caption={`the board shows ${picked}`}>
          <LayersPanel>
            <PageList selectedKey={page} onSelectionChange={setPage} meta={PAGES.length}>
              {PAGES.map((p) => (
                <PageListItem key={p.id} id={p.id} icon={p.icon} title={p.title} count={p.count} />
              ))}
            </PageList>
          </LayersPanel>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-one-page"
        title="One page"
        description="A canvas with one page still shows the list, so people learn where pages live before there are more."
        code={[`<PageList selectedKey="web" onSelectionChange={setPage} meta={1}>`, `  <PageListItem id="web" icon={<Browser />} title="Web" count={19} />`, `</PageList>`].join("\n")}
      >
        <LayersPanel>
          <PageList selectedKey={onePage} onSelectionChange={setOnePage} meta={1}>
            <PageListItem id="web" icon={<Browser />} title="Web" count={19} />
          </PageList>
        </LayersPanel>
      </Playground>
      <Playground
        id="example-long"
        title="Long titles, no icons"
        description="A title takes the rest of the row and truncates; the count stays. Without icons, titles line up at the start. A page with no frames yet counts 0."
        code={[
          `<PageList selectedKey={page} onSelectionChange={setPage} meta={2}>`,
          `  <PageListItem id="expenses" title="Expenses and the receipts that belong to them" count={23} />`,
          `  <PageListItem id="drafts" title="Drafts" count={0} />`,
          `</PageList>`,
        ].join("\n")}
      >
        <LayersPanel className="w-56">
          <PageList selectedKey={longPage} onSelectionChange={setLongPage} meta={2}>
            <PageListItem id="expenses" title="Expenses and the receipts that belong to them" count={23} />
            <PageListItem id="drafts" title="Drafts" count={0} />
          </PageList>
        </LayersPanel>
      </Playground>
    </div>
  );
}

const PAGE_LIST_CONTROLS = {
  icons: control.boolean({ default: true }),
  counts: control.boolean({ default: true }),
  meta: control.boolean({ default: true }),
  title: control.text("Mobile web", { label: "Second page's title" }),
};

function PageListPlayground() {
  const [page, setPage] = useState<Key>("web");
  return (
    <Playground
      title="Page list"
      controls={PAGE_LIST_CONTROLS}
      code={(p) =>
        [
          `<PageList selectedKey={page} onSelectionChange={setPage}${p.meta ? ` meta={${PAGES.length}}` : ""}>`,
          ...PAGES.map((page, i) => {
            const title = i === 1 ? p.title : page.title;
            return `  <PageListItem id="${page.id}"${p.icons ? ` icon={<${page.iconName} />}` : ""} title="${title}"${p.counts ? ` count={${page.count}}` : ""} />`;
          }),
          `</PageList>`,
        ].join("\n")
      }
    >
      {(p) => (
        <LayersPanel>
          <PageList selectedKey={page} onSelectionChange={setPage} meta={p.meta ? PAGES.length : undefined}>
            {PAGES.map((page, i) => (
              <PageListItem
                key={page.id}
                id={page.id}
                icon={p.icons ? page.icon : undefined}
                title={i === 1 ? p.title || "Untitled" : page.title}
                count={p.counts ? page.count : undefined}
              />
            ))}
          </PageList>
        </LayersPanel>
      )}
    </Playground>
  );
}

// ---- Property list --------------------------------------------------------------------

const PROPERTY_DOT = { info: "bg-info-solid", warning: "bg-warning-solid", success: "bg-success-solid" } as const;
const PROPERTY_STATUSES: SelectItem[] = [
  { value: "in-progress", label: "In progress", icon: <span className={`size-1.5 rounded-full ${PROPERTY_DOT.info}`} /> },
  { value: "in-review", label: "Waiting for review", icon: <span className={`size-1.5 rounded-full ${PROPERTY_DOT.warning}`} /> },
  { value: "approved", label: "Approved", icon: <span className={`size-1.5 rounded-full ${PROPERTY_DOT.success}`} /> },
];
const PROPERTY_PEOPLE: SelectItem[] = [{ value: "none", label: "Not assigned" }, ...ASSIGNEES];

/** A stand-in for a side panel's width. */
function PropertyPanel({ children }: { children: ReactNode }) {
  return <div className="w-72 rounded-md border border-divider-secondary bg-primary p-2">{children}</div>;
}

function PropertyListSpecimen() {
  const [status, setStatus] = useState<string | null>("in-review");
  const [assignee, setAssignee] = useState<string | null>("mc");
  // Counted back from when the page opened, so it reads as two days ago.
  const [opened] = useState(() => Date.now());
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-canvas"
        title="Canvas"
        description="A canvas's status and who it's assigned to, in the Review panel above its comments. Each value is a ghost Select, small, that reads like text until it's hovered."
        code={[
          `<PropertyList>`,
          `  <Property label="Status">`,
          `    <Select variant="ghost" size="sm" aria-label="Status" items={statuses} value={status} onValueChange={setStatus} />`,
          `  </Property>`,
          `  <Property label="Assigned to">`,
          `    <Select variant="ghost" size="sm" aria-label="Assigned to" items={people} value={assignee} onValueChange={setAssignee} />`,
          `  </Property>`,
          `</PropertyList>`,
        ].join("\n")}
      >
        <PropertyPanel>
          <PropertyList>
            <Property label="Status">
              <Select variant="ghost" size="sm" aria-label="Status" items={PROPERTY_STATUSES} value={status} onValueChange={setStatus} />
            </Property>
            <Property label="Assigned to">
              <Select variant="ghost" size="sm" aria-label="Assigned to" items={PROPERTY_PEOPLE} value={assignee} onValueChange={setAssignee} />
            </Property>
          </PropertyList>
        </PropertyPanel>
      </Playground>
      <Playground
        id="example-read-only"
        title="Read-only"
        description="Text values, for what can't change here. They sit 8px in, where a ghost control's text does, so they line up with the controls. A long label truncates."
        code={[
          `<PropertyList>`,
          `  <Property label="Created"><Timestamp date={canvas.createdAt} /></Property>`,
          `  <Property label="Version">v4</Property>`,
          `  <Property label="Design system used">Slash app</Property>`,
          `</PropertyList>`,
        ].join("\n")}
      >
        <PropertyPanel>
          <PropertyList>
            <Property label="Created">
              <Timestamp date={opened - 2 * 24 * 60 * 60 * 1000} />
            </Property>
            <Property label="Version">v4</Property>
            <Property label="Design system used">Slash app</Property>
          </PropertyList>
        </PropertyPanel>
      </Playground>
    </div>
  );
}

const PROPERTY_LIST_CONTROLS = {
  controls: control.boolean({ default: true, label: "Ghost selects" }),
  assignee: control.boolean({ default: true, label: "Assigned to" }),
  label: control.text("Status", { label: "First label" }),
};

function PropertyListPlayground() {
  const [status, setStatus] = useState<string | null>("in-review");
  const [assignee, setAssignee] = useState<string | null>("mc");
  const statusLabel = PROPERTY_STATUSES.find((s) => s.value === status)?.label ?? "";
  const assigneeLabel = PROPERTY_PEOPLE.find((p) => p.value === assignee)?.label ?? "";
  return (
    <Playground
      title="Property list"
      controls={PROPERTY_LIST_CONTROLS}
      code={(p) =>
        [
          `<PropertyList>`,
          p.controls
            ? `  <Property label="${p.label}"><Select variant="ghost" size="sm" aria-label="${p.label}" items={statuses} value={status} onValueChange={setStatus} /></Property>`
            : `  <Property label="${p.label}">${statusLabel}</Property>`,
          ...(p.assignee
            ? [
                p.controls
                  ? `  <Property label="Assigned to"><Select variant="ghost" size="sm" aria-label="Assigned to" items={people} value={assignee} onValueChange={setAssignee} /></Property>`
                  : `  <Property label="Assigned to">${assigneeLabel}</Property>`,
              ]
            : []),
          `</PropertyList>`,
        ].join("\n")
      }
    >
      {(p) => (
        <PropertyPanel>
          <PropertyList>
            <Property label={p.label || "Untitled"}>
              {p.controls ? (
                <Select variant="ghost" size="sm" aria-label={p.label || "Untitled"} items={PROPERTY_STATUSES} value={status} onValueChange={setStatus} />
              ) : (
                <span>{statusLabel}</span>
              )}
            </Property>
            {p.assignee && (
              <Property label="Assigned to">
                {p.controls ? (
                  <Select variant="ghost" size="sm" aria-label="Assigned to" items={PROPERTY_PEOPLE} value={assignee} onValueChange={setAssignee} />
                ) : (
                  <span>{assigneeLabel}</span>
                )}
              </Property>
            )}
          </PropertyList>
        </PropertyPanel>
      )}
    </Playground>
  );
}

// ---- Canvas sidebar and Canvas header ------------------------------------------------------------

/** A stand-in for a canvas's board: a CanvasSidebar docks to its edges, the full height. */
function PanelBoard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("relative h-152 w-full min-w-176 rounded-md border border-divider-secondary bg-secondary", className)}>{children}</div>;
}

const PANEL_THREADS = [
  { id: "t1", name: "Maya Chen", time: "4h", body: "Overall the flow is clear.", meta: "Canvas", resolved: false },
  { id: "t2", name: "Jonah Park", time: "3h", body: "The total reads small here.", meta: "Review", resolved: false },
  { id: "t3", name: "Maya Chen", time: "2h", body: "Should Submit stay disabled until a photo is added?", meta: "Prototype · 1 reply", resolved: false },
  { id: "t4", name: "Jonah Park", time: "1d", body: "Spacing under the header looks off.", meta: "Review", resolved: true },
  { id: "t5", name: "Maya Chen", time: "1d", body: "Use the short date here.", meta: "Canvas", resolved: true },
];

const PANEL_LINKS = [{ url: "https://linear.app/slash/issue/PE-715" }, { url: "https://www.notion.so/slash/partner-handoff", label: "Partner handoff spec" }];
const LONG_TITLE = "Require KYC and proof of address refresh when an existing user's are over 6 months old at a new application";

function PanelVersion({ label = "Draft v2" }: { label?: string }) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button size="xs" variant="ghost" iconEnd={<CaretDown />}>
            {label}
          </Button>
        }
      />
      <MenuPopup align="end">
        <MenuItem>Draft v2</MenuItem>
        <MenuItem>v1</MenuItem>
      </MenuPopup>
    </Menu>
  );
}

function PanelLinkMenu() {
  return (
    <>
      <MenuItem icon={<PencilSimple />}>Edit link</MenuItem>
      <MenuItem icon={<Copy />}>Copy link</MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Trash />} destructive>
        Remove
      </MenuItem>
    </>
  );
}

/** What the canvas is. `editable` adds the plus and the chips' menus. */
function PanelHeader({ title = "Stripe Atlas co-branded auth via fe-state and partner handoff UI", editable = true }: { title?: string; editable?: boolean }) {
  return (
    <CanvasHeader
      back={<CanvasHeaderBack href="#">App design</CanvasHeaderBack>}
      version={<PanelVersion />}
      title={title}
      description="Partners land on a co-branded sign-in, then hand off to onboarding with their details prefilled."
      links={<LinkChips links={PANEL_LINKS} onAdd={editable ? () => {} : undefined} menu={editable ? () => <PanelLinkMenu /> : undefined} />}
      meta="slash-app@0.1.0"
    />
  );
}

function PanelPages() {
  const [page, setPage] = useState<Key>("web");
  return (
    <PageList selectedKey={page} onSelectionChange={setPage} meta={PAGES.length}>
      {PAGES.map((p) => (
        <PageListItem key={p.id} id={p.id} icon={p.icon} title={p.title} count={p.count} />
      ))}
    </PageList>
  );
}

function PanelLayers({ short }: { short?: boolean }) {
  return (
    <Layers foldable={LAYERS_OPEN} defaultExpandedKeys={LAYERS_OPEN}>
      <ReceiptLayers short={short} />
    </Layers>
  );
}

function PanelPresence({ people = [GROUP_PEOPLE[0], GROUP_PEOPLE[1], GROUP_YOU] }: { people?: AvatarGroupPerson[] }) {
  return <AvatarGroup label="In this canvas" people={people} />;
}

function PanelCopyLink() {
  return (
    <Button size="xs" icon={<LinkSimple />}>
      Copy link
    </Button>
  );
}

function PanelReview() {
  return (
    <>
      <PropertyList>
        <Property label="Status">In review</Property>
        <Property label="Assigned to">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar size="sm" shape="square" name="Maya Chen" />
            <span className="truncate">Maya Chen</span>
          </span>
        </Property>
      </PropertyList>
    </>
  );
}

function PanelComments({ empty }: { empty?: boolean }) {
  const [filter, setFilter] = useState("open");
  return (
    <>
      <CanvasSidebarTitle title="Comments" className="px-3 pt-3 pb-1" />
      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 px-6 pb-12 text-center">
          <p className="text-label-14-medium text-primary">No comments yet</p>
          <p className="text-body-13 text-tertiary">Pick the comment tool in the toolbar, then click a frame to leave one.</p>
        </div>
      ) : (
        <>
          <div className="flex shrink-0 items-center px-3 pt-1 pb-1">
            <SegmentedControl
              size="sm"
              fill
              label="Show"
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: "open", label: "Open", count: PANEL_THREADS.filter((t) => !t.resolved).length },
                { value: "resolved", label: "Resolved", count: PANEL_THREADS.filter((t) => t.resolved).length },
              ]}
            />
          </div>
          <div role="list" className="flex min-h-0 flex-col overflow-y-auto px-1.5 pb-1.5">
            {PANEL_THREADS.filter((t) => t.resolved === (filter === "resolved")).map((t) => (
              <div key={t.id} role="listitem">
                <CommentRow name={t.name} time={t.time} body={t.body} meta={t.meta} />
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function PanelProblems() {
  return (
    <div className="flex gap-2">
      <Warning className="mt-0.5 size-icon-md shrink-0 text-warning" />
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-label-13-medium text-primary">Problems Claude can see in canvases_get</p>
        <p className="text-mono-label-12 break-words text-primary">flows/reject.tsx: Cannot read properties of undefined (reading &apos;amount&apos;)</p>
      </div>
    </div>
  );
}

function CanvasSidebarSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-board"
        title="Board"
        description="One panel down each side, the full height of the board, cut into sections. Left: what the canvas is and what's on it, and who's signed in at the foot. Right: where the work stands and what people say."
        code={[
          `<CanvasSidebar`,
          `  side="left"`,
          `  resizable`,
          `  header={<CanvasHeader … />}`,
          `  pages={<PageList …>…</PageList>}`,
          `  layers={<Layers foldable={parents}>…</Layers>}`,
          `  account={<AccountBox name="Maya Chen" status={{ label: "MCP", on: true }}>…</AccountBox>}`,
          `/>`,
          `<CanvasSidebar side="right" resizable presence={<AvatarGroup … />} actions={<Button …>Copy link</Button>} review={…} comments={…} />`,
        ].join("\n")}
      >
        <PanelBoard>
          <CanvasSidebar side="left" resizable header={<PanelHeader />} pages={<PanelPages />} layers={<PanelLayers />} account={<ShellAccountBox />} />
          <CanvasSidebar side="right" resizable presence={<PanelPresence people={[...GROUP_PEOPLE, GROUP_YOU]} />} actions={<PanelCopyLink />} review={<PanelReview />} comments={<PanelComments />} />
        </PanelBoard>
      </Playground>
      <Playground
        id="example-left"
        title="Left"
        description="Sections in a fixed order: header, alerts, pages, layers. One left out leaves no gap. On an empty canvas there are no pages yet, and the layers' place says what will show up."
        code={[`<CanvasSidebar side="left" header={…} pages={…} layers={…} />`, `<CanvasSidebar side="left" header={…} layers={<EmptyState … />} />`].join("\n")}
      >
        <PanelBoard className="min-w-0">
          <CanvasSidebar side="left" header={<PanelHeader title="Let admins set card spend limits per team" />} layers={<p className="px-2 py-3 text-body-13 text-tertiary">Nothing on the board yet. Claude&apos;s screens show up here as it writes them.</p>} />
        </PanelBoard>
      </Playground>
      <Playground
        id="example-right"
        title="Right"
        description="A top row with who's here and Copy link, then review, then comments. Alone, the viewer sees only their own avatar. With no comments yet, the filter goes and the section says how to leave one."
        code={[`<CanvasSidebar side="right" presence={<AvatarGroup people={[me]} />} actions={…} review={<PropertyList>…</PropertyList>} comments={…} />`].join("\n")}
      >
        <PanelBoard className="min-w-0">
          <CanvasSidebar side="right" presence={<PanelPresence people={[GROUP_YOU]} />} actions={<PanelCopyLink />} review={<PanelReview />} comments={<PanelComments empty />} />
        </PanelBoard>
      </Playground>
      <Playground
        id="example-alerts"
        title="Alerts"
        description="What's wrong with the board goes in the alerts section, under the header: tinted, capped in height, and scrolling when it runs long."
        code={[`<CanvasSidebar side="left" header={…} alerts={<>{what's wrong, then the details}</>} pages={…} layers={…} />`].join("\n")}
      >
        <PanelBoard className="min-w-0">
          <CanvasSidebar side="left" header={<PanelHeader />} alerts={<PanelProblems />} pages={<PanelPages />} layers={<PanelLayers />} />
        </PanelBoard>
      </Playground>
      <Playground
        id="example-short"
        title="Short"
        description="When the board is short, the header and pages keep their height; layers, and on the right comments, give way and scroll."
        code={[`<CanvasSidebar side="left" header={…} pages={…} layers={…} />`].join("\n")}
      >
        <PanelBoard className="h-104">
          <CanvasSidebar side="left" header={<PanelHeader />} pages={<PanelPages />} layers={<PanelLayers />} />
          <CanvasSidebar side="right" presence={<PanelPresence />} actions={<PanelCopyLink />} review={<PanelReview />} comments={<PanelComments />} />
        </PanelBoard>
      </Playground>
      <Playground id="example-loading" title="Loading" description="Skeletons in the shape of the side's sections, while what it shows is on its way." code={`<CanvasSidebar side="left" loading />\n<CanvasSidebar side="right" loading />`}>
        <PanelBoard>
          <CanvasSidebar side="left" loading />
          <CanvasSidebar side="right" loading />
        </PanelBoard>
      </Playground>
    </div>
  );
}

const CANVAS_SIDEBAR_CONTROLS = {
  side: control.enum(["left", "right"]),
  alerts: control.boolean({ label: "Alerts, left side only" }),
  loading: control.boolean(),
};

function CanvasSidebarPlayground() {
  return (
    <Playground
      title="Canvas sidebar"
      controls={CANVAS_SIDEBAR_CONTROLS}
      code={(p) =>
        p.side === "right"
          ? `<CanvasSidebar side="right"${p.loading ? " loading" : " presence={…} actions={…} review={…} comments={…}"} />`
          : `<CanvasSidebar side="left"${p.loading ? " loading" : ` header={…}${p.alerts ? " alerts={…}" : ""} pages={…} layers={…}`} />`
      }
    >
      {(p) => (
        <PanelBoard className="h-128 min-w-120">
          {p.side === "right" ? (
            <CanvasSidebar side="right" loading={p.loading} presence={<PanelPresence />} actions={<PanelCopyLink />} review={<PanelReview />} comments={<PanelComments />} />
          ) : (
            <CanvasSidebar side="left" loading={p.loading} header={<PanelHeader />} alerts={p.alerts ? <PanelProblems /> : null} pages={<PanelPages />} layers={<PanelLayers />} />
          )}
        </PanelBoard>
      )}
    </Playground>
  );
}

function CanvasHeaderSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-header"
        title="Header"
        description="The way back and the version share the first row. The name gets the full width; then what it's for, its links, and the system version it renders on."
        code={[
          `<CanvasHeader`,
          `  back={<CanvasHeaderBack render={<Link href="/app-design" />}>App design</CanvasHeaderBack>}`,
          `  version={<VersionPicker />}`,
          `  title="Stripe Atlas co-branded auth via fe-state and partner handoff UI"`,
          `  description="Partners land on a co-branded sign-in, then hand off to onboarding."`,
          `  links={<LinkChips links={links} onAdd={add} menu={(link) => …} />}`,
          `  meta="slash-app@0.1.0"`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="editable">
          <div className="w-80 rounded-md bg-primary p-3 material-medium">
            <PanelHeader />
          </div>
        </Playground.Item>
      </Playground>
      <Playground id="example-long" title="Long name" description="A ticket's name can run past a hundred characters. It wraps; it never truncates." code={`<CanvasHeader title="${LONG_TITLE}" … />`}>
        <Playground.Item caption="110 characters">
          <div className="w-80 rounded-md bg-primary p-3 material-medium">
            <PanelHeader title={LONG_TITLE} />
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-archived"
        title="Archived"
        description="An archived canvas, or someone who can't change it: a notice, and links without the plus or their menus. Parts left out close up."
        code={`<CanvasHeader back={…} version={…} title="…" links={<LinkChips links={links} />} notice="Archived 2 days ago: …" meta="slash-app@0.1.0" />`}
      >
        <Playground.Item caption="archived">
          <div className="w-80 rounded-md bg-primary p-3 material-medium">
            <CanvasHeader
              back={<CanvasHeaderBack href="#">App design</CanvasHeaderBack>}
              version={<PanelVersion label="v3" />}
              title="Stripe Atlas co-branded auth via fe-state and partner handoff UI"
              links={<LinkChips links={PANEL_LINKS} />}
              notice="Archived 2 days ago: it's out of the canvas list, and its draft takes no more changes."
              meta="slash-app@0.1.0"
            />
          </div>
        </Playground.Item>
      </Playground>
    </div>
  );
}

function SegmentedSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-labels"
        title="Labels"
        description="One of two to five short values that change what a view shows, like members or guests. One is always on. A count after a label when it helps."
        code={[
          `<SegmentedControl`,
          `  label="Show"`,
          `  options={[`,
          `    { value: "members", label: "Members", count: 21 },`,
          `    { value: "guests", label: "Guests", count: 3 },`,
          `  ]}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="label">
          <SegmentedControl label="Show" options={SHOW_LABELS} />
        </Playground.Item>
        <Playground.Item caption="count">
          <SegmentedControl label="Show" options={SHOW} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Medium, 32px, is the default. Small in a page's top bar, beside its title."
        code={[`<SegmentedControl label="View" options={views} />`, `<SegmentedControl label="View" options={views} size="sm" />`].join("\n")}
      >
        <Playground.Item caption="md">
          <SegmentedControl
            label="View"
            options={[
              { value: "human", label: "Human" },
              { value: "agent", label: "Agent" },
            ]}
          />
        </Playground.Item>
        <Playground.Item caption="sm">
          <SegmentedControl
            label="View"
            size="sm"
            options={[
              { value: "human", label: "Human" },
              { value: "agent", label: "Agent" },
            ]}
          />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-fill"
        title="Fill"
        description="Spans its container, segments sharing the width evenly. Across a narrow panel, like Open and Resolved over a canvas's comments."
        code={[
          `<SegmentedControl`,
          `  label="Show"`,
          `  size="sm"`,
          `  fill`,
          `  options={[`,
          `    { value: "open", label: "Open", count: 4 },`,
          `    { value: "resolved", label: "Resolved", count: 12 },`,
          `  ]}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="fill · sm" className="w-72">
          <SegmentedControl
            label="Show"
            size="sm"
            fill
            options={[
              { value: "open", label: "Open", count: 4 },
              { value: "resolved", label: "Resolved", count: 12 },
            ]}
          />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-icons-only"
        title="Icons only"
        description="Square segments with an icon each, like a list or grid layout, or the theme switch. Each option's label names it for screen readers."
        code={[
          `const layouts = [`,
          `  { value: "list", label: "List", icon: <Rows /> },`,
          `  { value: "grid", label: "Grid", icon: <SquaresFour /> },`,
          `];`,
          `<SegmentedControl label="Layout" iconOnly options={layouts} />`,
          `<SegmentedControl label="Layout" iconOnly size="sm" options={layouts} />`,
        ].join("\n")}
      >
        <Playground.Item caption="iconOnly">
          <SegmentedControl label="Layout" iconOnly options={LAYOUTS} />
        </Playground.Item>
        <Playground.Item caption="iconOnly · sm">
          <SegmentedControl label="Layout" iconOnly size="sm" options={LAYOUTS} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-disabled"
        title="Disabled option"
        description="An option that can't be picked right now goes gray. The others still work."
        code={[
          `<SegmentedControl`,
          `  label="Range"`,
          `  options={[`,
          `    { value: "week", label: "Week" },`,
          `    { value: "month", label: "Month" },`,
          `    { value: "year", label: "Year", disabled: true },`,
          `  ]}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="disabled">
          <SegmentedControl
            label="Range"
            options={[
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "year", label: "Year", disabled: true },
            ]}
          />
        </Playground.Item>
      </Playground>
    </div>
  );
}

// Literal class names, so Tailwind sees them in source: each is also the sample's fill.
const BARE_TOKENS = [
  { utility: "bg-primary", value: "gray.1", use: "The main surface: panels, dialogs and menus." },
  { utility: "bg-secondary", value: "gray.2", use: "The app background behind panels." },
  { utility: "bg-tertiary", value: "gray.3", use: "Wells inside a surface, like code blocks." },
  { utility: "bg-muted", value: "gray.4", use: "Hover on rows and menu items." },
  { utility: "bg-selected", value: "gray.5", use: "The current nav item, a selected row." },
];

function TableSpecimen() {
  const [sort, setSort] = useState<SortDescriptor>({ column: "name", direction: "ascending" });
  const [picked, setPicked] = useState<Selection>(new Set(["jp", "pr"]));
  const pickedCount = picked === "all" ? MEMBERS.length : picked.size;
  const [opened, setOpened] = useState<string | null>(null);
  const rows = useMemo(() => {
    const key = sort.column === "active" ? "order" : "name";
    const sorted = [...MEMBERS].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return sort.direction === "descending" ? sorted.reverse() : sorted;
  }, [sort]);
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-records"
        resizable
        title="Records"
        description="Rows people scan, sort and pick, like members. On a page they sit straight on the panel, without the frame."
        code={[`<Table aria-label="Members" selectionMode="single" sortDescriptor={sort} onSortChange={setSort}>`, `  …`, `</Table>`].join("\n")}
      >
        <Table
          aria-label="Members"
          frame
          className="w-full"
          sortDescriptor={sort}
          onSortChange={setSort}
          selectionMode="single"
          defaultSelectedKeys={["mc"]}
        >
          <TableHeader>
            <TableColumn id="name" isRowHeader allowsSorting>
              Member
            </TableColumn>
            <TableColumn id="role">Role</TableColumn>
            <TableColumn id="areas">Areas</TableColumn>
            <TableColumn id="claude">Claude</TableColumn>
            <TableColumn id="active" allowsSorting align="end">
              Last active
            </TableColumn>
          </TableHeader>
          <TableBody items={rows}>
            {(m) => (
              <TableRow id={m.id}>
                <TableCell>
                  <span className="flex items-center gap-2.5">
                    <Avatar name={m.name} size="md" />
                    <span className="flex flex-col">
                      <span className="text-label-14-medium">{m.name}</span>
                      <span className="text-label-12 text-tertiary">{m.email}</span>
                    </span>
                  </span>
                </TableCell>
                <TableCell>{m.role}</TableCell>
                <TableCell>
                  {m.areas.length ? (
                    <span className="flex gap-1">
                      {m.areas.map((a) => (
                        <Badge key={a}>{a}</Badge>
                      ))}
                    </span>
                  ) : (
                    <span className="text-tertiary">All areas</span>
                  )}
                </TableCell>
                <TableCell>
                  {m.sessions ? (
                    <Badge dot="success">
                      {m.sessions} {m.sessions === 1 ? "session" : "sessions"}
                    </Badge>
                  ) : (
                    <span className="text-tertiary">–</span>
                  )}
                </TableCell>
                <TableCell className="text-secondary">
                  {m.active}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-two-lines"
        resizable
        title="Two lines"
        description="A cell with a caption beside its text, like a ticket's id after its title, and a description under them. The description is cut to a line when its column truncates, and an avatar grows to 32px."
        code={[
          `<TableColumn id="canvas" isRowHeader truncate>Canvas</TableColumn>`,
          `…`,
          `<TableCell`,
          `  avatar={{ icon: <Browser />, shape: "square" }}`,
          `  caption="DES-865"`,
          `  description="Collect what the card policy needs and remind people until it's in."`,
          `  className="text-label-14-medium"`,
          `>`,
          `  Submission policy`,
          `</TableCell>`,
        ].join("\n")}
      >
        <Table aria-label="Canvases" frame className="w-full">
          <TableHeader>
            <TableColumn id="canvas" isRowHeader truncate>
              Canvas
            </TableColumn>
            <TableColumn id="assignee" nowrap>
              Assigned to
            </TableColumn>
            <TableColumn id="updated" align="end">
              Changed
            </TableColumn>
          </TableHeader>
          <TableBody>
            {TWO_LINE_ROWS.map((row) => (
              <TableRow key={row.id} id={row.id}>
                <TableCell avatar={{ icon: <Browser />, shape: "square" }} caption={row.ticket} description={row.description} className="text-label-14-medium">
                  {row.title}
                </TableCell>
                <TableCell avatar={{ name: row.assignee }}>{row.assignee}</TableCell>
                <TableCell className="text-secondary">{row.updated}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-opens"
        resizable
        title="Rows that open"
        description="Pressing a row opens what it shows, like a canvas: a click, or Enter from the keyboard. Here the line below says which one would open."
        code={[
          `<Table aria-label="Canvases" onRowAction={(id) => router.push(\`/canvases/\${id}\`)}>`,
          `  …`,
          `</Table>`,
        ].join("\n")}
      >
        <div className="flex w-full flex-col gap-3">
          <Table aria-label="Canvases" frame className="w-full" onRowAction={(key) => setOpened(String(key))}>
            <TableHeader>
              <TableColumn isRowHeader>Canvas</TableColumn>
              <TableColumn>Owner</TableColumn>
              <TableColumn align="end">Updated</TableColumn>
            </TableHeader>
            <TableBody>
              {[
                ["Expense approvals", "Theo Walsh", "1h ago"],
                ["Card limits", "Maya Chen", "Yesterday"],
                ["Claude's notes", "Theo Walsh", "Dec 4"],
              ].map(([name, owner, updated]) => (
                <TableRow key={name} id={name}>
                  <TableCell className="text-label-14-medium">{name}</TableCell>
                  <TableCell>{owner}</TableCell>
                  <TableCell className="text-secondary">{updated}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="text-label-13 text-secondary" aria-live="polite">
            {opened ? `Opens ${opened}` : "Press a row to open it"}
          </p>
        </div>
      </Playground>
      <Playground
        id="example-checkboxes"
        resizable
        title="Several rows at once"
        description="For an action on several rows, like removing members: the table puts a checkbox at the start of each row. Clicking a row or its checkbox picks it, and Space does from the keyboard. The header's checkbox picks every row, and shows a dash while only some are."
        code={[
          `const [picked, setPicked] = useState<Selection>(new Set());`,
          ``,
          `<Table aria-label="Members" selectionMode="multiple" selectedKeys={picked} onSelectionChange={setPicked}>`,
          `  <TableHeader>`,
          `    <TableColumn isRowHeader>Member</TableColumn>`,
          `    …`,
          `  </TableHeader>`,
          `  …`,
          `</Table>`,
        ].join("\n")}
      >
        <div className="flex w-full flex-col gap-3">
          <Table aria-label="Members" frame className="w-full" selectionMode="multiple" selectedKeys={picked} onSelectionChange={setPicked}>
            <TableHeader>
              <TableColumn isRowHeader>Member</TableColumn>
              <TableColumn>Role</TableColumn>
              <TableColumn align="end">Last active</TableColumn>
            </TableHeader>
            <TableBody items={MEMBERS}>
              {(m) => (
                <TableRow id={m.id}>
                  <TableCell>
                    <span className="flex items-center gap-2.5">
                      <Avatar name={m.name} size="sm" />
                      <span className="text-label-14-medium">{m.name}</span>
                    </span>
                  </TableCell>
                  <TableCell>{m.role}</TableCell>
                  <TableCell className="text-secondary">{m.active}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <p className="text-label-13 text-secondary" aria-live="polite">
            {pickedCount === 0 ? "No members picked" : `${pickedCount} of ${MEMBERS.length} picked`}
          </p>
        </div>
      </Playground>
      <Playground
        id="example-reference"
        resizable
        title="Reference rows"
        description="Rows nobody picks, like guidelines: a muted header, cells lined up on their first line, and the agent rules below people's, muted, with dashed dividers."
        code={[
          `<Table aria-label="Guidelines" frame verticalAlign="baseline">`,
          `  <TableHeader muted>…</TableHeader>`,
          `  <TableBody>`,
          `    <TableRow id="one-cta">…</TableRow>`,
          `    <TableRow id="import" muted dashed>…</TableRow>`,
          `  </TableBody>`,
          `</Table>`,
        ].join("\n")}
      >
        <Table aria-label="Guidelines" frame verticalAlign="baseline" className="w-full">
          <TableHeader muted>
            <TableColumn className="w-28">Level</TableColumn>
            <TableColumn isRowHeader>How to use</TableColumn>
          </TableHeader>
          <TableBody>
            <TableRow id="one-cta">
              <TableCell>
                <span className="rounded-xs bg-inverse-primary px-1.5 text-mono-label-12 text-inverse-primary">must</span>
              </TableCell>
              <TableCell className="text-body-14">Use one CTA per view.</TableCell>
            </TableRow>
            <TableRow id="label">
              <TableCell>
                <span className="rounded-xs bg-muted px-1.5 text-mono-label-12">should</span>
              </TableCell>
              <TableCell className="text-body-14">Label with the result, like &ldquo;Invite member&rdquo;, not &ldquo;OK&rdquo;.</TableCell>
            </TableRow>
            <TableRow id="import" muted dashed>
              <TableCell>
                <span className="inline-flex items-center gap-1 text-label-12">
                  <Sparkle aria-hidden className="size-icon-sm" />
                  Agent
                </span>
              </TableCell>
              <TableCell className="text-body-14">Import Button from the system and pass variant and size, never colors or heights.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-column-dividers"
        resizable
        title="Column dividers"
        description="A line between columns, for values people compare across them, like a token in each theme. The token column is nowrap, so a name never breaks at a dash."
        code={[
          `<Table aria-label="Content colors" frame columnDividers>`,
          `  <TableHeader muted>`,
          `    <TableColumn isRowHeader nowrap>Token</TableColumn>`,
          `    …`,
          `  </TableHeader>`,
          `  …`,
          `</Table>`,
        ].join("\n")}
      >
        <Table aria-label="Content colors" frame columnDividers className="w-full">
          <TableHeader muted>
            <TableColumn isRowHeader nowrap>
              Token
            </TableColumn>
            <TableColumn>Light</TableColumn>
            <TableColumn>Dark</TableColumn>
          </TableHeader>
          <TableBody>
            {[
              ["text-primary", "gray 12", "gray-dark 12"],
              ["text-secondary", "gray 11", "gray-dark 11"],
              ["text-tertiary", "gray 10", "gray-dark 10"],
            ].map(([token, light, dark]) => (
              <TableRow key={token} id={token}>
                <TableCell className="text-mono-label-13">{token}</TableCell>
                <TableCell className="text-secondary">{light}</TableCell>
                <TableCell className="text-secondary">{dark}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-truncate"
        resizable
        title="Truncate"
        description="A column of text people scan, not read, cut to one line. Hover a cut summary for the whole of it. Narrow the canvas: the summary column gives way first."
        code={[
          `<Table aria-label="Canvases" frame>`,
          `  <TableHeader>`,
          `    <TableColumn isRowHeader nowrap>Canvas</TableColumn>`,
          `    <TableColumn truncate>Summary</TableColumn>`,
          `    <TableColumn align="end">Updated</TableColumn>`,
          `  </TableHeader>`,
          `  …`,
          `</Table>`,
        ].join("\n")}
      >
        <Table aria-label="Canvases" frame className="w-full">
          <TableHeader>
            <TableColumn isRowHeader nowrap>
              Canvas
            </TableColumn>
            <TableColumn truncate>Summary</TableColumn>
            <TableColumn align="end">Updated</TableColumn>
          </TableHeader>
          <TableBody>
            {[
              ["Expense approvals", "Approve or send back an expense, with the receipt, the policy it breaks and who asked for it.", "2h ago"],
              ["Card limits", "Raise a card's limit for a set time, then let it fall back on its own.", "Yesterday"],
              ["Claude's notes", "What Claude checked on this canvas and flagged.", "Now"],
            ].map(([name, summary, updated]) => (
              <TableRow key={name} id={name}>
                <TableCell className="text-label-14-medium">{name}</TableCell>
                <TableCell className="text-secondary">{summary}</TableCell>
                <TableCell className="text-secondary">{updated}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-lead"
        resizable
        title="Icon or avatar"
        description="A cell can start with a 16px icon or a 20px avatar, 8px before its text. It stays whole while the text beside it is cut or wraps. Narrow the canvas: the names are cut, their tiles aren't."
        code={[
          `<TableColumn isRowHeader truncate>Canvas</TableColumn>`,
          `…`,
          `<TableCell avatar={{ icon: <Browser />, shape: "square" }}>Expense approvals</TableCell>`,
          `<TableCell avatar={{ name: "Maya Chen" }}>Maya Chen</TableCell>`,
          `<TableCell icon={<Folder />}>Cards</TableCell>`,
        ].join("\n")}
      >
        <Table aria-label="Canvases" frame className="w-full">
          <TableHeader>
            <TableColumn isRowHeader truncate>
              Canvas
            </TableColumn>
            <TableColumn nowrap>Area</TableColumn>
            <TableColumn nowrap>Created by</TableColumn>
            <TableColumn align="end">Updated</TableColumn>
          </TableHeader>
          <TableBody>
            {[
              ["Expense approvals with the receipt, the policy it breaks and who asked for it", "Expenses", "Maya Chen", "2h ago"],
              ["Card limits", "Cards", "Theo Walsh", "Yesterday"],
              ["Claude's notes", "Reviews", "Maya Chen", "Now"],
            ].map(([name, area, person, updated]) => (
              <TableRow key={name} id={name}>
                <TableCell avatar={{ icon: <Browser />, shape: "square" }} className="text-label-14-medium">
                  {name}
                </TableCell>
                <TableCell icon={<Folder />}>{area}</TableCell>
                <TableCell avatar={{ name: person }}>{person}</TableCell>
                <TableCell className="text-secondary">{updated}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-hidden-header"
        resizable
        title="Hidden header"
        description="Only screen readers hear the column names, when the cells speak for themselves, like an anatomy."
        code={[`<Table aria-label="Anatomy" frame verticalAlign="baseline">`, `  <TableHeader visuallyHidden>…</TableHeader>`, `  …`, `</Table>`].join("\n")}
      >
        <Table aria-label="Anatomy" frame verticalAlign="baseline" className="w-full">
          <TableHeader visuallyHidden>
            <TableColumn isRowHeader>Part</TableColumn>
            <TableColumn>What it is</TableColumn>
          </TableHeader>
          <TableBody>
            {[
              ["container", "The control, with the variant's fill or border."],
              ["leading icon", "Optional. 16px, in the label's color."],
              ["label", "A verb, in sentence case."],
            ].map(([part, what]) => (
              <TableRow key={part} id={part}>
                <TableCell className="w-40 text-label-14-medium">{part}</TableCell>
                <TableCell className="text-body-14 text-secondary">{what}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Playground>
      <Playground
        id="example-bare"
        resizable
        title="Bare"
        description="No frame, no header fill and no padding at its edges, for a short reference list under its own heading, like tokens. Rows keep their dividers, and the table lines up with the heading above it. Hover a row: highlightRows lights it up, though nothing opens."
        code={[
          `<Table aria-label="Backgrounds" bare highlightRows>`,
          `  <TableHeader>`,
          `    <TableColumn isRowHeader nowrap>Token</TableColumn>`,
          `    <TableColumn nowrap>Value</TableColumn>`,
          `    <TableColumn>Use</TableColumn>`,
          `  </TableHeader>`,
          `  …`,
          `</Table>`,
        ].join("\n")}
      >
        <span className="flex w-full flex-col gap-2 rounded-md bg-primary p-4 material-flat">
          <span className="text-label-14-medium">Backgrounds</span>
          <Table aria-label="Backgrounds" bare highlightRows>
            <TableHeader>
              <TableColumn isRowHeader nowrap>
                Token
              </TableColumn>
              <TableColumn nowrap>Value</TableColumn>
              <TableColumn>Use</TableColumn>
            </TableHeader>
            <TableBody>
              {BARE_TOKENS.map((t) => (
                <TableRow key={t.utility} id={t.utility}>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      <span className={`h-8 w-16 shrink-0 rounded-xs material-flat ${t.utility}`} />
                      <span className="text-mono-label-13">{t.utility}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-mono-label-13 text-secondary">{t.value}</TableCell>
                  <TableCell className="text-body-13 text-secondary">{t.use}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </span>
      </Playground>
      <Playground
        id="example-empty"
        resizable
        title="Empty"
        description="With no rows, the body shows an empty state across every column: what's missing and how to add it."
        code={`<TableBody renderEmptyState={() => <EmptyState … />}>{[]}</TableBody>`}
      >
        <Table aria-label="Members matching filters" frame className="w-full">
          <TableHeader>
            <TableColumn isRowHeader>Member</TableColumn>
            <TableColumn>Role</TableColumn>
            <TableColumn align="end">Last active</TableColumn>
          </TableHeader>
          <TableBody
            renderEmptyState={() => (
              <EmptyState icon={<Users />} title="No members match" description="Try another role or area, or clear the filters.">
                <Button size="sm">Clear filters</Button>
              </EmptyState>
            )}
          >
            {[]}
          </TableBody>
        </Table>
      </Playground>
    </div>
  );
}

// Mock code, one per language.
const SAMPLE_CODE = {
  tsx: `import { Button } from "@slash-universe/internal-app";\n\n// The main action goes last.\n<Button variant="ghost">Cancel</Button>\n<Button variant="cta" icon={<Plus />}>Invite member</Button>`,
  yaml: `- kind: component\n  id: button\n  name: Button\n  description: Starts an action.\n  metadata:\n    status: { status: experimental }`,
  shell: "claude mcp add slash-universe https://universe.example.com/mcp",
  text: "https://universe.example.com/mcp",
};

function CodeBlockSpecimen({ yaml }: { yaml: string }) {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-languages"
        resizable
        title="Languages"
        description="TSX for components and imports, YAML for entries, each colored by the code block. Shell and plain text are under One line."
        code={[`<CodeBlock language="tsx" code={code} />`, `<CodeBlock language="yaml" code={entry} />`].join("\n")}
      >
        {(["tsx", "yaml"] as const).map((language) => (
          <Playground.Item key={language} caption={language} className="w-full">
            <CodeBlock language={language} code={SAMPLE_CODE[language]} className="w-full" />
          </Playground.Item>
        ))}
      </Playground>
      <Playground
        id="example-title"
        resizable
        title="Title"
        description="A header row, like a file name, with the copy button in it."
        code={`<CodeBlock language="yaml" title="components/button.dsds.yaml" code={entry} />`}
      >
        {/* The start of Button's entry: enough to show the title, short enough to fit the canvas. */}
        <CodeBlock language="yaml" title="components/button.dsds.yaml" code={yaml.split("\n").slice(0, 12).join("\n")} className="w-full" />
      </Playground>
      <Playground
        id="example-one-line"
        resizable
        title="One line"
        description="A single command or URL sits in one row with its copy button. Shell puts a $ before it that isn't copied; text stays plain. Leave the button off only for code nobody copies."
        code={[
          `<CodeBlock`,
          `  language="shell"`,
          `  code="claude mcp add slash-universe https://universe.example.com/mcp"`,
          `/>`,
          `<CodeBlock code="https://universe.example.com/mcp" />`,
          `<CodeBlock code="https://universe.example.com/mcp" copy={false} />`,
        ].join("\n")}
      >
        <Playground.Item caption="shell" className="w-full">
          <CodeBlock language="shell" code={SAMPLE_CODE.shell} className="w-full" />
        </Playground.Item>
        <Playground.Item caption="text" className="w-full">
          <CodeBlock code={SAMPLE_CODE.text} className="w-full" />
        </Playground.Item>
        <Playground.Item caption="copy={false}" className="w-full">
          <CodeBlock code={SAMPLE_CODE.text} copy={false} className="w-full" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-frame"
        resizable
        title="Without a frame"
        description="Inside something that already has a surface, like a playground's footer or a panel, the code block drops its own."
        code={[`<div className="rounded-md bg-primary material-flat">`, `  …`, `  <CodeBlock frame={false} language="tsx" code={code} />`, `</div>`].join("\n")}
      >
        <Playground.Item caption="frame={false}" className="w-full">
          <div className="flex w-full flex-col rounded-md bg-primary material-flat">
            <p className="border-b border-divider-secondary px-4 py-2 text-label-14-medium">Invite</p>
            <div className="p-1">
              <CodeBlock frame={false} language="tsx" code={`<Button variant="cta" icon={<Plus />}>Invite member</Button>`} />
            </div>
          </div>
        </Playground.Item>
      </Playground>
    </div>
  );
}

/** Empty states sit on a surface, as they would in a panel or a table. */
const EMPTY_SURFACE = "w-120 max-w-full rounded-md bg-primary material-flat";

function EmptyStateSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-action"
        resizable
        title="With an action"
        description="Say what's empty plainly, then how it fills up, and offer the action that fills it when the person can take it."
        code={[
          `<EmptyState`,
          `  icon={<Browser />}`,
          `  title="No canvases yet"`,
          `  description="Connect Claude and ask it to build one. It shows up here for review."`,
          `>`,
          `  <Button variant="cta" icon={<Sparkle />}>Connect Claude</Button>`,
          `</EmptyState>`,
        ].join("\n")}
      >
        <div className={EMPTY_SURFACE}>
          <EmptyState icon={<Browser />} title="No canvases yet" description="Connect Claude and ask it to build one. It shows up here for review.">
            <Button variant="cta" icon={<Sparkle />}>
              Connect Claude
            </Button>
          </EmptyState>
        </div>
      </Playground>
      <Playground
        id="example-no-action"
        resizable
        title="Without an action"
        description="When the person can't fill it themselves, like a reviewer with nothing to review, leave the button out."
        code={[
          `<EmptyState`,
          `  icon={<CheckCircle />}`,
          `  title="Nothing to review"`,
          `  description="When someone asks for your review, the canvas shows up here."`,
          `/>`,
        ].join("\n")}
      >
        <div className={EMPTY_SURFACE}>
          <EmptyState icon={<CheckCircle />} title="Nothing to review" description="When someone asks for your review, the canvas shows up here." />
        </div>
      </Playground>
      <Playground
        id="example-in-a-table"
        resizable
        title="In a table"
        description="Returned from the table body when there are no rows. Filters that match nothing get their own message and a way out."
        code={[
          `<TableBody`,
          `  renderEmptyState={() => (`,
          `    <EmptyState icon={<MagnifyingGlass />} title="No canvases match these filters" description="…">`,
          `      <Button size="sm">Clear filters</Button>`,
          `    </EmptyState>`,
          `  )}`,
          `>`,
          `  {[]}`,
          `</TableBody>`,
        ].join("\n")}
      >
        <Table aria-label="Canvases matching filters" frame className="w-full">
          <TableHeader>
            <TableColumn isRowHeader>Canvas</TableColumn>
            <TableColumn>Area</TableColumn>
            <TableColumn align="end">Changed</TableColumn>
          </TableHeader>
          <TableBody
            renderEmptyState={() => (
              <EmptyState icon={<MagnifyingGlass />} title="No canvases match these filters" description="Try another area, or clear the filters to see all 18.">
                <Button size="sm">Clear filters</Button>
              </EmptyState>
            )}
          >
            {[]}
          </TableBody>
        </Table>
      </Playground>
    </div>
  );
}

// ---- Feedback -------------------------------------------------------------------------

function SpinnerSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Medium, 16px, is the default. Small sits beside 12px and 13px text. It has no color of its own and takes the text color around it."
        code={[`<Spinner size="sm" />`, `<Spinner />`].join("\n")}
      >
        <Playground.Item caption="sm">
          <span className="flex text-secondary">
            <Spinner size="sm" />
          </span>
        </Playground.Item>
        <Playground.Item caption="md">
          <span className="flex text-secondary">
            <Spinner />
          </span>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-beside-text"
        title="Beside text"
        description="When the text beside it says what's running, hide the spinner from screen readers so it isn't announced twice."
        code={[`<p className="flex items-center gap-1.5 text-label-13 text-secondary">`, `  <Spinner size="sm" aria-hidden />`, `  Saving changes…`, `</p>`].join("\n")}
      >
        <Playground.Item caption="sm · label-13">
          <p className="flex items-center gap-1.5 text-label-13 text-secondary">
            <Spinner size="sm" aria-hidden />
            Saving changes…
          </p>
        </Playground.Item>
        <Playground.Item caption="md · label-14">
          <p className="flex items-center gap-2 text-label-14 text-secondary">
            <Spinner aria-hidden />
            Loading members…
          </p>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-in-a-button"
        title="In a button"
        description="Use Button's loading, not a spinner of your own. It takes the leading icon's place and blocks clicks, so the action can't run twice."
        code={[`<Button loading>Saving</Button>`, `<Button variant="cta" loading>Publishing</Button>`].join("\n")}
      >
        <Playground.Item caption="loading">
          <Button loading>Saving</Button>
        </Playground.Item>
        <Playground.Item caption="cta · loading">
          <Button variant="cta" loading>
            Publishing
          </Button>
        </Playground.Item>
      </Playground>
    </div>
  );
}

const SKELETON_SURFACE = "w-80 max-w-full rounded-md bg-primary p-1 material-flat";
const SKELETON_NAMES = ["w-28", "w-36", "w-24"];

function MemberRows({ loading }: { loading: boolean }) {
  return (
    <div aria-busy={loading || undefined} className="flex flex-col">
      {MEMBERS.slice(0, 3).map((m, i) => (
        <div key={m.id} className="flex items-center gap-2.5 px-2 py-2">
          {loading ? <Skeleton shape="circle" className="size-avatar-md" /> : <Avatar name={m.name} size="md" />}
          {loading ? (
            <div className="flex flex-col">
              <Skeleton className={`my-1 h-3 ${SKELETON_NAMES[i]}`} />
              <Skeleton className="my-1 h-2 w-32" />
            </div>
          ) : (
            <div className="flex flex-col">
              <span className="text-label-14-medium">{m.name}</span>
              <span className="text-label-12 text-tertiary">{m.email}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function SkeletonSpecimen() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-shapes"
        title="Shapes"
        description="Rect, the default, for lines of text, thumbnails and controls; circle for avatars. Size it with className, like what it stands for."
        code={[`<Skeleton className="h-3 w-40" />`, `<Skeleton className="h-16 w-24" />`, `<Skeleton shape="circle" className="size-avatar-md" />`].join("\n")}
      >
        <Playground.Item caption="rect · a line">
          <Skeleton className="h-3 w-40" />
        </Playground.Item>
        <Playground.Item caption="rect · a thumbnail">
          <Skeleton className="h-16 w-24" />
        </Playground.Item>
        <Playground.Item caption="circle">
          <Skeleton shape="circle" className="size-avatar-md" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-list"
        title="In a list"
        description="Rows in the shape of the members list: a circle for each avatar, a bar for the name and one for the email, each as tall as its line. Switch to the content: nothing moves."
        actions={
          <Button size="sm" onClick={() => setLoading((l) => !l)}>
            {loading ? "Show content" : "Show skeletons"}
          </Button>
        }
        code={[
          `<div aria-busy className="flex items-center gap-2.5">`,
          `  <Skeleton shape="circle" className="size-avatar-md" />`,
          `  <div className="flex flex-col">`,
          `    <Skeleton className="my-1 h-3 w-28" /> {/* a 20px line, label-14 */}`,
          `    <Skeleton className="my-1 h-2 w-32" /> {/* a 16px line, label-12 */}`,
          `  </div>`,
          `</div>`,
        ].join("\n")}
      >
        <div className={SKELETON_SURFACE}>
          <MemberRows loading={loading} />
        </div>
      </Playground>
      <Playground
        id="example-table"
        resizable
        title="In a table"
        description="The real header, and a few rows of skeleton cells. Each column keeps its alignment."
        code={[
          `<Table aria-label="Members" aria-busy>`,
          `  <TableHeader>…</TableHeader>`,
          `  <TableBody>`,
          `    <TableRow>`,
          `      <TableCell><Skeleton className="my-1 h-3 w-16" /></TableCell>`,
          `      …`,
          `    </TableRow>`,
          `  </TableBody>`,
          `</Table>`,
        ].join("\n")}
      >
        <div aria-busy className="w-full">
          <Table aria-label="Members" frame className="w-full">
            <TableHeader>
              <TableColumn isRowHeader>Member</TableColumn>
              <TableColumn>Role</TableColumn>
              <TableColumn align="end">Last active</TableColumn>
            </TableHeader>
            <TableBody>
              {SKELETON_NAMES.map((w) => (
                <TableRow key={w} id={w}>
                  <TableCell>
                    <span className="flex items-center gap-2.5">
                      <Skeleton shape="circle" className="size-avatar-md" />
                      <span className="flex flex-col">
                        <Skeleton className={`my-1 h-3 ${w}`} />
                        <Skeleton className="my-1 h-2 w-32" />
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="my-1 h-3 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="my-1 ml-auto h-3 w-12" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Playground>
    </div>
  );
}

const ALERT_WIDTH = "w-120 max-w-full";

const ALERT_TONES = [
  { tone: "neutral", icon: <Clock />, text: "Drafts are kept for 30 days after their last change." },
  { tone: "info", icon: <Info />, text: "Claude is building a draft. It shows up here when it's ready." },
  { tone: "success", icon: <CheckCircle />, text: "v4 is published. Reviewers were told." },
  { tone: "warning", icon: <Warning />, text: "No one has reviewed this canvas in 30 days." },
  { tone: "danger", icon: <WarningCircle />, text: "Couldn't sync with the Payments repo." },
] as const;

function DismissibleAlert() {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert icon={<Clock />} className={ALERT_WIDTH} onDismiss={() => setOpen(false)}>
      Drafts are kept for 30 days after their last change.
    </Alert>
  ) : (
    <Button size="sm" onClick={() => setOpen(true)}>
      Show it again
    </Button>
  );
}

function AlertAfterAction() {
  const [state, setState] = useState<"idle" | "syncing" | "failed">("idle");
  const sync = () => {
    setState("syncing");
    setTimeout(() => setState("failed"), 800);
  };
  return (
    <div className={`${ALERT_WIDTH} flex flex-col items-start gap-3`}>
      <Button size="sm" loading={state === "syncing"} onClick={sync}>
        Sync now
      </Button>
      {state === "failed" ? (
        <Alert
          role="alert"
          tone="danger"
          icon={<WarningCircle />}
          className="self-stretch"
          actions={
            <Button size="sm" onClick={sync}>
              Retry
            </Button>
          }
        >
          Couldn&apos;t sync with the Payments repo.
        </Alert>
      ) : null}
    </div>
  );
}

function AlertSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-tones"
        title="Tones"
        description="Neutral for a note. A status tone when the message is a state, with an icon that says the same."
        code={ALERT_TONES.map(({ tone }) => `<Alert${tone === "neutral" ? "" : ` tone="${tone}"`} icon={<…/>}>…</Alert>`).join("\n")}
      >
        <div className={`${ALERT_WIDTH} flex flex-col gap-3`}>
          {ALERT_TONES.map(({ tone, icon, text }) => (
            <Alert key={tone} tone={tone} icon={icon}>
              {text}
            </Alert>
          ))}
        </div>
      </Playground>
      <Playground
        id="example-title"
        resizable
        title="With a title"
        description="A few words in medium, with the message under it. The icon lines up with the title, and the message wraps."
        code={[
          `<Alert tone="warning" icon={<Warning />} title="Claude is still building a draft">`,
          `  Reviews start when it's published. Until then, comments go on v3.`,
          `</Alert>`,
        ].join("\n")}
      >
        <Alert tone="warning" icon={<Warning />} title="Claude is still building a draft" className={ALERT_WIDTH}>
          Reviews start when it&apos;s published. Until then, comments go on v3.
        </Alert>
      </Playground>
      <Playground
        id="example-actions"
        resizable
        title="Actions"
        description="One or two small buttons at the end that fix or explain it. They take the alert's tone on their own."
        code={[
          `<Alert tone="danger" icon={<WarningCircle />} actions={<Button size="sm">Retry</Button>}>`,
          `  Couldn't sync with the Payments repo.`,
          `</Alert>`,
        ].join("\n")}
      >
        <div className={`${ALERT_WIDTH} flex flex-col gap-3`}>
          <Alert tone="danger" icon={<WarningCircle />} actions={<Button size="sm">Retry</Button>}>
            Couldn&apos;t sync with the Payments repo.
          </Alert>
          <Alert tone="info" icon={<Info />} title="v5 is building" actions={<Button size="sm">View draft</Button>}>
            Claude started it 2 minutes ago.
          </Alert>
        </div>
      </Playground>
      <Playground
        id="example-dismissible"
        title="Dismissible"
        description="A close button for a message the person can put away. Leave it out when the alert has to stay until its cause is fixed."
        code={[`<Alert icon={<Clock />} onDismiss={() => setOpen(false)}>`, `  Drafts are kept for 30 days after their last change.`, `</Alert>`].join("\n")}
      >
        <DismissibleAlert />
      </Playground>
      <Playground
        id="example-after-an-action"
        title="After an action"
        description="When it appears after something the person did, it's announced: role alert for warning or danger, status otherwise."
        code={[
          `{failed ? (`,
          `  <Alert role="alert" tone="danger" icon={<WarningCircle />} actions={<Button size="sm" onClick={sync}>Retry</Button>}>`,
          `    Couldn't sync with the Payments repo.`,
          `  </Alert>`,
          `) : null}`,
        ].join("\n")}
      >
        <AlertAfterAction />
      </Playground>
    </div>
  );
}

type ToastOptions = Parameters<ReturnType<typeof useToast>["add"]>[0];

function ToastButton({ options, children }: { options: ToastOptions; children: ReactNode }) {
  const toast = useToast();
  return (
    <Button size="sm" onClick={() => toast.add(options)}>
      {children}
    </Button>
  );
}

function ArchiveWithUndo() {
  const toast = useToast();
  const archive = () => {
    const id = toast.add({
      title: "Canvas archived",
      actionProps: {
        children: "Undo",
        onClick: () => {
          toast.close(id);
          toast.add({ title: "Canvas restored" });
        },
      },
    });
  };
  return (
    <Button size="sm" onClick={archive}>
      Archive canvas
    </Button>
  );
}

function PublishWithPromise({ fail = false }: { fail?: boolean }) {
  const toast = useToast();
  const publish = () => {
    const run = new Promise<void>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("Card form has a render error.")) : resolve()), 1500));
    toast
      .promise(run, {
        loading: "Publishing v4…",
        success: { title: "v4 is published", description: "Reviewers were told." },
        error: (e: Error) => ({ title: "Couldn't publish v4", description: e.message, timeout: 0, priority: "high" }),
      })
      .catch(() => {});
  };
  return (
    <Button size="sm" onClick={publish}>
      {fail ? "Publish with an error" : "Publish v4"}
    </Button>
  );
}

function ShowThree() {
  const toast = useToast();
  const show = () =>
    ["Link copied", "Comment resolved", "Priya Rao joined the canvas"].forEach((title, i) => setTimeout(() => toast.add({ title }), i * 200));
  return (
    <Button size="sm" onClick={show}>
      Show three
    </Button>
  );
}

const TOAST_TYPES = [
  { type: "neutral", title: "Link copied" },
  { type: "info", title: "Review requested from Priya Rao" },
  { type: "success", title: "v4 is published" },
  { type: "warning", title: "Claude lost its connection. Trying again…" },
  { type: "danger", title: "Couldn't publish v4" },
] as const;

function ToastSpecimen() {
  return (
    <ToastProvider>
      <div className="flex flex-col gap-6">
        <Playground
          id="example-types"
          title="Types"
          description="Neutral, the default, has no icon. A status type adds its icon in its color; the toast stays white. Toasts show in the bottom right corner of the window."
          code={[`const toast = useToast();`, ``, ...TOAST_TYPES.map(({ type, title }) => `toast.add({ ${type === "neutral" ? "" : `type: "${type}", `}title: "${title}" });`)].join("\n")}
        >
          {TOAST_TYPES.map(({ type, title }) => (
            <Playground.Item key={type} caption={type}>
              <ToastButton options={type === "neutral" ? { title } : { type, title }}>Show toast</ToastButton>
            </Playground.Item>
          ))}
        </Playground>
        <Playground
          id="example-description"
          title="With a description"
          description="One sentence under the title, in secondary. The icon lines up with the title, and long text wraps."
          code={[`toast.add({`, `  type: "success",`, `  title: "Comment resolved",`, `  description: "Maya Chen's comment on Card form moved to the resolved list.",`, `});`].join("\n")}
        >
          <ToastButton options={{ type: "success", title: "Comment resolved", description: "Maya Chen's comment on Card form moved to the resolved list." }}>
            Resolve comment
          </ToastButton>
        </Playground>
        <Playground
          id="example-action"
          title="Action"
          description="One small button that undoes or follows up. It has to be possible another way too, since the toast may close first."
          code={[
            `const id = toast.add({`,
            `  title: "Canvas archived",`,
            `  actionProps: { children: "Undo", onClick: () => { toast.close(id); restore(); } },`,
            `});`,
          ].join("\n")}
        >
          <ArchiveWithUndo />
        </Playground>
        <Playground
          id="example-promise"
          title="Something that takes a while"
          description="promise() shows a spinner until the promise settles, then the result. A failure stays until it's dismissed and is announced at once."
          code={[
            `toast.promise(publish(), {`,
            `  loading: "Publishing v4…",`,
            `  success: { title: "v4 is published", description: "Reviewers were told." },`,
            `  error: (e) => ({ title: "Couldn't publish v4", description: e.message, timeout: 0, priority: "high" }),`,
            `});`,
          ].join("\n")}
        >
          <Playground.Item caption="resolves">
            <PublishWithPromise />
          </Playground.Item>
          <Playground.Item caption="fails">
            <PublishWithPromise fail />
          </Playground.Item>
        </Playground>
        <Playground
          id="example-stack"
          title="Stack"
          description="Newest in front; the ones behind peek out above it. Hover or focus the stack to fan it out, which pauses their timers. Past three, the oldest leaves. Swipe one down or right to dismiss it."
          code={[`<ToastProvider limit={3}>`, `  <App />`, `</ToastProvider>`].join("\n")}
        >
          <ShowThree />
        </Playground>
      </div>
    </ToastProvider>
  );
}

// ---- Form controls --------------------------------------------------------------------

const TOPICS = [
  { value: "comments", label: "New comments", description: "On canvases you made or review." },
  { value: "mentions", label: "Mentions" },
  { value: "versions", label: "Published versions" },
];
const TOPIC_VALUES = TOPICS.map((t) => t.value);

/** A line that says a form went through, read out when it appears. */
function Sent({ children }: { children: ReactNode }) {
  return (
    <span role="status" className="text-label-13 text-secondary">
      {children}
    </span>
  );
}

function ParentCheckbox() {
  const [value, setValue] = useState<string[]>(["comments"]);
  return (
    <CheckboxGroup label="Email me about" value={value} onValueChange={setValue} allValues={TOPIC_VALUES} className="w-72 max-w-full">
      <Checkbox parent label="All notifications" />
      {TOPICS.map((t) => (
        <Checkbox key={t.value} value={t.value} label={t.label} className="pl-6" />
      ))}
    </CheckboxGroup>
  );
}

function CheckboxErrors() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  return (
    <Form
      errors={errors}
      onFormSubmit={(values) => {
        const none = !(values.topics as string[] | undefined)?.length;
        setErrors(none ? { topics: "Pick at least one, or turn emails off in Settings." } : {});
        setSaved(!none);
      }}
      className="w-80 max-w-full"
    >
      <CheckboxGroup label="Email me about" name="topics">
        {TOPICS.map((t) => (
          <Checkbox key={t.value} value={t.value} label={t.label} />
        ))}
      </CheckboxGroup>
      <Checkbox name="guidelines" required label="I agree to the review guidelines" error="Agree to the guidelines to go on." />
      <div className="flex items-center gap-3">
        <Button type="submit" variant="cta" onClick={() => setSaved(false)}>
          Save
        </Button>
        {saved ? <Sent>Saved.</Sent> : null}
      </div>
    </Form>
  );
}

function CheckboxSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-states"
        title="States"
        description="Off, on, and mixed for a parent with only some of its options on. Disabled mutes the box. Without a label beside it, as in a table row, pass aria-label."
        code={[
          `<Checkbox aria-label="Select Checkout redesign" />`,
          `<Checkbox aria-label="Select Checkout redesign" defaultChecked />`,
          `<Checkbox aria-label="Select all canvases" indeterminate />`,
          `<Checkbox aria-label="Select Checkout redesign" disabled />`,
          `<Checkbox aria-label="Select Checkout redesign" defaultChecked disabled />`,
        ].join("\n")}
      >
        <Playground.Item caption="off">
          <Checkbox aria-label="Select Checkout redesign" />
        </Playground.Item>
        <Playground.Item caption="on">
          <Checkbox aria-label="Select Checkout redesign" defaultChecked />
        </Playground.Item>
        <Playground.Item caption="mixed">
          <Checkbox aria-label="Select all canvases" indeterminate />
        </Playground.Item>
        <Playground.Item caption="disabled">
          <Checkbox aria-label="Select Checkout redesign" disabled />
        </Playground.Item>
        <Playground.Item caption="on · disabled">
          <Checkbox aria-label="Select Checkout redesign" defaultChecked disabled />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-label"
        resizable
        title="Label and description"
        description="The label after the box says what it turns on, and the whole row toggles it. A description under it says more. Long labels wrap under themselves, not under the box."
        code={[
          `<Checkbox label="Email me when a canvas I made gets its first review" defaultChecked />`,
          `<Checkbox label="Show resolved comments" description="They stay in the thread, dimmed." />`,
          `<Checkbox label="Off-system checks" description="An admin turns these on for the workspace." disabled />`,
        ].join("\n")}
      >
        <div className="flex w-80 max-w-full flex-col gap-3">
          <Checkbox label="Email me when a canvas I made gets its first review" defaultChecked />
          <Checkbox label="Show resolved comments" description="They stay in the thread, dimmed." />
          <Checkbox label="Off-system checks" description="An admin turns these on for the workspace." disabled />
        </div>
      </Playground>
      <Playground
        id="example-group"
        resizable
        title="Group"
        description="Checkboxes that belong together, under a legend that names them, one per line. They submit under the group's name, and its hint or error goes under them."
        code={[
          `<CheckboxGroup label="Email me about" name="topics" defaultValue={["comments", "mentions"]} description="One email a day at most.">`,
          `  <Checkbox value="comments" label="New comments" description="On canvases you made or review." />`,
          `  <Checkbox value="mentions" label="Mentions" />`,
          `  <Checkbox value="versions" label="Published versions" />`,
          `</CheckboxGroup>`,
        ].join("\n")}
      >
        <CheckboxGroup label="Email me about" name="topics" defaultValue={["comments", "mentions"]} description="One email a day at most." className="w-72 max-w-full">
          {TOPICS.map((t) => (
            <Checkbox key={t.value} value={t.value} label={t.label} description={t.description} />
          ))}
        </CheckboxGroup>
      </Playground>
      <Playground
        id="example-parent"
        resizable
        title="Parent"
        description="A first checkbox that turns every option on or off. It's mixed while only some are on. Its options sit under it, indented."
        code={[
          `const [value, setValue] = useState(["comments"]);`,
          ``,
          `<CheckboxGroup label="Email me about" value={value} onValueChange={setValue} allValues={["comments", "mentions", "versions"]}>`,
          `  <Checkbox parent label="All notifications" />`,
          `  <Checkbox value="comments" label="New comments" className="pl-6" />`,
          `  <Checkbox value="mentions" label="Mentions" className="pl-6" />`,
          `  <Checkbox value="versions" label="Published versions" className="pl-6" />`,
          `</CheckboxGroup>`,
        ].join("\n")}
      >
        <ParentCheckbox />
      </Playground>
      <Playground
        id="example-errors"
        resizable
        title="Errors"
        description="Submit to see them. A checkbox that has to be on says so under its label; a group's error goes under its options. Each clears once it's fixed."
        code={[
          `<Form errors={errors} onFormSubmit={save}>`,
          `  <CheckboxGroup label="Email me about" name="topics">…</CheckboxGroup>`,
          `  <Checkbox name="guidelines" required label="I agree to the review guidelines" error="Agree to the guidelines to go on." />`,
          `  <Button type="submit" variant="cta">Save</Button>`,
          `</Form>`,
        ].join("\n")}
      >
        <CheckboxErrors />
      </Playground>
    </div>
  );
}

const COMMENTERS = [
  { value: "members", label: "Members", description: "Anyone in the workspace." },
  { value: "reviewers", label: "Reviewers only", description: "People asked to review this canvas." },
  { value: "nobody", label: "Nobody", description: "Comments are off. Threads already there stay." },
];

const LEADS = [
  { value: "design", label: "Design lead" },
  { value: "engineering", label: "Engineering lead" },
  { value: "product", label: "Product lead" },
];

function RadioErrors() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Form onFormSubmit={(values) => setSent(LEADS.find((l) => l.value === values.lead)?.label ?? null)} className="w-72 max-w-full">
      <RadioGroup label="Who reviews it first" name="lead" required error="Choose who reviews it first.">
        {LEADS.map((l) => (
          <Radio key={l.value} value={l.value} label={l.label} />
        ))}
      </RadioGroup>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="cta" onClick={() => setSent(null)}>
          Request review
        </Button>
        {sent ? <Sent>Sent to the {sent.toLowerCase()}.</Sent> : null}
      </div>
    </Form>
  );
}

function RadioGroupSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-options"
        resizable
        title="Options"
        description="Two to five options, all in view, under a legend that names the choice. One is selected to start, the safest or most common. A description says what an option means; the hint goes under them all."
        code={[
          `<RadioGroup label="Who can comment" name="commenters" defaultValue="members" description="Change it any time in the canvas's settings.">`,
          `  <Radio value="members" label="Members" description="Anyone in the workspace." />`,
          `  <Radio value="reviewers" label="Reviewers only" description="People asked to review this canvas." />`,
          `  <Radio value="nobody" label="Nobody" description="Comments are off. Threads already there stay." />`,
          `</RadioGroup>`,
        ].join("\n")}
      >
        <RadioGroup
          label="Who can comment"
          name="commenters"
          defaultValue="members"
          description="Change it any time in the canvas's settings."
          className="w-72 max-w-full"
        >
          {COMMENTERS.map((c) => (
            <Radio key={c.value} value={c.value} label={c.label} description={c.description} />
          ))}
        </RadioGroup>
      </Playground>
      <Playground
        id="example-disabled"
        resizable
        title="Disabled"
        description="The whole group, when it can't be changed here; say why in its hint. Or one option, with the reason in its description."
        code={[
          `<RadioGroup label="Who can comment" defaultValue="members" description="Set by your admin." disabled>…</RadioGroup>`,
          ``,
          `<RadioGroup label="Who can see it" defaultValue="workspace">`,
          `  <Radio value="workspace" label="Everyone in the workspace" />`,
          `  <Radio value="reviewers" label="Reviewers only" />`,
          `  <Radio value="link" label="Anyone with the link" description="Turned off for this workspace." disabled />`,
          `</RadioGroup>`,
        ].join("\n")}
      >
        <Playground.Item caption="group" className="w-60 max-w-full">
          <RadioGroup label="Who can comment" defaultValue="members" description="Set by your admin." disabled>
            {COMMENTERS.map((c) => (
              <Radio key={c.value} value={c.value} label={c.label} />
            ))}
          </RadioGroup>
        </Playground.Item>
        <Playground.Item caption="one option" className="w-60 max-w-full">
          <RadioGroup label="Who can see it" defaultValue="workspace">
            <Radio value="workspace" label="Everyone in the workspace" />
            <Radio value="reviewers" label="Reviewers only" />
            <Radio value="link" label="Anyone with the link" description="Turned off for this workspace." disabled />
          </RadioGroup>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-errors"
        resizable
        title="Errors"
        description="A choice people have to make starts with nothing selected and is required. Submit without picking: the error goes under the options and focus moves to them."
        code={[
          `<Form onFormSubmit={send}>`,
          `  <RadioGroup label="Who reviews it first" name="lead" required error="Choose who reviews it first.">`,
          `    <Radio value="design" label="Design lead" />`,
          `    <Radio value="engineering" label="Engineering lead" />`,
          `    <Radio value="product" label="Product lead" />`,
          `  </RadioGroup>`,
          `  <Button type="submit" variant="cta">Request review</Button>`,
          `</Form>`,
        ].join("\n")}
      >
        <RadioErrors />
      </Playground>
    </div>
  );
}

const ZOOM = { min: 25, max: 400, step: 25, format: { style: "unit", unit: "percent" } } as const;
const DAYS = { style: "unit", unit: "day", unitDisplay: "long" } as const;

function SliderSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-label"
        resizable
        title="Label and value"
        description="The label at the start and the value at the end, above the track. Drag the thumb, or press the track. Without a visible label, as between two icons, pass aria-label."
        code={[
          `<Slider label="Zoom" defaultValue={100} min={25} max={400} step={25} format={{ style: "unit", unit: "percent" }} />`,
          ``,
          `<MagnifyingGlassMinus />`,
          `<Slider aria-label="Zoom" defaultValue={100} min={25} max={400} step={25} />`,
          `<MagnifyingGlassPlus />`,
        ].join("\n")}
      >
        <Playground.Item caption="label · value" className={FILL_WIDE}>
          <Slider label="Zoom" defaultValue={100} {...ZOOM} />
        </Playground.Item>
        <Playground.Item caption="aria-label" className={FILL_WIDE}>
          <div className="flex items-center gap-3 text-tertiary [&>svg]:size-icon-md [&>svg]:shrink-0">
            <MagnifyingGlassMinus aria-hidden />
            <Slider aria-label="Zoom" defaultValue={100} {...ZOOM} className="flex-1" />
            <MagnifyingGlassPlus aria-hidden />
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-range"
        resizable
        title="Range"
        description="Two thumbs for a minimum and a maximum, with the fill between them. Name each thumb for screen readers."
        code={`<Slider label="Comments" defaultValue={[5, 30]} max={50} thumbLabels={["Fewest comments", "Most comments"]} />`}
      >
        <Playground.Item caption="range" className={FILL_WIDE}>
          <Slider label="Comments" defaultValue={[5, 30]} max={50} thumbLabels={["Fewest comments", "Most comments"]} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-steps"
        resizable
        title="Steps"
        description="A step that suits the unit keeps the values round: 25% for zoom, a day for a reminder. Format the value with its unit."
        code={[
          `<Slider label="Zoom" defaultValue={100} min={25} max={400} step={25} format={{ style: "unit", unit: "percent" }} />`,
          `<Slider label="Remind reviewers after" defaultValue={3} min={1} max={14} format={{ style: "unit", unit: "day", unitDisplay: "long" }} />`,
        ].join("\n")}
      >
        <Playground.Item caption="step 25" className={FILL_WIDE}>
          <Slider label="Zoom" defaultValue={100} {...ZOOM} />
        </Playground.Item>
        <Playground.Item caption="step 1 · days" className={FILL_WIDE}>
          <Slider label="Remind reviewers after" defaultValue={3} min={1} max={14} format={DAYS} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-disabled"
        resizable
        title="Disabled"
        description="A lighter track and a gray thumb and label. Say why nearby."
        code={`<Slider label="Zoom" defaultValue={100} min={25} max={400} step={25} format={{ style: "unit", unit: "percent" }} disabled />`}
      >
        <Playground.Item caption="disabled" className={FILL_WIDE}>
          <Slider label="Zoom" defaultValue={100} {...ZOOM} disabled />
        </Playground.Item>
      </Playground>
    </div>
  );
}

type CheckMode = "onSubmit" | "onBlur" | "onChange";
const CHECK_MODES: Array<{ value: CheckMode; label: string }> = [
  { value: "onSubmit", label: "On submit" },
  { value: "onBlur", label: "On blur" },
  { value: "onChange", label: "On change" },
];

function InviteForm() {
  const [mode, setMode] = useState<CheckMode>("onSubmit");
  const [sent, setSent] = useState<string | null>(null);
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <SegmentedControl
        label="When it checks"
        size="sm"
        options={CHECK_MODES}
        value={mode}
        onValueChange={(m) => {
          setMode(m);
          setSent(null);
        }}
        className="self-start"
      />
      {/* A new mode starts the form over. */}
      <Form key={mode} validationMode={mode} onFormSubmit={(values) => setSent(String(values.email))}>
        <Field label="Name" name="name" error="Enter their name.">
          <Input required placeholder="Maya Chen" />
        </Field>
        <Field label="Email" name="email" description="The invite goes here." error="Enter an email like name@slash.com.">
          <Input type="email" required placeholder="name@slash.com" />
        </Field>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="cta" onClick={() => setSent(null)}>
            Send invite
          </Button>
          {sent ? <Sent>Invite sent to {sent}.</Sent> : null}
        </div>
      </Form>
    </div>
  );
}

// Names the server already has, so the form can fail like a real one.
const TAKEN = ["checkout redesign", "card form"];

function RenameForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <Form
      errors={errors}
      onFormSubmit={(values) => {
        const name = String(values.name).trim();
        setSaving(true);
        setSaved(null);
        setTimeout(() => {
          setSaving(false);
          const taken = TAKEN.includes(name.toLowerCase());
          setErrors(taken ? { name: `There's already a canvas called “${name}”. Pick another name.` } : {});
          setSaved(taken ? null : name);
        }, 800);
      }}
      className="w-80 max-w-full"
    >
      <Field label="Canvas name" name="name" description="People see it in the canvases table." error="Enter a name.">
        <Input required defaultValue="Checkout redesign" />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="cta" loading={saving}>
          Save
        </Button>
        {saved ? <Sent>Renamed to {saved}.</Sent> : null}
      </div>
    </Form>
  );
}

function FormSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-validation"
        resizable
        title="Checks and errors"
        description="Submit empty, or with a broken email. Each error goes under its field, focus moves to the first, and an error clears once it's fixed. Pick when the fields are checked; on submit is the default."
        code={[
          `<Form validationMode="onSubmit" onFormSubmit={(values) => invite(values.email)}>`,
          `  <Field label="Name" name="name" error="Enter their name.">`,
          `    <Input required placeholder="Maya Chen" />`,
          `  </Field>`,
          `  <Field label="Email" name="email" description="The invite goes here." error="Enter an email like name@slash.com.">`,
          `    <Input type="email" required placeholder="name@slash.com" />`,
          `  </Field>`,
          `  <Button type="submit" variant="cta">Send invite</Button>`,
          `</Form>`,
        ].join("\n")}
      >
        <InviteForm />
      </Playground>
      <Playground
        id="example-server-errors"
        resizable
        title="Server errors"
        description="Save as it is: the name is taken. The button shows its spinner while the form saves, then the server's message goes under the field and replaces the field's own. Change the name to save it."
        code={[
          `const [errors, setErrors] = useState({});`,
          ``,
          `<Form errors={errors} onFormSubmit={async (values) => setErrors(await rename(values.name))}>`,
          `  <Field label="Canvas name" name="name" description="People see it in the canvases table." error="Enter a name.">`,
          `    <Input required defaultValue="Checkout redesign" />`,
          `  </Field>`,
          `  <Button type="submit" variant="cta" loading={saving}>Save</Button>`,
          `</Form>`,
        ].join("\n")}
      >
        <RenameForm />
      </Playground>
    </div>
  );
}

// ---- Patterns -------------------------------------------------------------------------

function ShellAccountBox() {
  return (
    <AccountBox
      name="Maya Chen"
      detail="maya@slash.com · via Google"
      status={{ label: "MCP", on: true }}
      summary={
        <dl className="grid grid-cols-[64px_1fr] gap-y-1 text-label-13">
          <dt className="text-tertiary">Role</dt>
          <dd>Builder</dd>
          <dt className="text-tertiary">Areas</dt>
          <dd>Expenses, Cards</dd>
        </dl>
      }
    >
      <MenuItem icon={<Sparkle />} meta="Claude Code · now">
        Connect MCP
      </MenuItem>
      <MenuItem icon={<GearSix />} meta="Settings">
        Members
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<SignOut />}>Sign out</MenuItem>
    </AccountBox>
  );
}

function ShellSidebar() {
  return (
    <Sidebar
      header={
        <>
          <SpaceSwitcher spaces={SPACES} defaultValue="app" />
          <IconButton icon={<MagnifyingGlass />} label="Search" />
        </>
      }
      footer={<ShellAccountBox />}
    >
      <NavSection>
        <NavItem href="#app-shell" icon={<ListBullets />} count={18} active>
          All canvases
        </NavItem>
        <NavItem href="#app-shell" icon={<CheckCircle />} count={3}>
          Needs my review
        </NavItem>
        <NavItem href="#app-shell" icon={<User />} count={6}>
          Assigned to me
        </NavItem>
        <NavItem href="#app-shell" icon={<Clock />}>
          Recently viewed
        </NavItem>
      </NavSection>
    </Sidebar>
  );
}

const CANVASES = [
  { id: "865", name: "Submission policy", area: "Expenses", who: "Maya Chen", changed: "Now", flags: 3 },
  { id: "879", name: "Platform onboarding prefill", area: "Onboarding", who: "Jonah Park", changed: "5h ago", flags: 0 },
  { id: "871", name: "Accounting fields", area: "Expenses", who: "Priya Rao", changed: "Yesterday", flags: 1 },
];

// The switcher's spaces: one shows but can't be picked, like a space that isn't built yet.
const SWITCHER_SPACES = SPACES.map((s) => (s.value === "marketing" ? { ...s, meta: "Soon", disabled: true } : s));

function AppShellSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-shell"
        resizable
        title="Shell"
        description="The frame every screen sits in: the sidebar, and the main panel with the page header and the page. Open the space switcher and the account box. Narrow it: the main panel gives way, the sidebar keeps its width."
        code={[
          `<AppShell`,
          `  sidebar={`,
          `    <Sidebar header={<SpaceSwitcher spaces={spaces} />} footer={<AccountBox name="Maya Chen" … />}>`,
          `      <NavSection>`,
          `        <NavItem href="/canvases" icon={<ListBullets />} count={18} active>All canvases</NavItem>`,
          `        …`,
          `      </NavSection>`,
          `    </Sidebar>`,
          `  }`,
          `>`,
          `  <PageHeader title="All canvases" count={18} actions={…}>…</PageHeader>`,
          `  …`,
          `</AppShell>`,
        ].join("\n")}
      >
        <ShellSpecimen />
      </Playground>
    </div>
  );
}

// ---- Sidebar ------------------------------------------------------------------------------

const SIDEBAR_AREAS = [
  { name: "Expenses", count: 9 },
  { name: "Cards", count: 5 },
  { name: "Onboarding", count: 4 },
  { name: "Accounting", count: 3 },
  { name: "Payments", count: 6 },
  { name: "Travel", count: 2 },
  { name: "Bill pay", count: 1 },
];

type SidebarOptions = { icons: boolean; counts: boolean; sectionLabel: boolean; search: boolean; headerButton: boolean; mcpStatus: boolean };

/** A space's whole sidebar, with switches for its options, like the playground's. */
function SpaceSidebar({ icons, counts, sectionLabel, search, headerButton, mcpStatus, className }: SidebarOptions & { className?: string }) {
  const [page, setPage] = useState("All canvases");
  const [query, setQuery] = useState("");
  const q = search ? query.trim().toLowerCase() : "";
  const shown = (name: string) => name.toLowerCase().includes(q);
  const top = (
    [
      ["All canvases", <ListBullets key="i" />, 18],
      ["Needs my review", <CheckCircle key="i" />, 3],
      ["Assigned to me", <User key="i" />, 6],
      ["Recently viewed", <Clock key="i" />, undefined],
    ] as const
  ).filter(([name]) => shown(name));
  const areas = SIDEBAR_AREAS.filter((a) => shown(a.name));
  const item = (name: string, icon: ReactNode, count?: number) => (
    <NavItem
      key={name}
      href="#sidebar"
      icon={icons ? icon : undefined}
      count={counts ? count : undefined}
      active={page === name}
      onClick={(e) => {
        e.preventDefault();
        setPage(name);
      }}
    >
      {name}
    </NavItem>
  );
  return (
    <Sidebar
      className={className}
      header={
        <>
          <SpaceSwitcher spaces={SPACES} defaultValue="app" />
          {headerButton ? <IconButton icon={<MagnifyingGlass />} label="Search" /> : null}
        </>
      }
      search={
        search ? (
          <Input
            size="sm"
            role="searchbox"
            icon={<MagnifyingGlass />}
            placeholder="Search"
            aria-label="Search this space"
            end={query ? <IconButton icon={<X />} label="Clear search" size="xs" variant="ghost" tooltip={false} onClick={() => setQuery("")} /> : null}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
          />
        ) : undefined
      }
      footer={
        <AccountBox name="Maya Chen" detail="maya@slash.com · via Google" status={mcpStatus ? { label: "MCP", on: true } : undefined}>
          <MenuItem icon={<Sparkle />} meta="Claude Code · now">
            Connect MCP
          </MenuItem>
          <MenuItem icon={<GearSix />} meta="Settings">
            Members
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<SignOut />}>Sign out</MenuItem>
        </AccountBox>
      }
    >
      {top.length ? <NavSection>{top.map(([name, icon, count]) => item(name, icon, count))}</NavSection> : null}
      {areas.length ? <NavSection label={sectionLabel ? "Areas" : undefined}>{areas.map((a) => item(a.name, <Folder />, a.count))}</NavSection> : null}
      {!top.length && !areas.length ? <p className="px-2 py-1.5 text-body-13 text-tertiary">No pages match “{query.trim()}”</p> : null}
    </Sidebar>
  );
}

function SidebarSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-sidebar"
        title="Sidebar"
        description="A space's whole sidebar: the space switcher, a search field, the nav, and the account box. Its nav is longer than the panel, so it scrolls between the search and the account box, which stay put. Type in the search: it filters the nav. Pick an item: it becomes the active one."
        code={[
          `<Sidebar`,
          `  header={<SpaceSwitcher spaces={spaces} value={space} onValueChange={go} />}`,
          `  search={<Input size="sm" role="searchbox" icon={<MagnifyingGlass />} placeholder="Search" value={query} onChange={…} end={…clear} />}`,
          `  footer={<AccountBox name="Maya Chen" status={{ label: "MCP", on: true }}>…</AccountBox>}`,
          `>`,
          `  <NavSection>`,
          `    <NavItem render={<Link href="/canvases" />} icon={<ListBullets />} count={18} active>All canvases</NavItem>`,
          `    …`,
          `  </NavSection>`,
          `  <NavSection label="Areas">…</NavSection>`,
          `</Sidebar>`,
        ].join("\n")}
      >
        <Playground.Item caption="long nav">
          <SpaceSidebar icons counts sectionLabel search headerButton={false} mcpStatus className="h-104" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-space-switcher"
        title="Space switcher"
        description="A ghost Select of spaces, with the current space's dark tile and name. Open it: each space shows its tile, name and a version or page count, and one that isn't built yet shows but can't be picked. With label=&quot;System&quot;, it switches systems."
        code={[
          `<SpaceSwitcher`,
          `  defaultValue="app"`,
          `  spaces={[`,
          `    { value: "app", name: "App design", icon: <Browser />, meta: "18 canvases" },`,
          `    …`,
          `    { value: "marketing", name: "Marketing website", icon: <BookOpen />, meta: "Soon", disabled: true },`,
          `  ]}`,
          `/>`,
        ].join("\n")}
      >
        <Playground.Item caption="disabled space" className="w-sidebar">
          <div className="flex w-full rounded-sm bg-primary p-2.5 material-flat">
            <SpaceSwitcher spaces={SWITCHER_SPACES} defaultValue="app" />
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-nav"
        title="Nav"
        description="Nav items under an optional section label, each with an icon and a count when it helps. The current page has a muted fill and a medium label. Seven items or fewer."
        code={[
          `<NavSection>`,
          `  <NavItem href="/canvases" icon={<ListBullets />} count={18} active>All canvases</NavItem>`,
          `  <NavItem href="/review" icon={<CheckCircle />} count={3}>Needs my review</NavItem>`,
          `</NavSection>`,
          `<NavSection label="Areas">`,
          `  <NavItem href="/areas/expenses">Expenses</NavItem>`,
          `</NavSection>`,
        ].join("\n")}
      >
        <Playground.Item caption="active · count · label" className="w-sidebar">
          <nav aria-label="Example" className="flex w-full flex-col gap-3 rounded-sm bg-primary p-2.5 material-flat">
            <NavSection>
              <NavItem href="#sidebar" icon={<ListBullets />} count={18} active>
                All canvases
              </NavItem>
              <NavItem href="#sidebar" icon={<CheckCircle />} count={3}>
                Needs my review
              </NavItem>
              <NavItem href="#sidebar" icon={<Clock />}>
                Recently viewed
              </NavItem>
            </NavSection>
            <NavSection label="Areas">
              <NavItem href="#sidebar" count={9}>
                Expenses
              </NavItem>
              <NavItem href="#sidebar" count={5}>
                Cards
              </NavItem>
            </NavSection>
          </nav>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-account-box"
        title="Account box"
        description="The person, and whether an AI client is using MCP. Open it: their role and areas, Connect MCP, Members and Sign out. It opens upward, from the bottom of the sidebar."
        code={[
          `<AccountBox`,
          `  name="Maya Chen"`,
          `  detail="maya@slash.com · via Google"`,
          `  status={{ label: "MCP", on: true }}`,
          `  summary={…}`,
          `>`,
          `  <MenuItem icon={<Sparkle />} meta="Claude Code · now">Connect MCP</MenuItem>`,
          `  …`,
          `</AccountBox>`,
        ].join("\n")}
      >
        <Playground.Item caption="MCP active" className="w-sidebar">
          <div className="w-full rounded-sm bg-primary p-2.5 material-flat">
            <ShellAccountBox />
          </div>
        </Playground.Item>
      </Playground>
    </div>
  );
}

const SIDEBAR_CONTROLS = {
  icons: control.boolean({ default: true, label: "Item icons" }),
  counts: control.boolean({ default: true, label: "Counts" }),
  sectionLabel: control.boolean({ default: true, label: "Section label" }),
  search: control.boolean({ default: true, label: "Search" }),
  headerButton: control.boolean({ default: false, label: "Header button" }),
  mcpStatus: control.boolean({ default: true, label: "MCP status" }),
};

function SidebarPlayground() {
  return (
    <Playground
      title="Sidebar"
      name="Sidebar"
      controls={SIDEBAR_CONTROLS}
      code={(p) =>
        [
          `<Sidebar`,
          p.headerButton
            ? `  header={<><SpaceSwitcher spaces={spaces} /><IconButton icon={<MagnifyingGlass />} label="Search" /></>}`
            : `  header={<SpaceSwitcher spaces={spaces} />}`,
          ...(p.search ? [`  search={<Input size="sm" role="searchbox" icon={<MagnifyingGlass />} placeholder="Search" … />}`] : []),
          `  footer={<AccountBox name="Maya Chen"${p.mcpStatus ? ` status={{ label: "MCP", on: true }}` : ""}>…</AccountBox>}`,
          `>`,
          `  <NavSection>`,
          `    <NavItem href="/canvases"${p.icons ? ` icon={<ListBullets />}` : ""}${p.counts ? ` count={18}` : ""} active>All canvases</NavItem>`,
          `    …`,
          `  </NavSection>`,
          `  <NavSection${p.sectionLabel ? ` label="Areas"` : ""}>…</NavSection>`,
          `</Sidebar>`,
        ].join("\n")
      }
    >
      {(p) => (
        <Playground.Item caption="sidebar">
          <SpaceSidebar {...p} className="h-104" />
        </Playground.Item>
      )}
    </Playground>
  );
}

/** The whole shell, 448px tall so it fits a canvas: the sidebar, a list page's header and its table. */
function ShellSpecimen() {
  return (
    <AppShell className="h-112 w-full rounded-md" sidebar={<ShellSidebar />}>
      <PageHeader title="All canvases" count={18} actions={<Button variant="cta" icon={<Plus />}>New canvas</Button>}>
        <Input aria-label="Search canvases" placeholder="Search canvases" icon={<MagnifyingGlass />} className="w-64" />
        <Button iconEnd={<CaretDown />}>Assigned to</Button>
        <Button iconEnd={<CaretDown />}>Area</Button>
      </PageHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Table aria-label="Canvases" onRowAction={() => {}}>
            <TableHeader>
              <TableColumn isRowHeader>Canvas</TableColumn>
              <TableColumn>Area</TableColumn>
              <TableColumn align="end">Changed</TableColumn>
            </TableHeader>
            <TableBody items={CANVASES}>
              {(c) => (
                <TableRow id={c.id}>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      <Avatar icon={<Browser />} shape="square" />
                      <span className="flex items-center gap-2">
                        <span className="text-label-14-medium">{c.name}</span>
                        <span className="text-label-12 text-tertiary">DES-{c.id}</span>
                        {c.flags ? (
                          <Badge size="sm" tone="warning" icon={<Flag />}>
                            {c.flags} off-system
                          </Badge>
                        ) : null}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge>{c.area}</Badge>
                  </TableCell>
                  <TableCell className="text-secondary">
                    {c.changed}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
      </div>
    </AppShell>
  );
}

/** A page header sits at the top of the main panel; on a canvas, on a panel of its own. */
const HEADER_SURFACE = "w-full rounded-md bg-primary material-flat";

const SEARCH_PEOPLE_CODE = [
  `  <Input`,
  `    aria-label="Search people"`,
  `    placeholder="Search people"`,
  `    icon={<MagnifyingGlass />}`,
  `    className="w-64"`,
  `  />`,
];

const MEMBERS_TOOLBAR = (
  <>
    <Input aria-label="Search people" placeholder="Search people" icon={<MagnifyingGlass />} className="w-64" />
    <Button iconEnd={<CaretDown />}>Role</Button>
    <SegmentedControl label="Show" className="ml-auto" options={SHOW} />
  </>
);

const ENTRY_META = (
  <>
    <Badge dot="warning">experimental</Badge>
    <Badge>v0.1.0</Badge>
  </>
);

const ENTRY_ACTIONS = (
  <>
    <SegmentedControl
      label="View"
      size="sm"
      options={[
        { value: "human", label: "Human" },
        { value: "agent", label: "Agent" },
      ]}
    />
    <IconButton icon={<ArrowUpRight />} label="Open source file" />
  </>
);

function PageHeaderSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-list"
        resizable
        title="A list page"
        description="The title and how many things the page lists, the CTA at the end, and a toolbar under it for search, filters and a segmented control. Narrow it: the toolbar wraps."
        code={[
          `<PageHeader`,
          `  title="Members"`,
          `  count={24}`,
          `  actions={<Button variant="cta" icon={<Plus />}>Invite</Button>}`,
          `>`,
          ...SEARCH_PEOPLE_CODE,
          `  <Button iconEnd={<CaretDown />}>Role</Button>`,
          `  <SegmentedControl label="Show" className="ml-auto" options={show} />`,
          `</PageHeader>`,
        ].join("\n")}
      >
        <div className={HEADER_SURFACE}>
          <PageHeader title="Members" count={24} actions={<Button variant="cta" icon={<Plus />}>Invite</Button>}>
            {MEMBERS_TOOLBAR}
          </PageHeader>
        </div>
      </Playground>
      <Playground
        id="example-detail"
        resizable
        title="A detail page"
        description="Breadcrumbs back up before the title, a badge or two after it, like a status and a version, and the page's own actions at the end."
        code={[
          `<PageHeader`,
          `  breadcrumbs={[<Breadcrumb key="components" render={<Link href="/components" />}>Components</Breadcrumb>]}`,
          `  title="Button"`,
          `  meta={<><Badge dot="warning">experimental</Badge><Badge>v0.1.0</Badge></>}`,
          `  actions={<IconButton icon={<ArrowUpRight />} label="Open source file" />}`,
          `/>`,
        ].join("\n")}
      >
        <div className={HEADER_SURFACE}>
          <PageHeader
            breadcrumbs={[
              <Breadcrumb key="components" href="#page-header">
                Components
              </Breadcrumb>,
            ]}
            title="Button"
            meta={ENTRY_META}
            actions={ENTRY_ACTIONS}
          />
        </div>
      </Playground>
      <Playground
        id="example-title-only"
        resizable
        title="Title only"
        description="Every page has one page header, even with nothing else in it, like Settings. Don't repeat the space's name; the switcher already says it."
        code={`<PageHeader title="Settings" />`}
      >
        <div className={HEADER_SURFACE}>
          <PageHeader title="Settings" />
        </div>
      </Playground>
    </div>
  );
}

// ---- Playgrounds -----------------------------------------------------------------------

const BUTTON_CONTROLS = {
  children: control.text("Save draft", { label: "Label" }),
  variant: control.enum(["default", "cta", "ghost", "danger", "danger-bold"]),
  // For a button on a surface in a status tone, like an alert. Only default and ghost take it.
  tone: control.enum(["neutral", "info", "success", "warning", "danger"]),
  size: control.enum(["xs", "sm", "md", "lg"], { default: "md" }),
  icon: control.boolean({ label: "Leading icon", code: (on) => (on ? "icon={<Plus />}" : null) }),
  iconEnd: control.boolean({ label: "Trailing icon", code: (on) => (on ? "iconEnd={<CaretDown />}" : null) }),
  // A toggle that starts on; click it on the canvas to turn it off.
  toggle: control.boolean({ label: "Toggle, on", code: (on) => (on ? "defaultPressed" : null) }),
  disabled: control.boolean(),
  loading: control.boolean(),
};

function ButtonPlayground() {
  return (
    <Playground title="Button" name="Button" controls={BUTTON_CONTROLS}>
      {(p) => (
        <Button
          key={String(p.toggle)}
          variant={p.variant}
          tone={p.tone}
          size={p.size}
          icon={p.icon ? <Plus /> : undefined}
          iconEnd={p.iconEnd ? <CaretDown /> : undefined}
          defaultPressed={p.toggle || undefined}
          disabled={p.disabled}
          loading={p.loading}
        >
          {p.children || "Button"}
        </Button>
      )}
    </Playground>
  );
}

const BADGE_CONTROLS = {
  children: control.text("Pending", { label: "Label" }),
  variant: control.enum(["default", "outlined"]),
  tone: control.enum(["neutral", "info", "success", "warning", "danger"]),
  size: control.enum(["sm", "md"], { default: "md" }),
  dot: control.enum(["none", "success", "info", "warning", "danger"], {
    label: "Status dot",
    code: (d) => (d === "none" ? null : `dot="${d}"`),
  }),
  icon: control.boolean({ code: (on) => (on ? "icon={<Flag />}" : null) }),
};

function BadgePlayground({ id, title = "Badge", description }: { id?: string; title?: string; description?: string }) {
  return (
    <Playground id={id} title={title} description={description} name="Badge" controls={BADGE_CONTROLS}>
      {(p) => (
        <Badge
          variant={p.variant}
          tone={p.tone}
          size={p.size}
          dot={p.dot === "none" ? undefined : p.dot}
          icon={p.icon ? <Flag /> : undefined}
        >
          {p.children || "Badge"}
        </Badge>
      )}
    </Playground>
  );
}

const AVATAR_CONTROLS = {
  // Always in the code: it's the initials and the accessible name.
  name: control.text("Maya Chen", { code: (v) => (v ? `name="${v}"` : null) }),
  variant: control.enum(["default", "outlined"]),
  tone: control.enum(["neutral", "info", "success", "warning", "danger"]),
  shape: control.enum(["round", "square"]),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  icon: control.boolean({ label: "Icon tile", code: (on) => (on ? "icon={<Browser />}" : null) }),
  src: control.boolean({ label: "Photo", code: (on) => (on ? `src="${MOCK_PHOTO}"` : null) }),
  inverse: control.boolean(),
};

function AvatarPlayground() {
  return (
    <Playground title="Avatar" name="Avatar" controls={AVATAR_CONTROLS}>
      {(p) => (
        <Avatar
          name={p.name || undefined}
          variant={p.variant}
          tone={p.tone}
          shape={p.shape}
          size={p.size}
          icon={p.icon ? <Browser /> : undefined}
          src={p.src ? MOCK_PHOTO : undefined}
          inverse={p.inverse}
        />
      )}
    </Playground>
  );
}

const ICON_BUTTON_CONTROLS = {
  // The icon isn't a property here, but the code needs it, so it rides along with the label.
  label: control.text("Search", { code: (v) => `icon={<MagnifyingGlass />} label="${v || "Search"}"` }),
  variant: control.enum(["ghost", "muted", "secondary", "primary"]),
  size: control.enum(["xs", "sm", "md", "lg"], { default: "md" }),
  tooltip: control.boolean({ default: true }),
  // A toggle that starts on; click it on the canvas to turn it off.
  toggle: control.boolean({ label: "Toggle, on", code: (on) => (on ? "defaultPressed" : null) }),
  disabled: control.boolean(),
};

function IconButtonPlayground() {
  return (
    <Playground title="Icon button" name="IconButton" controls={ICON_BUTTON_CONTROLS}>
      {(p) => (
        <IconButton
          key={String(p.toggle)}
          icon={<MagnifyingGlass />}
          label={p.label || "Search"}
          variant={p.variant}
          size={p.size}
          tooltip={p.tooltip}
          defaultPressed={p.toggle || undefined}
          disabled={p.disabled}
        />
      )}
    </Playground>
  );
}

const INPUT_CONTROLS = {
  // A search box: the one input that may go without a Field, so it needs a name of its own.
  placeholder: control.text("Search canvases", { code: (v) => `aria-label="Search canvases"${v ? ` placeholder="${v}"` : ""}` }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  icon: control.boolean({ label: "Leading icon", code: (on) => (on ? "icon={<MagnifyingGlass />}" : null) }),
  end: control.boolean({ label: "End slot", code: (on) => (on ? `end={<Kbd size="sm">/</Kbd>}` : null) }),
  invalid: control.boolean(),
  disabled: control.boolean(),
};

function InputPlayground() {
  return (
    <Playground title="Input" name="Input" resizable controls={INPUT_CONTROLS}>
      {(p) => (
        <Input
          aria-label="Search canvases"
          placeholder={p.placeholder}
          size={p.size}
          icon={p.icon ? <MagnifyingGlass /> : undefined}
          end={p.end ? SLASH_KEY : undefined}
          invalid={p.invalid}
          disabled={p.disabled}
          className="w-80 max-w-full"
        />
      )}
    </Playground>
  );
}

const FIELD_CONTROLS = {
  label: control.text("Email"),
  description: control.text("Where review requests go.", { label: "Hint" }),
  error: control.text("Use a work email, like name@slash.com."),
  control: control.enum(["input", "select"]),
  invalid: control.boolean(),
  disabled: control.boolean(),
};

type FieldValues = PlaygroundValues<typeof FIELD_CONTROLS>;

/** A Field wraps its control, so its code is written out rather than made from one element. */
function fieldCode(p: FieldValues) {
  const props = [
    `label="${p.label || "Label"}"`,
    p.description && `description="${p.description}"`,
    p.invalid && "invalid",
    // The error only shows when invalid, so it's only in the code then.
    p.invalid && p.error && `error="${p.error}"`,
    p.disabled && "disabled",
  ].filter(Boolean) as string[];
  const child = p.control === "select" ? `<Select items={roles} placeholder="Role" />` : `<Input defaultValue="maya@" />`;
  // Props on lines of their own once they don't fit on one.
  const open = props.join(" ").length > 72 ? [`<Field`, ...props.map((s) => `  ${s}`), `>`] : [`<Field ${props.join(" ")}>`];
  return [...open, `  ${child}`, `</Field>`].join("\n");
}

function FieldPlayground() {
  return (
    <Playground title="Field" resizable controls={FIELD_CONTROLS} code={fieldCode}>
      {(p) => (
        <Field
          label={p.label || "Label"}
          description={p.description || undefined}
          error={p.error || undefined}
          invalid={p.invalid}
          disabled={p.disabled}
          className="w-80 max-w-full"
        >
          {p.control === "select" ? <Select items={ROLES} placeholder="Role" invalid={p.invalid} /> : <Input defaultValue="maya@" />}
        </Field>
      )}
    </Playground>
  );
}

const SELECT_CONTROLS = {
  placeholder: control.text("Role", { code: (v) => `aria-label="Role" items={roles}${v ? ` placeholder="${v}"` : ""}` }),
  defaultValue: control.enum(["none", "reviewer", "builder", "admin"], { label: "Value", code: (v) => (v === "none" ? null : `defaultValue="${v}"`) }),
  variant: control.enum(["default", "ghost"], { as: "segmented" }),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  icon: control.boolean({ code: (v) => (v ? "icon={<Funnel />}" : null) }),
  invalid: control.boolean(),
  disabled: control.boolean(),
};

function SelectPlayground() {
  return (
    <Playground title="Select" name="Select" resizable controls={SELECT_CONTROLS}>
      {(p) => (
        <Select
          // A new value from the properties starts it over; a pick on the canvas stays until then.
          key={p.defaultValue}
          aria-label="Role"
          items={ROLES}
          placeholder={p.placeholder || undefined}
          defaultValue={p.defaultValue === "none" ? null : p.defaultValue}
          variant={p.variant}
          size={p.size}
          icon={p.icon ? <Funnel /> : undefined}
          invalid={p.invalid}
          disabled={p.disabled}
          className="w-60 max-w-full"
        />
      )}
    </Playground>
  );
}

const COMBOBOX_CONTROLS = {
  placeholder: control.text("Search people", { code: (v) => `aria-label="Reviewer" items={team}${v ? ` placeholder="${v}"` : ""}` }),
  multiple: control.boolean(),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  icon: control.boolean({ code: (v) => (v ? "icon={<MagnifyingGlass />}" : null) }),
  invalid: control.boolean(),
  disabled: control.boolean(),
};

function ComboboxPlayground() {
  return (
    <Playground title="Combobox" name="Combobox" resizable controls={COMBOBOX_CONTROLS}>
      {(p) => {
        const shared = {
          "aria-label": "Reviewer",
          items: TEAM,
          placeholder: p.placeholder || undefined,
          size: p.size,
          icon: p.icon ? <MagnifyingGlass /> : undefined,
          empty: "No people match",
          invalid: p.invalid,
          disabled: p.disabled,
          className: "w-72 max-w-full",
        };
        return p.multiple ? <Combobox key="multiple" multiple {...shared} /> : <Combobox key="single" {...shared} />;
      }}
    </Playground>
  );
}

const CALENDAR_CONTROLS = {
  range: control.boolean({ code: (v) => (v ? `range aria-label="Review window"` : `aria-label="Due date"`) }),
  months: control.enum(["1", "2"], { code: (v) => (v === "2" ? "months={2}" : null) }),
  limits: control.boolean({ label: "Min, max and closed days", code: (v) => (v ? "min={opens} max={closes} isDateUnavailable={isClosed}" : null) }),
  readOnly: control.boolean(),
  disabled: control.boolean(),
};

function CalendarPlayground() {
  return (
    <Playground title="Calendar" name="Calendar" resizable controls={CALENDAR_CONTROLS}>
      {(p) => {
        const shared = {
          months: p.months === "2" ? 2 : 1,
          min: p.limits ? OPENS : undefined,
          max: p.limits ? CLOSES : undefined,
          isDateUnavailable: p.limits ? isClosed : undefined,
          readOnly: p.readOnly,
          disabled: p.disabled,
        } as const;
        return p.range ? (
          <Calendar key="range" range aria-label="Review window" defaultValue={REVIEW_WINDOW} {...shared} />
        ) : (
          <Calendar key="single" aria-label="Due date" defaultValue={DUE} {...shared} />
        );
      }}
    </Playground>
  );
}

const DATE_PICKER_CONTROLS = {
  label: control.text("Due date", { code: (v) => (v ? `label="${v}"` : `aria-label="Due date"`) }),
  range: control.boolean(),
  size: control.enum(["sm", "md", "lg"], { default: "md" }),
  description: control.boolean({ label: "Hint", code: (v) => (v ? `description="Reviewers see it on the canvas."` : null) }),
  invalid: control.boolean({ code: (v) => (v ? `invalid error="Pick a day after the version is published."` : null) }),
  readOnly: control.boolean(),
  disabled: control.boolean(),
};

function DatePickerPlayground() {
  return (
    <Playground title="Date picker" name="DatePicker" resizable controls={DATE_PICKER_CONTROLS}>
      {(p) => {
        const shared = {
          label: p.label || undefined,
          "aria-label": p.label ? undefined : "Due date",
          size: p.size,
          description: p.description ? "Reviewers see it on the canvas." : undefined,
          invalid: p.invalid,
          error: "Pick a day after the version is published.",
          readOnly: p.readOnly,
          disabled: p.disabled,
          className: "w-72 max-w-full",
        };
        return p.range ? <DatePicker key="range" range {...shared} /> : <DatePicker key="single" {...shared} />;
      }}
    </Playground>
  );
}

const PROGRESS_CONTROLS = {
  label: control.text("Uploading 3 screenshots", { code: (v) => (v ? `label="${v}"` : `aria-label="Uploading 3 screenshots"`) }),
  value: control.enum(["40", "0", "100", "unknown"], { code: (v) => (v === "unknown" ? "value={null}" : `value={${v}}`) }),
  showValue: control.boolean({ default: true, label: "Show value" }),
};

function ProgressPlayground() {
  return (
    <Playground title="Progress" name="Progress" resizable controls={PROGRESS_CONTROLS}>
      {(p) => (
        <Progress
          label={p.label || undefined}
          aria-label={p.label ? undefined : "Uploading 3 screenshots"}
          value={p.value === "unknown" ? null : Number(p.value)}
          showValue={p.showValue}
          className="w-72 max-w-full"
        />
      )}
    </Playground>
  );
}

const METER_CONTROLS = {
  label: control.text("Storage"),
  used: control.enum(["7.2", "4.8", "9.1", "10"], { label: "Used, in GB" }),
  meta: control.boolean({ default: true }),
  tone: control.enum(["neutral", "info", "success", "warning", "danger"], { as: "select" }),
};

function meterCode(p: PlaygroundValues<typeof METER_CONTROLS>) {
  const props = [
    p.label ? `label="${p.label}"` : `aria-label="Storage"`,
    `value={${p.used}} max={10}`,
    p.meta && `meta="${p.used} of 10 GB"`,
    p.tone !== "neutral" && `tone="${p.tone}"`,
  ].filter(Boolean);
  return `<Meter ${props.join(" ")} />`;
}

function MeterPlayground() {
  return (
    <Playground title="Meter" resizable controls={METER_CONTROLS} code={meterCode}>
      {(p) => (
        <Meter
          label={p.label || undefined}
          aria-label={p.label ? undefined : "Storage"}
          value={Number(p.used)}
          max={10}
          meta={p.meta ? `${p.used} of 10 GB` : undefined}
          tone={p.tone === "neutral" ? undefined : p.tone}
          className="w-72 max-w-full"
        />
      )}
    </Playground>
  );
}

// Overlay playgrounds: change a property, then open the popup again to see it.

const PLACEMENT = {
  side: control.enum(POPOVER_SIDES, { as: "segmented" }),
  align: control.enum(["start", "center", "end"]),
};

/** ` side="top" align="end"`, leaving out defaults. */
const placementCode = (p: { side: string; align: string }, defaults = { side: "bottom", align: "start" }) =>
  `${p.side === defaults.side ? "" : ` side="${p.side}"`}${p.align === defaults.align ? "" : ` align="${p.align}"`}`;

const MENU_CONTROLS = {
  ...PLACEMENT,
  icons: control.boolean({ label: "Item icons" }),
  meta: control.boolean({ label: "Item meta" }),
  disabled: control.boolean({ label: "Disabled item" }),
  destructive: control.boolean({ label: "Destructive item" }),
};

function menuCode(p: PlaygroundValues<typeof MENU_CONTROLS>) {
  const icon = (name: string) => (p.icons ? ` icon={<${name} />}` : "");
  return [
    `<Menu>`,
    `  <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" variant="secondary" />} />`,
    `  <MenuPopup${placementCode(p)}>`,
    `    <MenuItem${icon("PencilSimple")}>Rename</MenuItem>`,
    `    <MenuItem${icon("LinkSimple")}${p.meta ? ` meta="⌘L"` : ""}>Copy link</MenuItem>`,
    `    <MenuItem${icon("Copy")}${p.disabled ? " disabled" : ""}>Duplicate</MenuItem>`,
    ...(p.destructive ? [`    <MenuSeparator />`, `    <MenuItem${icon("Trash")} destructive>Delete canvas</MenuItem>`] : []),
    `  </MenuPopup>`,
    `</Menu>`,
  ].join("\n");
}

function MenuPlayground() {
  return (
    <Playground title="Menu" controls={MENU_CONTROLS} code={menuCode}>
      {(p) => (
        <Menu>
          <MenuTrigger render={<IconButton icon={<DotsThree />} label="More" variant="secondary" />} />
          <MenuPopup side={p.side} align={p.align} className="w-56">
            <MenuItem icon={p.icons ? <PencilSimple /> : undefined}>Rename</MenuItem>
            <MenuItem icon={p.icons ? <LinkSimple /> : undefined} meta={p.meta ? "⌘L" : undefined}>
              Copy link
            </MenuItem>
            <MenuItem icon={p.icons ? <Copy /> : undefined} disabled={p.disabled}>
              Duplicate
            </MenuItem>
            {p.destructive ? (
              <>
                <MenuSeparator />
                <MenuItem icon={p.icons ? <Trash /> : undefined} destructive>
                  Delete canvas
                </MenuItem>
              </>
            ) : null}
          </MenuPopup>
        </Menu>
      )}
    </Playground>
  );
}

const POPOVER_CONTROLS = {
  title: control.text("Links"),
  meta: control.boolean({ label: "Count" }),
  ...PLACEMENT,
};

function popoverCode(p: PlaygroundValues<typeof POPOVER_CONTROLS>) {
  const props = `${p.title ? ` title="${p.title}"` : ""}${p.meta ? ` meta={${LINKS.length}}` : ""}${placementCode(p)}`;
  return [
    `<Popover>`,
    `  <PopoverTrigger render={<Button size="sm" icon={<LinkSimple />} aria-label="${LINKS.length} links">${LINKS.length}</Button>} />`,
    `  <PopoverPopup${props}>…</PopoverPopup>`,
    `</Popover>`,
  ].join("\n");
}

function PopoverPlayground() {
  return (
    <Playground title="Popover" controls={POPOVER_CONTROLS} code={popoverCode}>
      {(p) => (
        <Popover>
          <PopoverTrigger
            render={
              <Button size="sm" icon={<LinkSimple />} aria-label={`${LINKS.length} links`}>
                {LINKS.length}
              </Button>
            }
          />
          <PopoverPopup title={p.title || undefined} meta={p.meta ? LINKS.length : undefined} side={p.side} align={p.align}>
            <LinkRows />
          </PopoverPopup>
        </Popover>
      )}
    </Playground>
  );
}

const DIALOG_CONTROLS = {
  title: control.text("Rename canvas"),
  description: control.boolean(),
  icon: control.boolean({ label: "Icon tile" }),
  actions: control.boolean({ default: true }),
  tray: control.enum(["none", "neutral", "info", "success", "warning", "danger"], { label: "Tray" }),
  trayTitle: control.boolean({ label: "Tray title", default: true }),
};

const DIALOG_DESCRIPTION = "People see the name in the canvases table and in links.";

// A message for each tray tone, about renaming a canvas. Mock content only.
const DIALOG_TRAYS = {
  neutral: { icon: <Info />, iconName: "Info", title: "Links keep working", text: "Old links to this canvas point to the new name." },
  info: { icon: <Info />, iconName: "Info", title: "Shared with 3 people", text: "They see the new name next time they open it." },
  success: { icon: <CheckCircle />, iconName: "CheckCircle", title: "Name is free", text: "No other canvas in Expenses uses it." },
  warning: { icon: <Warning />, iconName: "Warning", title: "Jonah is reviewing it", text: "He sees the new name when he reloads." },
  danger: { icon: <WarningCircle />, iconName: "WarningCircle", title: "2 docs embed it", text: "Their embeds stop showing it until they're updated." },
} as const;

function dialogCode(p: PlaygroundValues<typeof DIALOG_CONTROLS>) {
  const props = [p.icon && "icon={<PencilSimple />}", `title="${p.title || "Rename canvas"}"`, p.description && `description="${DIALOG_DESCRIPTION}"`].filter(
    Boolean,
  ) as string[];
  // Props on lines of their own once they don't fit on one.
  const open = props.join(" ").length > 64 ? [`  <DialogPopup`, ...props.map((s) => `    ${s}`), `  >`] : [`  <DialogPopup ${props.join(" ")}>`];
  const tray = p.tray === "none" ? null : DIALOG_TRAYS[p.tray];
  const trayProps = tray
    ? [p.tray !== "neutral" && `tone="${p.tray}"`, `icon={<${tray.iconName} />}`, p.trayTitle && `title="${tray.title}"`].filter(Boolean).join(" ")
    : "";
  return [
    `<Dialog>`,
    `  <DialogTrigger render={<Button icon={<PencilSimple />}>Rename canvas</Button>} />`,
    ...open,
    `    <DialogBody>`,
    `      <Field label="Name"><Input defaultValue="Submission policy" /></Field>`,
    `    </DialogBody>`,
    ...(p.actions
      ? [
          `    <DialogActions>`,
          `      <DialogClose render={<Button variant="ghost">Cancel</Button>} />`,
          `      <Button variant="cta">Rename</Button>`,
          `    </DialogActions>`,
        ]
      : []),
    ...(tray ? [`    <DialogTray ${trayProps}>`, `      ${tray.text}`, `    </DialogTray>`] : []),
    `  </DialogPopup>`,
    `</Dialog>`,
  ].join("\n");
}

function DialogPlayground() {
  return (
    <Playground title="Dialog" controls={DIALOG_CONTROLS} code={dialogCode}>
      {(p) => {
        const tray = p.tray === "none" ? null : DIALOG_TRAYS[p.tray];
        return (
          <Dialog>
            <DialogTrigger render={<Button icon={<PencilSimple />}>Rename canvas</Button>} />
            <DialogPopup
              title={p.title || "Rename canvas"}
              description={p.description ? DIALOG_DESCRIPTION : undefined}
              icon={p.icon ? <PencilSimple /> : undefined}
            >
              <DialogBody>
                <Field label="Name">
                  <Input defaultValue="Submission policy" />
                </Field>
              </DialogBody>
              {p.actions ? (
                <DialogActions>
                  <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                  <DialogClose render={<Button variant="cta">Rename</Button>} />
                </DialogActions>
              ) : null}
              {tray && p.tray !== "none" ? (
                <DialogTray tone={p.tray} icon={tray.icon} title={p.trayTitle ? tray.title : undefined}>
                  {tray.text}
                </DialogTray>
              ) : null}
            </DialogPopup>
          </Dialog>
        );
      }}
    </Playground>
  );
}

const DRAWER_CONTROLS = {
  title: control.text("Submission policy"),
  size: control.enum(["md", "lg"], { as: "segmented" }),
  description: control.boolean({ default: true }),
  actions: control.boolean(),
};

const DRAWER_DESCRIPTION = "Canvas in Expenses · v4";

function drawerCode(p: PlaygroundValues<typeof DRAWER_CONTROLS>) {
  const props = [`title="${p.title || "Submission policy"}"`, p.description && `description="${DRAWER_DESCRIPTION}"`, p.size !== "md" && `size="${p.size}"`].filter(
    Boolean,
  ) as string[];
  const open = props.join(" ").length > 64 ? [`  <DrawerPopup`, ...props.map((s) => `    ${s}`), `  >`] : [`  <DrawerPopup ${props.join(" ")}>`];
  return [
    `<Drawer>`,
    `  <DrawerTrigger render={<Button icon={<Info />}>Details</Button>} />`,
    ...open,
    `    <DrawerBody>…</DrawerBody>`,
    ...(p.actions
      ? [
          `    <DrawerActions>`,
          `      <DrawerClose render={<Button variant="ghost">Cancel</Button>} />`,
          `      <Button variant="cta">Save</Button>`,
          `    </DrawerActions>`,
        ]
      : []),
    `  </DrawerPopup>`,
    `</Drawer>`,
  ].join("\n");
}

function DrawerPlayground() {
  return (
    <Playground title="Drawer" controls={DRAWER_CONTROLS} code={drawerCode}>
      {(p) => (
        <Drawer>
          <DrawerTrigger render={<Button icon={<Info />}>Details</Button>} />
          <DrawerPopup title={p.title || "Submission policy"} description={p.description ? DRAWER_DESCRIPTION : undefined} size={p.size}>
            <DrawerBody>
              <CanvasDetails />
            </DrawerBody>
            {p.actions ? (
              <DrawerActions>
                <DrawerClose render={<Button variant="ghost">Cancel</Button>} />
                <DrawerClose render={<Button variant="cta">Save</Button>} />
              </DrawerActions>
            ) : null}
          </DrawerPopup>
        </Drawer>
      )}
    </Playground>
  );
}

const HOVER_CARD_CONTROLS = { ...PLACEMENT };

function HoverCardPlayground() {
  return (
    <Playground
      title="Hover card"
      controls={HOVER_CARD_CONTROLS}
      code={(p) =>
        [
          `<HoverCard>`,
          `  <HoverCardTrigger href="/people/maya">Maya Chen</HoverCardTrigger>`,
          `  <HoverCardPopup${placementCode(p)}>…</HoverCardPopup>`,
          `</HoverCard>`,
        ].join("\n")
      }
    >
      {(p) => (
        <p className="text-body-14 text-secondary">
          <HoverCard>
            <HoverCardTrigger href="#playground">Maya Chen</HoverCardTrigger>
            <HoverCardPopup side={p.side} align={p.align}>
              <PersonCard member={MEMBERS[0]} />
            </HoverCardPopup>
          </HoverCard>{" "}
          asked for changes.
        </p>
      )}
    </Playground>
  );
}

const ACCORDION_CONTROLS = {
  multiple: control.boolean(),
  icon: control.boolean({ label: "Icons" }),
  meta: control.boolean({ default: true }),
  disabled: control.boolean({ label: "A disabled item" }),
};

function AccordionPlayground() {
  return (
    <Playground
      title="Accordion"
      controls={ACCORDION_CONTROLS}
      code={(p) =>
        [
          `<Accordion${p.multiple ? " multiple" : ""}>`,
          ...CANVAS_CHECKS.map(
            (c, i) =>
              `  <AccordionItem value="${c.value}"${p.icon ? ` icon={<${c.iconName} />}` : ""} title="${c.title}"${p.meta ? ` meta="${c.meta}"` : ""}${p.disabled && i === 2 ? " disabled" : ""}>…</AccordionItem>`,
          ),
          `</Accordion>`,
        ].join("\n")
      }
    >
      {(p) => (
        <Accordion key={String(p.multiple)} multiple={p.multiple} className="w-96 max-w-full">
          {CANVAS_CHECKS.map((c, i) => (
            <AccordionItem
              key={c.value}
              value={c.value}
              icon={p.icon ? c.icon : undefined}
              title={c.title}
              meta={p.meta ? c.meta : undefined}
              disabled={p.disabled && i === 2}
            >
              {c.body}
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </Playground>
  );
}

const CANVAS_LINKS = [
  { url: "https://linear.app/slash/issue/DES-865/submission-policy" },
  { url: "https://www.notion.so/slash/card-policy-spec" },
  { url: "https://www.loom.com/share/submission-policy-walkthrough" },
  { url: "https://www.figma.com/design/submission-policy", label: "Explorations" },
];

// Canvases for Table's two-line cells and Filter's examples.
const TWO_LINE_ROWS = [
  { id: "865", title: "Submission policy", ticket: "DES-865", description: "Collect what the card policy needs and remind people until it's in.", assignee: "Maya Chen", updated: "Now" },
  { id: "879", title: "Platform onboarding prefill", ticket: "DES-879", description: "Prefill business details from Bask and Atlas so signup takes minutes.", assignee: "Jonah Park", updated: "5h ago" },
  { id: "871", title: "Accounting fields", ticket: "", description: "Require GL codes and memos on expenses above the policy limit.", assignee: "Priya Rao", updated: "Yesterday" },
];

const FILTER_PEOPLE: FilterItem[] = ["Maya Chen", "Jonah Park", "Priya Rao", "Ana Ruiz"].map((name) => ({ value: name, label: name, avatar: { name } }));
const FILTER_STATUSES: FilterItem[] = [
  { value: "in-progress", label: "In progress", dot: "info" },
  { value: "in-review", label: "Waiting for review", dot: "warning" },
  { value: "approved", label: "Approved", dot: "success" },
];
const FILTER_DATES: FilterItem[] = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

function FilterPlayground() {
  const [people, setPeople] = useState<string[]>(["Maya Chen"]);
  const [status, setStatus] = useState<string[]>([]);
  const [changed, setChanged] = useState<string | null>("30");
  return (
    <Playground
      code={[
        `<Filter label="Status" multiple items={statuses} value={status} onValueChange={setStatus} />`,
        `<Filter label="Assigned to" multiple items={people} value={assignees} onValueChange={setAssignees} />`,
        `<Filter label="Changed" items={ranges} value={changed} onValueChange={setChanged} />`,
      ].join("\n")}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Filter label="Status" multiple items={FILTER_STATUSES} value={status} onValueChange={setStatus} />
        <Filter label="Assigned to" multiple items={FILTER_PEOPLE} value={people} onValueChange={setPeople} />
        <Filter label="Changed" items={FILTER_DATES} value={changed} onValueChange={setChanged} />
      </div>
    </Playground>
  );
}

function FilterSpecimen() {
  const [one, setOne] = useState<string | null>(null);
  const [several, setSeveral] = useState<string[]>(["Maya Chen", "Priya Rao"]);
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-states"
        title="Empty and set"
        description="Empty, a filter is a dashed outline with its field's name. Set, it fills, says what it's set to, and an × clears it."
        code={[`<Filter label="Changed" items={ranges} value={null} … />`, `<Filter label="Changed" items={ranges} value="30" … />`].join("\n")}
      >
        <Playground.Item caption="empty">
          <Filter label="Changed" items={FILTER_DATES} value={null} onValueChange={() => {}} />
        </Playground.Item>
        <Playground.Item caption="set">
          <Filter label="Changed" items={FILTER_DATES} value="30" onValueChange={() => {}} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-one"
        title="One option"
        description="One option at a time, like a date range. Picking one closes the menu."
        code={`<Filter label="Changed" items={ranges} value={changed} onValueChange={setChanged} />`}
      >
        <Playground.Item caption="single">
          <Filter label="Changed" items={FILTER_DATES} value={one} onValueChange={setOne} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-several"
        title="Several options"
        description="Any number, like several people. The menu stays open while they're picked; the button shows the first and how many more."
        code={`<Filter label="Assigned to" multiple items={people} value={assignees} onValueChange={setAssignees} />`}
      >
        <Playground.Item caption="multiple · avatars">
          <Filter label="Assigned to" multiple items={FILTER_PEOPLE} value={several} onValueChange={setSeveral} />
        </Playground.Item>
      </Playground>
    </div>
  );
}

const TOC_ITEMS = [
  { id: "toc-playground", label: "Playground" },
  { id: "toc-spec-tree", label: "Spec tree" },
  { id: "toc-anatomy", label: "Anatomy" },
  { id: "toc-guidelines", label: "Guidelines" },
  { id: "toc-changelog", label: "Changelog" },
];

function TableOfContentsSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-beside"
        title="Beside a page"
        description="The page's sections, in a column to its right. Scroll the page; the section being read is marked on the rail."
        code={[`<TableOfContents items={[`, `  { id: "playground", label: "Playground" },`, `  { id: "spec-tree", label: "Spec tree" },`, `  …`, `]} />`].join("\n")}
      >
        <div className="flex h-72 w-full max-w-160 gap-8 overflow-y-auto rounded-md bg-primary p-6 material-flat">
          <div className="flex min-w-0 flex-1 flex-col gap-8">
            {TOC_ITEMS.map((item) => (
              <section key={item.id} id={item.id} className="flex scroll-mt-6 flex-col gap-2">
                <h3 className="text-heading-16-semibold">{item.label}</h3>
                <p className="text-body-14 text-secondary">What this part of a component page says, a few lines of it, so there&apos;s something to scroll past.</p>
                <div className="h-16 rounded-sm bg-secondary" />
              </section>
            ))}
          </div>
          <TableOfContents items={TOC_ITEMS} className="sticky top-0 w-40 shrink-0 self-start" />
        </div>
      </Playground>
      <Playground
        id="example-lines"
        title="As lines"
        description="At the edge of a wide page, so its canvases keep the full width: a line per section, the one being read longer. Hover the lines to see every section by name."
        code={`<TableOfContents appearance="lines" scope="#content" className="absolute top-1/2 right-3 -translate-y-1/2" />`}
      >
        <div className="relative h-72 w-full max-w-200 rounded-md bg-primary material-flat">
          <div className="h-full overflow-y-auto py-6 pr-14 pl-6">
            <div className="flex flex-col gap-8">
              {TOC_ITEMS.map((item) => (
                <section key={item.id} id={`${item.id}-lines`} className="flex scroll-mt-6 flex-col gap-2">
                  <h3 className="text-heading-16-semibold">{item.label}</h3>
                  <div className="h-24 rounded-sm bg-secondary" />
                </section>
              ))}
            </div>
          </div>
          <TableOfContents
            appearance="lines"
            items={TOC_ITEMS.map((item) => ({ ...item, id: `${item.id}-lines` }))}
            className="absolute top-1/2 right-3 -translate-y-1/2"
          />
        </div>
      </Playground>
    </div>
  );
}

const TIMESTAMP_AGES = [
  { label: "Under a minute", ago: 20 * 1000 },
  { label: "Under an hour", ago: 5 * 60 * 1000 },
  { label: "Under a day", ago: 3 * 60 * 60 * 1000 },
  { label: "The day before", ago: 30 * 60 * 60 * 1000 },
  { label: "Two to six days", ago: 4 * 24 * 60 * 60 * 1000 },
  { label: "A week or more", ago: 12 * 24 * 60 * 60 * 1000 },
  { label: "Another year", ago: 400 * 24 * 60 * 60 * 1000 },
];

function TimestampSpecimen() {
  // Counted back from when the page opened, so each row lands in its range.
  const [opened] = useState(() => Date.now());
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-rule"
        title="The words"
        description="Relative for the last week, then a date. Hover one for the exact date and time."
        code={`<Timestamp date={canvas.updatedAt} />`}
      >
        <div className="flex w-full max-w-100 flex-col">
          {TIMESTAMP_AGES.map((age) => (
            <div key={age.label} className="flex items-center justify-between border-b border-divider-secondary py-2 text-label-14 last:border-0">
              <span className="text-secondary">{age.label}</span>
              <Timestamp date={opened - age.ago} />
            </div>
          ))}
        </div>
      </Playground>
      <Playground
        id="example-day"
        title="To the day, with words before it"
        description="Day precision for dates kept to the day, like when someone was last active. A prefix for dates that need a verb."
        code={[`<Timestamp date={member.lastActiveAt} precision="day" />`, `<Timestamp date={invitation.createdAt} precision="day" prefix="Invited" />`].join("\n")}
      >
        <div className="flex flex-col items-center gap-2 text-label-14 text-secondary">
          <Timestamp date={opened - 2 * 60 * 60 * 1000} precision="day" />
          <Timestamp date={opened - 26 * 60 * 60 * 1000} precision="day" prefix="Invited" />
          <Timestamp date={opened - 3 * 24 * 60 * 60 * 1000} precision="day" prefix="Signed up" />
        </div>
      </Playground>
    </div>
  );
}

const TIMESTAMP_CONTROLS = {
  age: control.enum(TIMESTAMP_AGES.map((a) => a.label), { default: "Under an hour", label: "How long ago" }),
  precision: control.enum(["minute", "day"], { default: "minute", label: "Precision" }),
  prefix: control.enum(["None", "Invited", "changed"], { default: "None", label: "Prefix" }),
};

function TimestampPlayground() {
  // Counted back from when the page opened, like the examples below.
  const [opened] = useState(() => Date.now());
  const ago = (label: string) => TIMESTAMP_AGES.find((a) => a.label === label)?.ago ?? 0;
  return (
    <Playground
      title="Timestamp"
      controls={TIMESTAMP_CONTROLS}
      code={(p) =>
        `<Timestamp date={updatedAt}${p.precision === "day" ? ` precision="day"` : ""}${p.prefix === "None" ? "" : ` prefix="${p.prefix}"`} />`
      }
    >
      {(p) => (
        <span className="text-label-14">
          <Timestamp
            date={opened - ago(p.age)}
            precision={p.precision as "minute" | "day"}
            prefix={p.prefix === "None" ? undefined : p.prefix}
          />
        </span>
      )}
    </Playground>
  );
}

const LINK_CHIP_CONTROLS = {
  count: control.enum(["1", "2", "3", "4"], { default: "4", label: "Links" }),
  max: control.enum(["2", "3", "4"], { default: "3", label: "Max" }),
};

function LinkChipPlayground() {
  return (
    <Playground
      title="Link chip"
      controls={LINK_CHIP_CONTROLS}
      code={(p) => {
        const links = CANVAS_LINKS.slice(0, Number(p.count));
        return [
          `<LinkChips${p.max === "3" ? "" : ` max={${p.max}}`} links={[`,
          ...links.map((l) => `  { url: "${l.url}"${l.label ? `, label: "${l.label}"` : ""} },`),
          `]} />`,
        ].join("\n");
      }}
    >
      {(p) => <LinkChips links={CANVAS_LINKS.slice(0, Number(p.count))} max={Number(p.max)} />}
    </Playground>
  );
}

function LinkChipSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-apps"
        title="Apps"
        description="The logo and name come from the URL: the app's own logo, in its colors. Anything else shows its site with a link icon."
        code={[
          `<LinkChip href="https://linear.app/…" />`,
          `<LinkChip href="https://www.notion.so/…" />`,
          `<LinkChip href="https://www.loom.com/…" />`,
          `<LinkChip href="https://www.figma.com/…" />`,
          `<LinkChip href="https://github.com/…" />`,
          `<LinkChip href="https://example.com/…" />`,
        ].join("\n")}
      >
        <Playground.Item caption="by host">
          <div className="flex flex-wrap gap-1.5">
            {["https://linear.app/slash/issue/DES-865", "https://www.notion.so/slash/spec", "https://www.loom.com/share/walkthrough", "https://www.figma.com/design/file", "https://github.com/slash/app/pull/1", "https://example.com/brief"].map((href) => (
              <LinkChip key={href} href={href} />
            ))}
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-labels"
        title="Labels"
        description="A label says what the link is, when the app's name isn't enough, like two Notion pages."
        code={[`<LinkChip href="https://www.notion.so/…" label="Card policy spec" />`, `<LinkChip href="https://www.notion.so/…" label="Rollout plan" />`].join("\n")}
      >
        <Playground.Item caption="label">
          <div className="flex flex-wrap gap-1.5">
            <LinkChip href="https://www.notion.so/slash/card-policy-spec" label="Card policy spec" />
            <LinkChip href="https://www.notion.so/slash/rollout-plan" label="Rollout plan" />
          </div>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-canvas"
        title="Under a canvas's title"
        description="A canvas's links, under its description: three chips, then +1, which opens every link in a popover. Open it."
        code={[`<LinkChips links={canvas.links} />`].join("\n")}
      >
        <Playground.Item caption="LinkChips · +N">
          <div className="flex w-80 flex-col gap-2 rounded-md bg-primary p-3 material-flat">
            <span className="text-label-14-medium text-primary">Submission policy</span>
            <p className="text-body-13 text-secondary">Collect what the card policy needs and remind people until it&apos;s in.</p>
            <LinkChips links={CANVAS_LINKS} />
          </div>
        </Playground.Item>
      </Playground>
    </div>
  );
}

const KBD_CONTROLS = {
  children: control.text("K", { label: "Key" }),
  size: control.enum(["sm", "md"], { default: "md" }),
  // On to start, for ⌘K, but off is Kbd's own default: say it whenever it's on.
  meta: control.boolean({ label: "Command", default: true, code: (on) => (on ? "meta" : null) }),
  shift: control.boolean({ label: "Shift" }),
  alt: control.boolean({ label: "Option" }),
  ctrl: control.boolean({ label: "Control" }),
};

function KbdPlayground() {
  return (
    <Playground title="Kbd" name="Kbd" controls={KBD_CONTROLS}>
      {(p) => (
        <Kbd size={p.size} meta={p.meta} shift={p.shift} alt={p.alt} ctrl={p.ctrl}>
          {p.children}
        </Kbd>
      )}
    </Playground>
  );
}

const TOOLTIP_CONTROLS = {
  content: control.text("⌘L"),
  side: control.enum(TOOLTIP_SIDES, { as: "segmented" }),
  align: control.enum(["center", "start", "end"]),
};

function TooltipPlayground() {
  return (
    <Playground
      title="Tooltip"
      controls={TOOLTIP_CONTROLS}
      code={(p) =>
        [
          `<Tooltip content="${p.content}"${placementCode(p, { side: "top", align: "center" })}>`,
          `  <Button icon={<LinkSimple />}>Copy link</Button>`,
          `</Tooltip>`,
        ].join("\n")
      }
    >
      {(p) => (
        <Tooltip content={p.content || "⌘L"} side={p.side} align={p.align}>
          <Button icon={<LinkSimple />}>Copy link</Button>
        </Tooltip>
      )}
    </Playground>
  );
}

const TABS_CONTROLS = {
  count: control.boolean({ label: "Counts" }),
  disabled: control.boolean({ label: "Disabled tab" }),
};

function tabsCode(p: PlaygroundValues<typeof TABS_CONTROLS>) {
  return [
    `<Tabs defaultValue="overview">`,
    `  <TabList>`,
    ...CANVAS_TABS.map((t) => {
      const props = [`value="${t.value}"`, p.count && t.count !== undefined && `count={${t.count}}`, p.disabled && t.value === "checks" && "disabled"].filter(Boolean);
      return `    <Tab ${props.join(" ")}>${t.label}</Tab>`;
    }),
    `  </TabList>`,
    `  <TabPanel value="overview">…</TabPanel>`,
    `  …`,
    `</Tabs>`,
  ].join("\n");
}

function TabsPlayground() {
  return (
    <Playground title="Tabs" resizable controls={TABS_CONTROLS} code={tabsCode}>
      {(p) => <CanvasTabs counts={p.count} disabled={p.disabled} />}
    </Playground>
  );
}

const BREADCRUMBS_CONTROLS = {
  size: control.enum(["md", "lg"]),
  crumbs: control.enum(["2", "3", "4", "6"], { label: "Crumbs", default: "3" }),
  current: control.text("Comments", { label: "Current page" }),
  switcher: control.boolean({ label: "Switcher on the first" }),
};

/** Payments' siblings, for the playground's switcher. Mock data. */
const PROJECTS = [
  { value: "payments", name: "Payments" },
  { value: "onboarding", name: "Onboarding" },
  { value: "growth", name: "Growth" },
];

/** The playground's trail: the first crumbs of a canvas's trail, then the current page. */
const playgroundTrail = (p: PlaygroundValues<typeof BREADCRUMBS_CONTROLS>) => [...CANVAS_TRAIL.slice(0, Number(p.crumbs) - 1), p.current || "Comments"];

function breadcrumbsCode(p: PlaygroundValues<typeof BREADCRUMBS_CONTROLS>) {
  const lines = crumbsCode(playgroundTrail(p), p.size === "md" ? "" : ` size="${p.size}"`).split("\n");
  if (p.switcher) {
    lines[1] = `  <Breadcrumb render={<Link href="…" />} switcher={{ label: "Projects", items: projects, value: "payments", onValueChange: go }}>Payments</Breadcrumb>`;
  }
  return lines.join("\n");
}

function BreadcrumbsPlayground() {
  return (
    <Playground title="Breadcrumbs" resizable controls={BREADCRUMBS_CONTROLS} code={breadcrumbsCode}>
      {(p) => {
        const trail = crumbs(playgroundTrail(p));
        if (p.switcher) trail[0] = <SwitcherCrumb key="switcher" label="Projects" items={PROJECTS} />;
        return (
          <div className="flex w-full justify-center">
            <Breadcrumbs size={p.size}>{trail}</Breadcrumbs>
          </div>
        );
      }}
    </Playground>
  );
}

const SWITCH_CONTROLS = {
  label: control.text("Email me when a canvas needs my review", { code: (v) => (v ? `label="${v}"` : `aria-label="Email me"`) }),
  defaultChecked: control.boolean({ label: "On" }),
  disabled: control.boolean(),
};

function SwitchPlayground() {
  return (
    <Playground title="Switch" name="Switch" resizable controls={SWITCH_CONTROLS}>
      {(p) =>
        p.label ? (
          // A new starting value from the properties starts it over; a flip on the canvas stays until then.
          <Switch key={String(p.defaultChecked)} label={p.label} defaultChecked={p.defaultChecked} disabled={p.disabled} className="w-80 max-w-full" />
        ) : (
          <Switch key={String(p.defaultChecked)} aria-label="Email me" defaultChecked={p.defaultChecked} disabled={p.disabled} />
        )
      }
    </Playground>
  );
}

const SEGMENTED_CONTROLS = {
  size: control.enum(["md", "sm"]),
  iconOnly: control.boolean({ label: "Icons only" }),
  count: control.boolean({ label: "Counts" }),
  disabled: control.boolean({ label: "Disabled option" }),
};

function SegmentedPlayground() {
  return (
    <Playground
      title="Segmented control"
      controls={SEGMENTED_CONTROLS}
      code={(p) => {
        const props = [p.size !== "md" && `size="${p.size}"`, p.iconOnly && "iconOnly"].filter(Boolean);
        const options = (p.iconOnly ? LAYOUTS : SHOW).map((o, i) => {
          const parts = [`value: "${o.value}"`, `label: "${o.label}"`];
          if ("icon" in o) parts.push(`icon: <${o.value === "list" ? "Rows" : "SquaresFour"} />`);
          if (p.count && "count" in o && !p.iconOnly) parts.push(`count: ${o.count}`);
          if (p.disabled && i === 1) parts.push("disabled: true");
          return `    { ${parts.join(", ")} },`;
        });
        return [`<SegmentedControl`, `  label="${p.iconOnly ? "Layout" : "Show"}"`, ...props.map((s) => `  ${s}`), `  options={[`, ...options, `  ]}`, `/>`].join("\n");
      }}
    >
      {(p) => {
        const base = p.iconOnly ? LAYOUTS : p.count ? SHOW : SHOW_LABELS;
        const options = base.map((o, i) => ({ ...o, disabled: p.disabled && i === 1 }));
        return <SegmentedControl key={String(p.iconOnly)} label={p.iconOnly ? "Layout" : "Show"} size={p.size} iconOnly={p.iconOnly} options={options} />;
      }}
    </Playground>
  );
}

const CODE_BLOCK_CONTROLS = {
  // The first option is the component's default, plain text. The code it shows follows the language.
  language: control.enum(["text", "tsx", "yaml", "shell"], { code: (v) => (v === "text" ? "code={code}" : `language="${v}" code={code}`) }),
  title: control.text(""),
  copy: control.boolean({ default: true }),
  frame: control.boolean({ default: true }),
};

function CodeBlockPlayground() {
  return (
    <Playground title="Code block" name="CodeBlock" resizable controls={CODE_BLOCK_CONTROLS}>
      {(p) => (
        <CodeBlock
          language={p.language}
          code={SAMPLE_CODE[p.language]}
          title={p.title || undefined}
          copy={p.copy}
          frame={p.frame}
          // Off its frame it's on the dot grid; a fill keeps it readable.
          className={p.frame ? "w-full" : "w-full bg-primary"}
        />
      )}
    </Playground>
  );
}

const EMPTY_STATE_CONTROLS = {
  title: control.text("No canvases yet"),
  icon: control.boolean({ label: "Icon tile" }),
  description: control.boolean(),
  actions: control.enum(["none", "one", "two"]),
};

const EMPTY_DESCRIPTION = "Connect Claude and ask it to build one. It shows up here for review.";

function emptyStateCode(p: PlaygroundValues<typeof EMPTY_STATE_CONTROLS>) {
  const props = [p.icon && "icon={<Browser />}", `title="${p.title || "No canvases yet"}"`, p.description && `description="${EMPTY_DESCRIPTION}"`].filter(
    Boolean,
  ) as string[];
  const buttons = [
    ...(p.actions === "two" ? [`  <Button>Read the guide</Button>`] : []),
    ...(p.actions === "none" ? [] : [`  <Button variant="cta" icon={<Sparkle />}>Connect Claude</Button>`]),
  ];
  const open = props.join(" ").length > 64 ? [`<EmptyState`, ...props.map((s) => `  ${s}`), buttons.length ? `>` : `/>`] : [`<EmptyState ${props.join(" ")}${buttons.length ? ">" : " />"}`];
  return [...open, ...buttons, ...(buttons.length ? [`</EmptyState>`] : [])].join("\n");
}

function EmptyStatePlayground() {
  return (
    <Playground title="Empty state" resizable controls={EMPTY_STATE_CONTROLS} code={emptyStateCode}>
      {(p) => (
        <div className={EMPTY_SURFACE}>
          <EmptyState icon={p.icon ? <Browser /> : undefined} title={p.title || "No canvases yet"} description={p.description ? EMPTY_DESCRIPTION : undefined}>
            {p.actions === "none" ? null : (
              <>
                {p.actions === "two" ? <Button>Read the guide</Button> : null}
                <Button variant="cta" icon={<Sparkle />}>
                  Connect Claude
                </Button>
              </>
            )}
          </EmptyState>
        </div>
      )}
    </Playground>
  );
}

const ALERT_CONTROLS = {
  tone: control.enum(["neutral", "info", "success", "warning", "danger"], { default: "warning" }),
  icon: control.boolean({ default: true }),
  title: control.boolean({ default: true }),
  actions: control.boolean(),
  dismissible: control.boolean(),
};

const ALERT_ICONS = { neutral: <Clock />, info: <Info />, success: <CheckCircle />, warning: <Warning />, danger: <WarningCircle /> };
const ALERT_ICON_NAMES = { neutral: "Clock", info: "Info", success: "CheckCircle", warning: "Warning", danger: "WarningCircle" };
const ALERT_TITLE = "Claude is still building a draft";
const ALERT_MESSAGE = "Reviews start when it's published. Until then, comments go on v3.";

function alertCode(p: PlaygroundValues<typeof ALERT_CONTROLS>) {
  const props = [
    p.tone !== "neutral" && `tone="${p.tone}"`,
    p.icon && `icon={<${ALERT_ICON_NAMES[p.tone]} />}`,
    p.title && `title="${ALERT_TITLE}"`,
    p.actions && `actions={<Button size="sm">View draft</Button>}`,
    p.dismissible && `onDismiss={() => setOpen(false)}`,
  ].filter(Boolean) as string[];
  const open = props.length ? [`<Alert`, ...props.map((s) => `  ${s}`), `>`] : [`<Alert>`];
  return [...open, `  ${ALERT_MESSAGE}`, `</Alert>`].join("\n");
}

function AlertPlayground() {
  return (
    <Playground title="Alert" resizable controls={ALERT_CONTROLS} code={alertCode}>
      {(p) => (
        <Alert
          tone={p.tone}
          icon={p.icon ? ALERT_ICONS[p.tone] : undefined}
          title={p.title ? ALERT_TITLE : undefined}
          actions={p.actions ? <Button size="sm">View draft</Button> : undefined}
          onDismiss={p.dismissible ? () => {} : undefined}
          className={ALERT_WIDTH}
        >
          {ALERT_MESSAGE}
        </Alert>
      )}
    </Playground>
  );
}

const CHECKBOX_CONTROLS = {
  label: control.text("I agree to the review guidelines"),
  description: control.text("Reviewers follow them on every canvas."),
  checked: control.enum(["off", "on", "mixed"], { label: "Checked" }),
  invalid: control.boolean(),
  disabled: control.boolean(),
};
const CHECKBOX_ERROR = "Agree to the guidelines to go on.";

function checkboxCode(p: PlaygroundValues<typeof CHECKBOX_CONTROLS>) {
  const props = [
    p.label ? `label="${p.label}"` : `aria-label="Agree to the review guidelines"`,
    p.label && p.description && `description="${p.description}"`,
    p.checked === "on" && "defaultChecked",
    p.checked === "mixed" && "indeterminate",
    p.invalid && "invalid",
    // The error only shows with a label, when invalid.
    p.label && p.invalid && `error="${CHECKBOX_ERROR}"`,
    p.disabled && "disabled",
  ].filter(Boolean) as string[];
  return props.join(" ").length > 72 ? [`<Checkbox`, ...props.map((s) => `  ${s}`), `/>`].join("\n") : `<Checkbox ${props.join(" ")} />`;
}

function CheckboxPlayground() {
  return (
    <Playground title="Checkbox" resizable controls={CHECKBOX_CONTROLS} code={checkboxCode}>
      {(p) => (
        // A new starting value from the properties starts it over; a click on the canvas stays until then.
        <Checkbox
          key={p.checked}
          label={p.label || undefined}
          aria-label={p.label ? undefined : "Agree to the review guidelines"}
          description={p.description || undefined}
          defaultChecked={p.checked === "on"}
          indeterminate={p.checked === "mixed"}
          invalid={p.invalid}
          error={CHECKBOX_ERROR}
          disabled={p.disabled}
          className={p.label ? "w-80 max-w-full" : undefined}
        />
      )}
    </Playground>
  );
}

const SLIDER_CONTROLS = {
  label: control.text("Zoom"),
  showValue: control.boolean({ default: true, label: "Value" }),
  range: control.boolean(),
  step: control.enum(["25", "5", "1"], { label: "Step" }),
  disabled: control.boolean(),
};

function sliderCode(p: PlaygroundValues<typeof SLIDER_CONTROLS>) {
  const props = [
    p.label ? `label="${p.label}"` : `aria-label="Zoom"`,
    p.range ? `defaultValue={[100, 200]}` : `defaultValue={100}`,
    `min={25} max={400} step={${p.step}}`,
    `format={{ style: "unit", unit: "percent" }}`,
    p.range && `thumbLabels={["Minimum zoom", "Maximum zoom"]}`,
    p.label && !p.showValue && "showValue={false}",
    p.disabled && "disabled",
  ].filter(Boolean) as string[];
  return [`<Slider`, ...props.map((s) => `  ${s}`), `/>`].join("\n");
}

function SliderPlayground() {
  return (
    <Playground title="Slider" resizable controls={SLIDER_CONTROLS} code={sliderCode}>
      {(p) => (
        <Slider
          key={`${p.range}-${p.step}`}
          label={p.label || undefined}
          aria-label={p.label ? undefined : "Zoom"}
          defaultValue={p.range ? [100, 200] : 100}
          min={25}
          max={400}
          step={Number(p.step)}
          format={ZOOM.format}
          thumbLabels={["Minimum zoom", "Maximum zoom"]}
          showValue={p.showValue}
          disabled={p.disabled}
          className="w-80 max-w-full"
        />
      )}
    </Playground>
  );
}

const PAGE_HEADER_CONTROLS = {
  title: control.text("Members"),
  count: control.boolean(),
  breadcrumbs: control.boolean(),
  meta: control.boolean(),
  actions: control.boolean(),
  toolbar: control.boolean(),
};

function pageHeaderCode(p: PlaygroundValues<typeof PAGE_HEADER_CONTROLS>) {
  const props = [
    p.breadcrumbs && `breadcrumbs={[<Breadcrumb key="settings" render={<Link href="/settings" />}>Settings</Breadcrumb>]}`,
    `title="${p.title || "Members"}"`,
    p.count && "count={24}",
    p.meta && `meta={<Badge>Admin only</Badge>}`,
    p.actions && `actions={<Button variant="cta" icon={<Plus />}>Invite</Button>}`,
  ].filter(Boolean) as string[];
  const toolbar = p.toolbar
    ? [
        ...SEARCH_PEOPLE_CODE,
        `  <Button iconEnd={<CaretDown />}>Role</Button>`,
        `  <SegmentedControl label="Show" className="ml-auto" options={show} />`,
      ]
    : [];
  const end = toolbar.length ? ">" : "/>";
  const open = props.join(" ").length > 64 ? [`<PageHeader`, ...props.map((s) => `  ${s}`), end] : [`<PageHeader ${props.join(" ")}${toolbar.length ? ">" : " />"}`];
  return [...open, ...toolbar, ...(toolbar.length ? [`</PageHeader>`] : [])].join("\n");
}

function PageHeaderPlayground() {
  return (
    <Playground title="Page header" resizable controls={PAGE_HEADER_CONTROLS} code={pageHeaderCode}>
      {(p) => (
        <div className={HEADER_SURFACE}>
          <PageHeader
            breadcrumbs={
              p.breadcrumbs
                ? [
                    <Breadcrumb key="settings" href="#page-header">
                      Settings
                    </Breadcrumb>,
                  ]
                : undefined
            }
            title={p.title || "Members"}
            count={p.count ? 24 : undefined}
            meta={p.meta ? <Badge>Admin only</Badge> : undefined}
            actions={
              p.actions ? (
                <Button variant="cta" icon={<Plus />}>
                  Invite
                </Button>
              ) : undefined
            }
          >
            {p.toolbar ? MEMBERS_TOOLBAR : null}
          </PageHeader>
        </div>
      )}
    </Playground>
  );
}

/** The playground's own examples: each optional part on and off. The bare canvas comes first, since it can't have a title. */
function PlaygroundSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground id="example-canvas">
        <Playground.Item caption='dot="success"'>
          <Badge dot="success">Live</Badge>
        </Playground.Item>
        <Playground.Item caption='tone="warning"'>
          <Badge tone="warning" icon={<Flag />}>
            3 off-system
          </Badge>
        </Playground.Item>
      </Playground>
      <Playground
        id="example-header"
        title="Header"
        description="A title, and a line like this one when it helps. Without a title there's no header, as above. Under each thing, a caption with the prop value it shows."
      >
        <Playground.Item caption="sm">
          <Avatar name="Maya Chen" size="sm" />
        </Playground.Item>
        <Playground.Item caption="md">
          <Avatar name="Maya Chen" />
        </Playground.Item>
        <Playground.Item caption="lg">
          <Avatar name="Maya Chen" size="lg" />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-code-footer"
        title="Code footer"
        description="The code for what's on the canvas, with a copy button."
        code={`<Badge dot="success">Live</Badge>`}
      >
        <Playground.Item caption='dot="success"'>
          <Badge dot="success">Live</Badge>
        </Playground.Item>
      </Playground>
      <BadgePlayground
        id="example-properties"
        title="Properties"
        description="Controls beside the canvas, and the code they make. One per page, above the examples."
      />
    </div>
  );
}

// ---- Spec tree ------------------------------------------------------------------------

const leaf = (label: string, example: boolean, check: boolean): SpecTreeNode => ({ label, coverage: [example, check] });
const LANES = ["Example", "Check"];

// Mock coverage, part of the Table page in Paper.
const TABLE_TREE: SpecTreeNode = {
  label: "Table",
  children: [
    {
      label: "Row",
      children: [
        { label: "Interaction", children: [leaf("Normal", true, true), leaf("Hover", true, true), leaf("Selected", true, true)] },
        { label: "Actions", children: [leaf("Move up", true, false), leaf("Move down", true, false), leaf("Add new", true, true), leaf("Delete", true, true)] },
      ],
    },
    { label: "Keyboard support", children: [leaf("Enter", true, true), leaf("Tab", true, true), leaf("Arrow up", false, true)] },
  ],
};

// Badge's traits, as its own page shows them.
const BADGE_TREE: SpecTreeNode = {
  label: "Badge",
  children: [
    { label: "Variant", children: ["neutral", "info", "success", "warning", "danger"].map((label) => ({ label })) },
    { label: "Size", children: [{ label: "md" }, { label: "sm" }] },
    { label: "Status dot", children: ["success", "info", "warning", "danger"].map((label) => ({ label })) },
    { label: "Options", children: [{ label: "Icon" }] },
  ],
};

const NONE_TREE: SpecTreeNode = {
  label: "Button",
  children: [
    { label: "Keyboard", children: [leaf("Enter", true, true), leaf("Space", false, true)] },
    { label: "Errors", children: [{ label: "None", none: true }] },
  ],
};

function SpecTreeSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-lanes"
        resizable
        title="Lanes"
        description="A mark per lane on every case: a dot when it's covered, a ring when it's missing. The footer counts both."
        code={`<SpecTree tree={table} lanes={["Example", "Check"]} />`}
      >
        <SpecTree tree={TABLE_TREE} lanes={LANES} className="w-full" />
      </Playground>
      <Playground
        id="example-without-lanes"
        resizable
        title="Without lanes"
        description="The tree and the number of cases, as on every entry page until entries say what's covered."
        code={`<SpecTree tree={badge} />`}
      >
        <SpecTree tree={BADGE_TREE} className="w-full" />
      </Playground>
      <Playground
        id="example-none"
        resizable
        title="None"
        description="A case that doesn't apply: muted, with dashes, and left out of the counts."
        code={[
          `const errors = { label: "Errors", children: [{ label: "None", none: true }] };`,
          `<SpecTree tree={{ label: "Button", children: [keyboard, errors] }} lanes={["Example", "Check"]} />`,
        ].join("\n")}
      >
        <SpecTree tree={NONE_TREE} lanes={LANES} className="w-full" />
      </Playground>
    </div>
  );
}

// ---- Table playground -----------------------------------------------------------------

type CanvasStatus = "draft" | "review" | "changes" | "approved";

// Mock canvases. `order` is how recently each changed, for sorting by Updated.
const TABLE_ROWS: Array<{ id: string; name: string; summary: string; status: CanvasStatus; owner: string; flags: number; updated: string; order: number }> = [
  {
    id: "865",
    name: "Submission policy",
    summary: "Who can submit an expense, with which receipts, and what happens when one breaks the policy.",
    status: "review",
    owner: "Maya Chen",
    flags: 3,
    updated: "Now",
    order: 0,
  },
  {
    id: "858",
    name: "Expense approvals",
    summary: "Approve or send back an expense, with the receipt, the policy it breaks and who asked for it.",
    status: "changes",
    owner: "Jonah Park",
    flags: 2,
    updated: "2h ago",
    order: 1,
  },
  {
    id: "879",
    name: "Platform onboarding prefill",
    summary: "Fill in a new company's details from what they already gave us, so setup takes minutes.",
    status: "draft",
    owner: "Jonah Park",
    flags: 0,
    updated: "5h ago",
    order: 2,
  },
  {
    id: "871",
    name: "Accounting fields",
    summary: "Map each expense to its ledger account and tax code before it's exported.",
    status: "approved",
    owner: "Priya Rao",
    flags: 0,
    updated: "Yesterday",
    order: 3,
  },
  {
    id: "842",
    name: "Card limits",
    summary: "Raise a card's limit for a set time, then let it fall back on its own.",
    status: "approved",
    owner: "Theo Walsh",
    flags: 1,
    updated: "Nov 12",
    order: 4,
  },
  {
    id: "833",
    name: "Claude's notes",
    summary: "What Claude checked on this canvas and flagged.",
    status: "review",
    owner: "Priya Rao",
    flags: 5,
    updated: "Nov 8",
    order: 5,
  },
];

// A status is the one place a hue shows: blue for work in progress, orange for pending work, green for approved.
const CANVAS_STATUS: Record<CanvasStatus, { label: string; dot?: "info" | "warning" | "success" }> = {
  draft: { label: "Draft" },
  review: { label: "In review", dot: "info" },
  changes: { label: "Changes asked", dot: "warning" },
  approved: { label: "Approved", dot: "success" },
};

const TABLE_CONTROLS = {
  header: control.enum(["default", "muted", "visuallyHidden"], { as: "select" }),
  frame: control.boolean(),
  bare: control.boolean(),
  highlightRows: control.boolean(),
  columnDividers: control.boolean(),
  verticalAlign: control.enum(["middle", "baseline"]),
  summary: control.enum(["wrap", "nowrap", "truncate"], { default: "truncate", label: "Summary text" }),
  rows: control.enum(["static", "selectable", "checkboxes", "open"], { label: "Rows" }),
  sortable: control.boolean(),
  muted: control.boolean({ label: "Muted last row" }),
  dashed: control.boolean({ label: "Dashed last row" }),
  empty: control.boolean(),
};

type TableValues = PlaygroundValues<typeof TABLE_CONTROLS>;

/** The table is made of parts, so its code is written out rather than made from one element. */
function tableCode(p: TableValues) {
  const props = [
    `aria-label="Canvases"`,
    // Bare takes the frame's place.
    p.frame && !p.bare && "frame",
    p.bare && "bare",
    // Only a static table needs it; rows that open or can be picked hover anyway.
    p.highlightRows && p.rows === "static" && !p.sortable && "highlightRows",
    p.columnDividers && "columnDividers",
    p.verticalAlign !== "middle" && `verticalAlign="${p.verticalAlign}"`,
    p.rows === "selectable" && `selectionMode="single"`,
    p.rows === "checkboxes" && `selectionMode="multiple"`,
    p.rows === "open" && "onRowAction={open}",
    p.sortable && "sortDescriptor={sort} onSortChange={setSort}",
  ].filter(Boolean);
  const last = [p.muted && "muted", p.dashed && "dashed"].filter(Boolean);
  const sorts = p.sortable ? " allowsSorting" : "";
  return [
    `<Table ${props.join(" ")}>`,
    `  <TableHeader${p.header === "default" ? "" : ` ${p.header}`}>`,
    `    <TableColumn isRowHeader${sorts}>Canvas</TableColumn>`,
    `    <TableColumn${p.summary === "wrap" ? "" : ` ${p.summary}`}>Summary</TableColumn>`,
    `    <TableColumn>Status</TableColumn>`,
    `    <TableColumn nowrap>Owner</TableColumn>`,
    `    <TableColumn align="end"${sorts}>Flags</TableColumn>`,
    `    <TableColumn align="end"${sorts}>Updated</TableColumn>`,
    `  </TableHeader>`,
    ...(p.empty
      ? [`  <TableBody renderEmptyState={() => <EmptyState … />}>{[]}</TableBody>`]
      : [`  <TableBody>`, `    <TableRow>…</TableRow>`, `    <TableRow${last.length ? ` ${last.join(" ")}` : ""}>…</TableRow>`, `  </TableBody>`]),
    `</Table>`,
  ].join("\n");
}

// Its own component, so sorting can keep state.
function PlaygroundTable({ p }: { p: TableValues }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: "name", direction: "ascending" });
  const rows = useMemo(() => {
    if (!p.sortable) return TABLE_ROWS;
    const key = sort.column === "updated" ? "order" : sort.column === "flags" ? "flags" : "name";
    const sorted = [...TABLE_ROWS].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return sort.direction === "descending" ? sorted.reverse() : sorted;
  }, [p.sortable, sort]);
  const lastId = rows[rows.length - 1]?.id;
  return (
    <Table
      aria-label="Canvases"
      frame={p.frame}
      bare={p.bare}
      highlightRows={p.highlightRows}
      columnDividers={p.columnDividers}
      verticalAlign={p.verticalAlign}
      selectionMode={p.rows === "selectable" ? "single" : p.rows === "checkboxes" ? "multiple" : undefined}
      onRowAction={p.rows === "open" ? () => {} : undefined}
      sortDescriptor={p.sortable ? sort : undefined}
      onSortChange={p.sortable ? setSort : undefined}
      // Off the frame, a fill keeps it off the dot grid.
      className={p.frame && !p.bare ? "w-full" : "w-full bg-primary"}
    >
      {/* Wider than the canvas beside the properties: narrow it, expand it, or switch the summary to see each fit. */}
      <TableHeader muted={p.header === "muted"} visuallyHidden={p.header === "visuallyHidden"}>
        <TableColumn id="name" isRowHeader allowsSorting={p.sortable}>
          Canvas
        </TableColumn>
        <TableColumn id="summary" nowrap={p.summary === "nowrap"} truncate={p.summary === "truncate"}>
          Summary
        </TableColumn>
        <TableColumn id="status">Status</TableColumn>
        <TableColumn id="owner" nowrap>
          Owner
        </TableColumn>
        <TableColumn id="flags" allowsSorting={p.sortable} align="end">
          Flags
        </TableColumn>
        <TableColumn id="updated" allowsSorting={p.sortable} align="end">
          Updated
        </TableColumn>
      </TableHeader>
      <TableBody
        items={p.empty ? [] : rows}
        // Rows are cached; the summary's setting changes how their cells render, so it's a dependency.
        dependencies={[p.muted, p.dashed, p.summary, lastId]}
        renderEmptyState={() => <EmptyState icon={<Rows />} title="No canvases yet" description="They show up once a designer publishes one." />}
      >
        {(c) => (
          <TableRow id={c.id} muted={p.muted && c.id === lastId} dashed={p.dashed && c.id === lastId}>
            <TableCell className="text-label-14-medium">{c.name}</TableCell>
            <TableCell className="text-secondary">{c.summary}</TableCell>
            <TableCell>
              <Badge dot={CANVAS_STATUS[c.status].dot}>{CANVAS_STATUS[c.status].label}</Badge>
            </TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                <Avatar name={c.owner} size="sm" />
                {c.owner}
              </span>
            </TableCell>
            <TableCell className={c.flags ? undefined : "text-tertiary"}>{c.flags || "–"}</TableCell>
            <TableCell className="text-secondary">{c.updated}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

function TablePlayground() {
  return (
    <Playground title="Table" resizable controls={TABLE_CONTROLS} code={tableCode}>
      {(p) => <PlaygroundTable p={p} />}
    </Playground>
  );
}

// ---- Pagination ---------------------------------------------------------------------

/** Pagination with its own page, starting at `start`. */
function Pages({ start, pageCount, ...props }: { start: number; pageCount: number; compact?: boolean; size?: "sm" | "md" }) {
  const [page, setPage] = useState(start);
  return <Pagination page={page} pageCount={pageCount} onPageChange={setPage} {...props} />;
}

function PaginationSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Playground
        id="example-pages"
        title="Pages"
        description="Every page's number, up to seven, with the current one filled. Previous is disabled on the first page and Next on the last. Tab moves through them; Enter or Space goes to the page."
        code={[`const [page, setPage] = useState(3);`, ``, `<Pagination page={page} pageCount={7} onPageChange={setPage} />`].join("\n")}
      >
        <Playground.Item caption="7 pages">
          <Pages start={3} pageCount={7} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-many"
        title="Many pages"
        description="Past seven pages, the first and last stay, with the pages around the current one between them and an ellipsis for the rest. It's always seven slots, so it doesn't change width as people page."
        code={`<Pagination page={page} pageCount={20} onPageChange={setPage} />`}
      >
        <Playground.Item caption="page 1 of 20">
          <Pages start={1} pageCount={20} />
        </Playground.Item>
        <Playground.Item caption="page 10 of 20">
          <Pages start={10} pageCount={20} />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-compact"
        title="Compact"
        description="Where seven pages don't fit, like a side panel: where people are, between Previous and Next."
        code={`<Pagination compact page={page} pageCount={12} onPageChange={setPage} />`}
      >
        <Playground.Item caption="compact">
          <Pages start={3} pageCount={12} compact />
        </Playground.Item>
      </Playground>
      <Playground
        id="example-sizes"
        title="Sizes"
        description="Medium, 32px, under a table, like Button. Small, 28px, in a dense panel."
        code={[`<Pagination page={page} pageCount={7} onPageChange={setPage} />`, `<Pagination size="sm" page={page} pageCount={7} onPageChange={setPage} />`].join("\n")}
      >
        <Playground.Item caption="md">
          <Pages start={3} pageCount={7} />
        </Playground.Item>
        <Playground.Item caption="sm">
          <Pages start={3} pageCount={7} size="sm" />
        </Playground.Item>
      </Playground>
    </div>
  );
}

const PAGINATION_CONTROLS = {
  pageCount: control.enum(["5", "7", "12", "50"], { default: "12", label: "Pages" }),
  compact: control.boolean(),
  size: control.enum(["md", "sm"]),
};

function PaginationPlayground() {
  return (
    <Playground
      title="Pagination"
      name="Pagination"
      controls={PAGINATION_CONTROLS}
      code={(p) =>
        `<Pagination${p.compact ? " compact" : ""}${p.size === "md" ? "" : ` size="${p.size}"`} page={page} pageCount={${p.pageCount}} onPageChange={setPage} />`
      }
    >
      {(p) => <Pages key={p.pageCount} start={1} pageCount={Number(p.pageCount)} compact={p.compact} size={p.size} />}
    </Playground>
  );
}

// ---- Tables of records (pattern) --------------------------------------------------------

// Two dozen mock canvases, enough for four pages. `order` is how recently each changed.
const RECORD_NAMES = [
  "Submission policy",
  "Expense approvals",
  "Platform onboarding prefill",
  "Accounting fields",
  "Card limits",
  "Claude's notes",
  "Receipt matching",
  "Vendor onboarding",
  "Bill pay approvals",
  "Travel policy",
  "Spend alerts",
  "Reimbursements",
  "Team budgets",
  "Card controls",
  "Month-end close",
  "Tax codes",
  "Merchant rules",
  "Virtual cards",
  "Statement export",
  "Audit trail",
  "Approval chains",
  "Mileage",
  "Per diem",
  "Subscriptions",
];
const RECORD_UPDATED = ["Now", "1h ago", "2h ago", "5h ago", "Yesterday", "Dec 4", "Dec 3", "Dec 1", "Nov 30", "Nov 28", "Nov 26", "Nov 24"];
const RECORD_OWNERS = ["Maya Chen", "Jonah Park", "Priya Rao", "Theo Walsh"];
const RECORD_STATUSES: CanvasStatus[] = ["review", "changes", "draft", "approved", "approved", "review"];
type CanvasRecord = { id: string; name: string; status: CanvasStatus; owner: string; flags: number; updated: string; order: number };
const RECORDS: CanvasRecord[] = RECORD_NAMES.map((name, i) => ({
  id: String(900 - i * 3),
  name,
  status: RECORD_STATUSES[i % RECORD_STATUSES.length],
  owner: RECORD_OWNERS[(i * 3) % RECORD_OWNERS.length],
  flags: [3, 2, 0, 0, 1, 5, 0, 2][i % 8],
  updated: RECORD_UPDATED[i] ?? `Nov ${23 - i}`,
  order: i,
}));

const RECORDS_PAGE_SIZE = 6;
const RECORD_COLUMNS = [
  { id: "status", name: "Status" },
  { id: "owner", name: "Owner" },
  { id: "flags", name: "Flags" },
  { id: "updated", name: "Updated" },
] as const;
type RecordColumn = (typeof RECORD_COLUMNS)[number]["id"];

/**
 * Canvases to find, sort, pick and archive: search and a status filter, a column menu, a table
 * with checkboxes, and pagination under it. Archiving takes rows away, with Undo in a toast.
 */
function CanvasRecords() {
  const toast = useToast();
  const [records, setRecords] = useState(RECORDS);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [sort, setSort] = useState<SortDescriptor>({ column: "updated", direction: "descending" });
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<Selection>(new Set());
  const [shown, setShown] = useState<Set<RecordColumn>>(new Set(["status", "owner", "updated"]));

  // Filter, then sort, then slice out the page.
  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = records.filter((r) => (status === "all" || r.status === status) && r.name.toLowerCase().includes(q));
    // Newer is bigger, so descending puts the latest first.
    const value = (r: CanvasRecord) => (sort.column === "updated" ? -r.order : sort.column === "flags" ? r.flags : r.name.toLowerCase());
    const up = [...found].sort((a, b) => (value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0));
    return sort.direction === "descending" ? up.reverse() : up;
  }, [records, query, status, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / RECORDS_PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = sorted.slice((current - 1) * RECORDS_PAGE_SIZE, current * RECORDS_PAGE_SIZE);
  // "all" is every row the table shows: this page's.
  const pickedIds = picked === "all" ? rows.map((r) => r.id) : [...picked].map(String);
  const filtering = query !== "" || status !== "all";

  // A new search or filter starts at the first page, with nothing picked.
  const narrow = (change: () => void) => {
    change();
    setPage(1);
    setPicked(new Set());
  };
  const archive = () => {
    const ids = new Set(pickedIds);
    const archived = records.filter((r) => ids.has(r.id));
    setRecords((rs) => rs.filter((r) => !ids.has(r.id)));
    setPicked(new Set());
    toast.add({
      title: `Archived ${archived.length} ${archived.length === 1 ? "canvas" : "canvases"}`,
      actionProps: { children: "Undo", onClick: () => setRecords((rs) => [...rs, ...archived]) },
    });
  };
  const show = (column: RecordColumn) => (on: boolean) =>
    setShown((s) => {
      const next = new Set(s);
      if (on) next.add(column);
      else next.delete(column);
      return next;
    });

  const first = (current - 1) * RECORDS_PAGE_SIZE + 1;
  return (
    <div className="flex w-full flex-col gap-3">
      {/* The toolbar, or the picked rows' count and actions in its place. */}
      <div className="flex h-control-sm items-center gap-2">
        {pickedIds.length ? (
          <>
            <span className="text-label-13-medium tabular-nums">{pickedIds.length} selected</span>
            <Button size="sm" icon={<Archive />} onClick={archive}>
              Archive
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPicked(new Set())} className="ml-auto">
              Clear
            </Button>
          </>
        ) : (
          <>
            <Input
              size="sm"
              icon={<MagnifyingGlass />}
              placeholder="Search canvases"
              aria-label="Search canvases"
              value={query}
              onValueChange={(v) => narrow(() => setQuery(v))}
              className="w-56"
            />
            <Select
              size="sm"
              aria-label="Status"
              items={[{ value: "all", label: "All statuses" }, ...(Object.keys(CANVAS_STATUS) as CanvasStatus[]).map((s) => ({ value: s, label: CANVAS_STATUS[s].label }))]}
              value={status}
              onValueChange={(v) => narrow(() => setStatus(v ?? "all"))}
              className="w-40"
            />
            {filtering ? (
              <Button size="sm" variant="ghost" onClick={() => narrow(() => (setQuery(""), setStatus("all")))}>
                Clear filters
              </Button>
            ) : null}
            <Menu>
              <MenuTrigger
                render={
                  <Button size="sm" icon={<Columns />} className="ml-auto">
                    Columns
                  </Button>
                }
              />
              <MenuPopup align="end" className="w-48">
                <MenuGroup>
                  <MenuGroupLabel>Show columns</MenuGroupLabel>
                  <MenuCheckboxItem checked disabled>
                    Canvas
                  </MenuCheckboxItem>
                  {RECORD_COLUMNS.map((c) => (
                    <MenuCheckboxItem key={c.id} checked={shown.has(c.id)} onCheckedChange={show(c.id)}>
                      {c.name}
                    </MenuCheckboxItem>
                  ))}
                </MenuGroup>
              </MenuPopup>
            </Menu>
          </>
        )}
      </div>
      <Table
        aria-label="Canvases"
        frame
        className="w-full"
        selectionMode="multiple"
        selectedKeys={picked}
        onSelectionChange={setPicked}
        sortDescriptor={sort}
        onSortChange={setSort}
      >
        <TableHeader>
          <TableColumn id="name" isRowHeader allowsSorting>
            Canvas
          </TableColumn>
          {shown.has("status") && <TableColumn id="status">Status</TableColumn>}
          {shown.has("owner") && (
            <TableColumn id="owner" nowrap>
              Owner
            </TableColumn>
          )}
          {shown.has("flags") && (
            <TableColumn id="flags" align="end" allowsSorting>
              Flags
            </TableColumn>
          )}
          {shown.has("updated") && (
            <TableColumn id="updated" align="end" allowsSorting>
              Updated
            </TableColumn>
          )}
        </TableHeader>
        <TableBody
          items={rows}
          dependencies={[shown]}
          renderEmptyState={() =>
            filtering ? (
              <EmptyState icon={<MagnifyingGlass />} title="No canvases match" description="Try another search, or clear the filters.">
                <Button size="sm" onClick={() => narrow(() => (setQuery(""), setStatus("all")))}>
                  Clear filters
                </Button>
              </EmptyState>
            ) : (
              <EmptyState icon={<Rows />} title="No canvases" description="Archived canvases stay in the archive." />
            )
          }
        >
          {(r) => (
            <TableRow id={r.id}>
              <TableCell className="text-label-14-medium">{r.name}</TableCell>
              {shown.has("status") && (
                <TableCell>
                  <Badge dot={CANVAS_STATUS[r.status].dot}>{CANVAS_STATUS[r.status].label}</Badge>
                </TableCell>
              )}
              {shown.has("owner") && (
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Avatar name={r.owner} size="sm" />
                    {r.owner}
                  </span>
                </TableCell>
              )}
              {shown.has("flags") && <TableCell className={r.flags ? undefined : "text-tertiary"}>{r.flags || "–"}</TableCell>}
              {shown.has("updated") && <TableCell className="text-secondary">{r.updated}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
      {/* The rows showing, and the pages; just the count when they fit on one. */}
      <div className="flex h-control-md items-center justify-between gap-3">
        <span className="text-label-13 text-secondary tabular-nums">
          {sorted.length ? `${first}–${first + rows.length - 1} of ${sorted.length}` : "No canvases"}
        </span>
        {pageCount > 1 ? (
          <Pagination
            label="Canvases pages"
            page={current}
            pageCount={pageCount}
            onPageChange={(p) => {
              setPage(p);
              setPicked(new Set());
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function TablesOfRecordsSpecimen() {
  return (
    <ToastProvider>
      <Playground
        id="example-canvases"
        resizable
        title="Canvases"
        description="Search, filter by status, sort by name, flags or date, show or hide columns, pick canvases and archive them, and page through them. Archiving shows a toast with Undo."
        code={[
          `// Filter, then sort, then slice out the page.`,
          `const rows = sorted.slice((page - 1) * pageSize, page * pageSize);`,
          ``,
          `<div className="flex flex-col gap-3">`,
          `  <div className="flex h-control-sm items-center gap-2">`,
          `    {count ? (`,
          `      <>`,
          `        <span className="text-label-13-medium">{count} selected</span>`,
          `        <Button size="sm" icon={<Archive />} onClick={archive}>Archive</Button>`,
          `        <Button size="sm" variant="ghost" onClick={clear} className="ml-auto">Clear</Button>`,
          `      </>`,
          `    ) : (`,
          `      <>`,
          `        <Input size="sm" icon={<MagnifyingGlass />} placeholder="Search canvases" aria-label="Search canvases" … className="w-56" />`,
          `        <Select size="sm" aria-label="Status" items={statuses} … className="w-40" />`,
          `        <Menu>`,
          `          <MenuTrigger render={<Button size="sm" icon={<Columns />} className="ml-auto">Columns</Button>} />`,
          `          <MenuPopup align="end">…<MenuCheckboxItem checked={shown.has("owner")} onCheckedChange={…}>Owner</MenuCheckboxItem>…</MenuPopup>`,
          `        </Menu>`,
          `      </>`,
          `    )}`,
          `  </div>`,
          `  <Table aria-label="Canvases" selectionMode="multiple" selectedKeys={picked} onSelectionChange={setPicked}`,
          `    sortDescriptor={sort} onSortChange={setSort}>`,
          `    <TableHeader>`,
          `      <TableColumn id="name" isRowHeader allowsSorting>Canvas</TableColumn>`,
          `      {shown.has("owner") && <TableColumn id="owner" nowrap>Owner</TableColumn>}`,
          `      …`,
          `    </TableHeader>`,
          `    <TableBody items={rows} dependencies={[shown]} renderEmptyState={…}>…</TableBody>`,
          `  </Table>`,
          `  <div className="flex h-control-md items-center justify-between gap-3">`,
          `    <span className="text-label-13 text-secondary tabular-nums">1–6 of 24</span>`,
          `    <Pagination label="Canvases pages" page={page} pageCount={pageCount} onPageChange={setPage} />`,
          `  </div>`,
          `</div>`,
        ].join("\n")}
      >
        <CanvasRecords />
      </Playground>
    </ToastProvider>
  );
}

/** The playground for a component's page, if it has one. Add one here as each component gets its turn. */
export function EntryPlayground({ id }: { id: string }) {
  switch (id) {
    case "canvas-spec":
      return <SpecPlayground />;
    case "canvas-frame":
      return <FramePlayground />;
    case "layers":
      return <LayersPlayground />;
    case "page-list":
      return <PageListPlayground />;
    case "property-list":
      return <PropertyListPlayground />;
    case "canvas-sidebar":
      return <CanvasSidebarPlayground />;
    case "button":
      return <ButtonPlayground />;
    case "icon-button":
      return <IconButtonPlayground />;
    case "avatar":
      return <AvatarPlayground />;
    case "badge":
      return <BadgePlayground />;
    case "breadcrumbs":
      return <BreadcrumbsPlayground />;
    case "input":
      return <InputPlayground />;
    case "field":
      return <FieldPlayground />;
    case "select":
      return <SelectPlayground />;
    case "combobox":
      return <ComboboxPlayground />;
    case "calendar":
      return <CalendarPlayground />;
    case "date-picker":
      return <DatePickerPlayground />;
    case "progress":
      return <ProgressPlayground />;
    case "meter":
      return <MeterPlayground />;
    case "menu":
      return <MenuPlayground />;
    case "popover":
      return <PopoverPlayground />;
    case "dialog":
      return <DialogPlayground />;
    case "drawer":
      return <DrawerPlayground />;
    case "hover-card":
      return <HoverCardPlayground />;
    case "accordion":
      return <AccordionPlayground />;
    case "kbd":
      return <KbdPlayground />;
    case "link-chip":
      return <LinkChipPlayground />;
    case "timestamp":
      return <TimestampPlayground />;
    case "filter":
      return <FilterPlayground />;
    case "tooltip":
      return <TooltipPlayground />;
    case "tabs":
      return <TabsPlayground />;
    case "switch":
      return <SwitchPlayground />;
    case "segmented-control":
      return <SegmentedPlayground />;
    case "code-block":
      return <CodeBlockPlayground />;
    case "empty-state":
      return <EmptyStatePlayground />;
    case "alert":
      return <AlertPlayground />;
    case "checkbox":
      return <CheckboxPlayground />;
    case "slider":
      return <SliderPlayground />;
    case "page-header":
      return <PageHeaderPlayground />;
    case "table":
      return <TablePlayground />;
    case "pagination":
      return <PaginationPlayground />;
    case "sidebar":
      return <SidebarPlayground />;
    default:
      return null;
  }
}

// ---- Switch -------------------------------------------------------------------------

/**
 * A page's examples: a canvas per variant, size or trait, each with a title, a line on when to use
 * it, captions, its code and an `example-` anchor that its spec tree can link to. Every page draws
 * its own canvases, as Button's do.
 */
export function Specimen({ id, yaml = "" }: { id: string; yaml?: string }) {
  switch (id) {
    case "playground":
      return <PlaygroundSpecimen />;
    case "spec-tree":
      return <SpecTreeSpecimen />;
    case "switch":
      return <SwitchSpecimen />;
    case "button":
      return <ButtonSpecimen />;
    case "icon-button":
      return <IconButtonSpecimen />;
    case "avatar":
      return <AvatarSpecimen />;
    case "avatar-group":
      return <AvatarGroupSpecimen />;
    case "badge":
      return <BadgeSpecimen />;
    case "breadcrumbs":
      return <BreadcrumbsSpecimen />;
    case "input":
      return <InputSpecimen />;
    case "field":
      return <FieldSpecimen />;
    case "select":
      return <SelectSpecimen />;
    case "menu":
      return <MenuSpecimen />;
    case "popover":
      return <PopoverSpecimen />;
    case "dialog":
      return <DialogSpecimen />;
    case "drawer":
      return <DrawerSpecimen />;
    case "context-menu":
      return <ContextMenuSpecimen />;
    case "hover-card":
      return <HoverCardSpecimen />;
    case "accordion":
      return <AccordionSpecimen />;
    case "collapsible":
      return <CollapsibleSpecimen />;
    case "separator":
      return <SeparatorSpecimen />;
    case "scroll-area":
      return <ScrollAreaSpecimen />;
    case "kbd":
      return <KbdSpecimen />;
    case "link-chip":
      return <LinkChipSpecimen />;
    case "filter":
      return <FilterSpecimen />;
    case "table-of-contents":
      return <TableOfContentsSpecimen />;
    case "timestamp":
      return <TimestampSpecimen />;
    case "combobox":
      return <ComboboxSpecimen />;
    case "command-menu":
      return <CommandMenuSpecimen />;
    case "calendar":
      return <CalendarSpecimen />;
    case "date-picker":
      return <DatePickerSpecimen />;
    case "progress":
      return <ProgressSpecimen />;
    case "meter":
      return <MeterSpecimen />;
    case "tooltip":
      return <TooltipSpecimen />;
    case "tabs":
      return <TabsSpecimen />;
    case "segmented-control":
      return <SegmentedSpecimen />;
    case "textarea":
      return <TextareaSpecimen />;
    case "canvas-toolbar":
      return <ToolbarSpecimen />;
    case "comments":
      return <CommentsSpecimen />;
    case "canvas-spec":
      return <SpecSpecimen />;
    case "canvas-frame":
      return <FrameSpecimen />;
    case "layers":
      return <LayersSpecimen />;
    case "page-list":
      return <PageListSpecimen />;
    case "property-list":
      return <PropertyListSpecimen />;
    case "canvas-sidebar":
      return <CanvasSidebarSpecimen />;
    case "canvas-header":
      return <CanvasHeaderSpecimen />;
    case "table":
      return <TableSpecimen />;
    case "pagination":
      return <PaginationSpecimen />;
    case "tables-of-records":
      return <TablesOfRecordsSpecimen />;
    case "code-block":
      return <CodeBlockSpecimen yaml={yaml} />;
    case "empty-state":
      return <EmptyStateSpecimen />;
    case "spinner":
      return <SpinnerSpecimen />;
    case "skeleton":
      return <SkeletonSpecimen />;
    case "alert":
      return <AlertSpecimen />;
    case "toast":
      return <ToastSpecimen />;
    case "checkbox":
      return <CheckboxSpecimen />;
    case "radio-group":
      return <RadioGroupSpecimen />;
    case "slider":
      return <SliderSpecimen />;
    case "form":
      return <FormSpecimen />;
    case "app-shell":
      return <AppShellSpecimen />;
    case "sidebar":
      return <SidebarSpecimen />;
    case "page-header":
      return <PageHeaderSpecimen />;
    default:
      return <p className="text-body-14 text-tertiary">No examples yet.</p>;
  }
}
