// Internal app design system. Every component and pattern exported here has a
// DSDS entry in manifest/ whose sourceFiles (or rel: source ref) points at its
// file; pnpm ds:check enforces it.

import manifestJson from "./manifest.generated.json";
import tokensJson from "./tokens.generated.json";

// ---- Components -------------------------------------------------------------------
export { Avatar, avatarStyles, initials, type AvatarProps } from "./components/avatar";
export { Badge, badgeStyles, type BadgeProps } from "./components/badge";
export { Button, buttonStyles, type ButtonProps } from "./components/button";
export {
  CanvasPlayground,
  control,
  type CanvasPlaygroundProps,
  type PlaygroundControl,
  type PlaygroundValues,
} from "./components/canvas-playground";
export { CodeBlock, type CodeBlockProps } from "./components/code-block";
export {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogPopup,
  DialogTray,
  DialogTrigger,
  dialogTrayStyles,
  type DialogPopupProps,
  type DialogTrayProps,
} from "./components/dialog";
export { EmptyState, type EmptyStateProps } from "./components/empty-state";
export { Field, type FieldProps } from "./components/field";
export { IconButton, iconButtonStyles, type IconButtonProps } from "./components/icon-button";
export { Input, type InputProps } from "./components/input";
export {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  type MenuItemProps,
  type MenuPopupProps,
  type MenuRadioItemProps,
} from "./components/menu";
export { Popover, PopoverClose, PopoverPopup, PopoverTrigger, type PopoverPopupProps } from "./components/popover";
export { SegmentedControl, segmentedStyles, type SegmentedControlProps, type SegmentedOption } from "./components/segmented-control";
export { Select, type SelectItem, type SelectProps } from "./components/select";
export { SpecTree, type SpecTreeNode, type SpecTreeProps } from "./components/spec-tree";
export { Switch, type SwitchProps } from "./components/switch";
export { Tab, TabList, TabPanel, Tabs, type TabProps } from "./components/tabs";
export {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  type Key,
  type Selection,
  type SortDescriptor,
  type TableCellProps,
  type TableColumnProps,
  type TableHeaderProps,
  type TableProps,
  type TableRowProps,
} from "./components/table";
export { Tooltip, TooltipProvider, type TooltipProps } from "./components/tooltip";

// ---- Patterns ---------------------------------------------------------------------
export {
  AccountBox,
  AppShell,
  NavItem,
  NavSection,
  Sidebar,
  SpaceSwitcher,
  type AccountBoxProps,
  type AppShellProps,
  type NavItemProps,
  type SidebarProps,
  type Space,
  type SpaceSwitcherProps,
} from "./patterns/app-shell";
export { PageHeader, type PageHeaderProps } from "./patterns/page-header";

// ---- Helpers ----------------------------------------------------------------------
export { cn, tv, type VariantProps } from "./lib/tv";

// ---- Tokens and entries, for the review pages ---------------------------------------

export type Token = {
  id: string;
  type: string;
  description: string | null;
  aliasOf: string | null;
  /** Plain CSS value; colors as hex. */
  css: string;
  /** oklch() form, for OKLCH colors. */
  oklch: string | null;
  value: unknown;
  cssVar: string | null;
  utility: string | null;
  /** True for base palette steps, which never become utilities. */
  palette: boolean;
  source: string;
  /** Overrides per theme, like dark. */
  themes: Record<string, { aliasOf: string | null; css: string; oklch: string | null }>;
  /** For text styles: every class it composes into, like text-label-14-medium. */
  variants?: string[];
};

export type ManifestFile = {
  path: string;
  yaml: string;
  // DSDS 0.23.1 base document, parsed.
  doc: {
    schemaVersion: string;
    name: string;
    entries: Array<Record<string, unknown> & { id: string; kind: string; name: string; description: string }>;
    refs?: Array<Record<string, unknown>>;
  };
};

export const tokens = tokensJson as Token[];
export const manifest = manifestJson as { files: ManifestFile[] };
