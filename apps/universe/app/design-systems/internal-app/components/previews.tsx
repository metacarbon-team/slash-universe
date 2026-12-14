"use client";

// Each component, small, for its card on the components page (../../_review/component-grid.tsx).
// The real components, inert there: something to recognize, not to use. Big ones are zoomed out
// to fit the card's canvas; overlays show the control that opens them.

import {
  Browser,
  CaretDown,
  ChatCircle,
  Copy,
  Cursor,
  DotsThree,
  Folder,
  Hand,
  ListBullets,
  MagnifyingGlass,
  Plug,
  SidebarSimple,
  X,
} from "@phosphor-icons/react";
import {
  Accordion,
  AccordionItem,
  AccountBox,
  Alert,
  AppShell,
  Avatar,
  Badge,
  Breadcrumb,
  Breadcrumbs,
  Button,
  Calendar,
  Playground,
  Checkbox,
  CodeBlock,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Combobox,
  Comment,
  CommentPin,
  DatePicker,
  EmptyState,
  Field,
  HoverCard,
  HoverCardTrigger,
  IconButton,
  Input,
  Kbd,
  Menu,
  MenuTrigger,
  Meter,
  NavItem,
  NavSection,
  PageHeader,
  Pagination,
  parseDate,
  Popover,
  PopoverTrigger,
  Progress,
  Radio,
  RadioGroup,
  ScrollArea,
  SegmentedControl,
  Select,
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
  Tabs,
  Textarea,
  CanvasToolbar,
  CanvasToolbarTool,
  CanvasToolbarTools,
  type SpecTreeNode,
} from "@slash-universe/internal-app";
import type { ReactNode } from "react";

/** Something bigger than the card's canvas, drawn smaller. */
function Zoom({ scale, children }: { scale: number; children: ReactNode }) {
  return <div style={{ zoom: scale }}>{children}</div>;
}

const none = () => {};

const PEOPLE = [
  { value: "maya", label: "Maya Chen" },
  { value: "theo", label: "Theo Walsh" },
];

const ROLES = [
  { value: "reviewer", label: "Reviewer" },
  { value: "builder", label: "Builder" },
  { value: "admin", label: "Admin" },
];

const CANVASES = ["Expense approvals", "Card limits", "Claude's notes", "Receipt matching", "Bill approvals", "Team spend limits"];

const TREE: SpecTreeNode = {
  label: "Button",
  children: [
    { label: "Variants", children: [{ label: "default", coverage: [true] }, { label: "cta", coverage: [true] }] },
    { label: "States", children: [{ label: "Loading", coverage: [true] }, { label: "Pressed", coverage: [false] }] },
  ],
};

function MiniSidebar({ className }: { className?: string }) {
  return (
    <Sidebar
      label="App design"
      className={className}
      header={<SpaceSwitcher spaces={[{ value: "app", name: "App design", icon: <Browser /> }]} value="app" />}
      footer={
        <AccountBox name="Maya Chen" detail="Builder">
          {null}
        </AccountBox>
      }
    >
      <NavSection>
        <NavItem icon={<ListBullets />} active>
          All canvases
        </NavItem>
        <NavItem icon={<Folder />} count={4}>
          Expenses
        </NavItem>
        <NavItem icon={<Folder />} count={2}>
          Cards
        </NavItem>
      </NavSection>
    </Sidebar>
  );
}

function MiniTable({ className = "w-120" }: { className?: string }) {
  return (
    <Table aria-label="Canvases" frame className={className}>
      <TableHeader>
        <TableColumn isRowHeader>Canvas</TableColumn>
        <TableColumn>Created by</TableColumn>
        <TableColumn align="end">Updated</TableColumn>
      </TableHeader>
      <TableBody>
        {[
          ["Expense approvals", "Maya Chen", "2h ago"],
          ["Card limits", "Theo Walsh", "Yesterday"],
          ["Claude's notes", "Maya Chen", "Dec 4"],
        ].map(([name, person, updated]) => (
          <TableRow key={name} id={name}>
            <TableCell avatar={{ icon: <Browser />, shape: "square" }} className="text-label-14-medium">
              {name}
            </TableCell>
            <TableCell avatar={{ name: person }}>{person}</TableCell>
            <TableCell className="text-secondary">{updated}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const PREVIEWS: Record<string, () => ReactNode> = {
  accordion: () => (
    <Zoom scale={0.8}>
      <Accordion defaultValue={["access"]} className="w-64">
        <AccordionItem value="details" title="Details">
          {null}
        </AccordionItem>
        <AccordionItem value="access" title="Access">
          <span className="text-body-13 text-secondary">People in Expenses can see it.</span>
        </AccordionItem>
        <AccordionItem value="archive" title="Archive">
          {null}
        </AccordionItem>
      </Accordion>
    </Zoom>
  ),
  alert: () => <Alert title="Claude is still building a draft" className="w-64" />,
  "app-shell": () => (
    <Zoom scale={0.27}>
      <AppShell className="h-140 w-200" sidebar={<MiniSidebar />}>
        <PageHeader title="All canvases" count={8} />
        <div className="px-4">
          <MiniTable />
        </div>
      </AppShell>
    </Zoom>
  ),
  avatar: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Maya Chen" />
      <Avatar name="Theo Walsh" size="lg" />
      <Avatar icon={<Browser />} shape="square" />
    </div>
  ),
  badge: () => (
    <div className="flex items-center gap-2">
      <Badge>Expenses</Badge>
      <Badge dot="success">Ready</Badge>
    </div>
  ),
  breadcrumbs: () => (
    <Breadcrumbs>
      <Breadcrumb>Canvases</Breadcrumb>
      <Breadcrumb>Card limits</Breadcrumb>
      <Breadcrumb>Draft</Breadcrumb>
    </Breadcrumbs>
  ),
  button: () => (
    <div className="flex items-center gap-2">
      <Button>Cancel</Button>
      <Button variant="cta">Publish</Button>
    </div>
  ),
  calendar: () => (
    <Zoom scale={0.55}>
      <Calendar aria-label="Due date" defaultValue={parseDate("2026-12-18")} />
    </Zoom>
  ),
  playground: () => (
    <Zoom scale={0.5}>
      <Playground title="Sizes" className="w-120">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
      </Playground>
    </Zoom>
  ),
  checkbox: () => (
    <div className="flex flex-col gap-2">
      <Checkbox label="Email me" defaultChecked />
      <Checkbox label="Notify the area" />
    </div>
  ),
  "code-block": () => (
    <Zoom scale={0.8}>
      <CodeBlock language="shell" code="pnpm ds:check" className="w-72" />
    </Zoom>
  ),
  collapsible: () => (
    <Collapsible className="w-56">
      <CollapsibleTrigger meta={3}>Resolved comments</CollapsibleTrigger>
      <CollapsiblePanel>{null}</CollapsiblePanel>
    </Collapsible>
  ),
  combobox: () => <Combobox items={PEOPLE} placeholder="Search people" aria-label="Reviewer" className="w-56" />,
  "command-menu": () => (
    <Input size="sm" icon={<MagnifyingGlass />} placeholder="Search" aria-label="Search" end={<Kbd meta size="sm">K</Kbd>} readOnly className="w-56" />
  ),
  comments: () => (
    <div className="flex items-start gap-3">
      <CommentPin name="Jonah Park" label="Jonah Park's comment" />
      <div className="w-52 rounded-md bg-primary p-3 material-medium">
        <Comment name="Jonah Park" time="2h" lead>
          Should Submit stay disabled?
        </Comment>
      </div>
    </div>
  ),
  "context-menu": () => (
    <div className="flex items-center gap-2 rounded-md bg-primary py-2 pr-2 pl-3 material-small">
      <Avatar icon={<Browser />} shape="square" size="sm" />
      <span className="text-label-14-medium">Card limits</span>
      <IconButton icon={<DotsThree />} label="More" size="sm" variant="ghost" />
    </div>
  ),
  "date-picker": () => <DatePicker label="Due date" defaultValue={parseDate("2026-12-18")} className="w-56" />,
  dialog: () => <Button icon={<Plug />}>Connect Claude</Button>,
  drawer: () => <Button icon={<SidebarSimple />}>Details</Button>,
  "empty-state": () => (
    <Zoom scale={0.8}>
      <EmptyState icon={<Browser />} title="No canvases yet" description="Claude creates canvases over MCP." className="w-72" />
    </Zoom>
  ),
  field: () => (
    <Field label="Name" description="Shown on the canvas." className="w-56">
      <Input defaultValue="Card limits" />
    </Field>
  ),
  form: () => (
    <div className="flex w-56 flex-col gap-3">
      <Field label="Name" error="Enter a name." invalid>
        <Input invalid />
      </Field>
      <Button variant="cta" className="self-start">
        Save
      </Button>
    </div>
  ),
  "hover-card": () => (
    <HoverCard>
      <HoverCardTrigger href="#maya">Maya Chen</HoverCardTrigger>
    </HoverCard>
  ),
  "icon-button": () => (
    <div className="flex items-center gap-2">
      <IconButton icon={<MagnifyingGlass />} label="Search" />
      <IconButton icon={<Copy />} label="Copy" />
      <IconButton icon={<X />} label="Close" variant="ghost" />
    </div>
  ),
  input: () => <Input icon={<MagnifyingGlass />} placeholder="Search canvases" aria-label="Search canvases" className="w-56" />,
  kbd: () => (
    <div className="flex items-center gap-2">
      <Kbd meta>K</Kbd>
      <Kbd meta shift>
        P
      </Kbd>
      <Kbd>Esc</Kbd>
    </div>
  ),
  menu: () => (
    <Menu>
      <MenuTrigger render={<Button iconEnd={<CaretDown />}>Change role</Button>} />
    </Menu>
  ),
  meter: () => <Meter label="Storage" value={7.2} max={10} meta="7.2 of 10 GB" className="w-56" />,
  "page-header": () => (
    <Zoom scale={0.58}>
      <div className="w-96 rounded-md bg-primary material-small">
        <PageHeader
          title="Members"
          count={21}
          actions={
            <Button size="sm" variant="cta">
              Invite
            </Button>
          }
        >
          <Input size="sm" icon={<MagnifyingGlass />} placeholder="Search people" aria-label="Search people" className="w-48" />
        </PageHeader>
      </div>
    </Zoom>
  ),
  pagination: () => (
    <Zoom scale={0.68}>
      <Pagination page={3} pageCount={12} onPageChange={none} />
    </Zoom>
  ),
  popover: () => (
    <Popover>
      <PopoverTrigger render={<Button iconEnd={<CaretDown />}>Links</Button>} />
    </Popover>
  ),
  progress: () => <Progress label="Uploading 12 screenshots" value={5} max={12} meta="5 of 12" className="w-56" />,
  "radio-group": () => (
    <RadioGroup label="Who can see it" defaultValue="area">
      <Radio value="area" label="People in Expenses" />
      <Radio value="everyone" label="Everyone at Slash" />
    </RadioGroup>
  ),
  "scroll-area": () => (
    <ScrollArea className="h-32 w-48 rounded-md bg-primary material-small" contentClassName="flex flex-col p-1">
      {CANVASES.map((name) => (
        <span key={name} className="rounded-sm px-2 py-1.5 text-label-14">
          {name}
        </span>
      ))}
    </ScrollArea>
  ),
  "segmented-control": () => (
    <SegmentedControl
      label="Show"
      options={[
        { value: "members", label: "Members", count: 21 },
        { value: "guests", label: "Guests", count: 3 },
      ]}
    />
  ),
  select: () => <Select aria-label="Role" items={ROLES} defaultValue="builder" className="w-40" />,
  separator: () => (
    <div className="flex w-48 flex-col gap-3">
      <span className="text-label-14">Overview</span>
      <Separator />
      <span className="text-label-14 text-secondary">Versions</span>
    </div>
  ),
  sidebar: () => (
    <Zoom scale={0.45}>
      <MiniSidebar className="h-80" />
    </Zoom>
  ),
  skeleton: () => (
    <div className="flex items-center gap-3">
      <Skeleton shape="circle" className="size-avatar-md" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  ),
  slider: () => <Slider label="Zoom" defaultValue={100} min={25} max={400} step={25} format={{ style: "unit", unit: "percent" }} className="w-56" />,
  "spec-tree": () => (
    <Zoom scale={0.6}>
      <SpecTree tree={TREE} lanes={["Example"]} className="w-96" />
    </Zoom>
  ),
  spinner: () => <Spinner />,
  switch: () => <Switch label="Notify me" defaultChecked />,
  table: () => (
    <Zoom scale={0.52}>
      <MiniTable className="w-104" />
    </Zoom>
  ),
  tabs: () => (
    <Tabs defaultValue="overview" className="w-64">
      <TabList>
        <Tab value="overview">Overview</Tab>
        <Tab value="versions" count={3}>
          Versions
        </Tab>
        <Tab value="checks">Checks</Tab>
      </TabList>
    </Tabs>
  ),
  textarea: () => <Textarea aria-label="Comment" placeholder="Add a comment" rows={3} className="w-56" />,
  toast: () => <Button icon={<Copy />}>Copy link</Button>,
  "canvas-toolbar": () => (
    <CanvasToolbar label="Canvas tools">
      <CanvasToolbarTools label="Tool" value="select" onValueChange={none}>
        <CanvasToolbarTool value="select" icon={<Cursor />} label="Select" shortcut="V" />
        <CanvasToolbarTool value="hand" icon={<Hand />} label="Hand" shortcut="H" />
        <CanvasToolbarTool value="comment" icon={<ChatCircle />} label="Comment" shortcut="C" />
      </CanvasToolbarTools>
    </CanvasToolbar>
  ),
  tooltip: () => <IconButton icon={<MagnifyingGlass />} label="Search" />,
};

export function ComponentPreview({ id, fallback }: { id: string; fallback: ReactNode }) {
  const Preview = PREVIEWS[id];
  return Preview ? <Preview /> : fallback;
}
