// Internal app's runtime: every component, pattern and helper, and nothing else. It's what a
// published version's runtime.js bundles (pnpm ds:publish), and what src/index.ts re-exports for
// the app. Every component and pattern exported here has a DSDS entry in manifest/ whose
// sourceFiles (or rel: source ref) points at its file; pnpm ds:check enforces it.

// ---- Components -------------------------------------------------------------------
export { Avatar, avatarStyles, initials, type AvatarProps } from "./components/avatar";
export { Badge, badgeStyles, type BadgeProps } from "./components/badge";
export { Breadcrumb, Breadcrumbs, type BreadcrumbProps, type BreadcrumbsProps, type BreadcrumbSwitcher } from "./components/breadcrumbs";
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
export { Textarea, textareaStyles, type TextareaProps } from "./components/textarea";
export {
  Toolbar,
  ToolbarSeparator,
  ToolbarTool,
  ToolbarTools,
  toolbarStyles,
  type ToolbarProps,
  type ToolbarToolProps,
  type ToolbarToolsProps,
} from "./components/toolbar";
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
export {
  Comment,
  CommentPin,
  commentPinStyles,
  CommentPopup,
  CommentRow,
  type CommentPinProps,
  type CommentPopupProps,
  type CommentProps,
  type CommentRowProps,
} from "./patterns/comments";
export { PageHeader, type PageHeaderProps } from "./patterns/page-header";

// ---- Helpers ----------------------------------------------------------------------
export { cn, tv, type VariantProps } from "./lib/tv";
