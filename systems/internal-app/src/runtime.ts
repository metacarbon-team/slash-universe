// Internal app's runtime: every component and helper, and nothing else. It's what a published
// version's runtime.js bundles (pnpm ds:publish), and what src/index.ts re-exports for the app.
// Every component exported here has a DSDS entry in manifest/ whose sourceFiles points at its
// file; pnpm ds:check enforces it. Patterns are documentation only and have no code here.

// ---- Components -------------------------------------------------------------------
export { Accordion, AccordionItem, type AccordionItemProps, type AccordionProps } from "./components/accordion";
export { Alert, alertStyles, type AlertProps } from "./components/alert";
export { AppShell, type AppShellProps } from "./components/app-shell";
export { Avatar, avatarStyles, initials, type AvatarProps } from "./components/avatar";
export { AvatarGroup, avatarGroupStyles, type AvatarGroupPerson, type AvatarGroupProps } from "./components/avatar-group";
export { Badge, badgeStyles, type BadgeProps } from "./components/badge";
export { LinkChip, LinkChips, linkApp, linkChipStyles, type ChipLink, type LinkChipProps, type LinkChipsProps } from "./components/link-chip";
export { Breadcrumb, Breadcrumbs, type BreadcrumbProps, type BreadcrumbsProps, type BreadcrumbSwitcher } from "./components/breadcrumbs";
export { Button, buttonStyles, type ButtonProps } from "./components/button";
export {
  Calendar,
  getLocalTimeZone,
  parseDate,
  today,
  type CalendarProps,
  type DateRange,
  type DateValue,
} from "./components/calendar";
export {
  CanvasFrame,
  CanvasFrameCaption,
  CanvasFrameFullScreen,
  CanvasFrameFullScreenDivider,
  CanvasFrameResizeHandle,
  type CanvasFrameResizeHandleProps,
  type CanvasFrameFullScreenPlacement,
  CanvasFrameLabel,
  CanvasFrameScreen,
  canvasFrameStyles,
  CanvasDirection,
  CanvasDirectionMark,
  CanvasGroup,
  type CanvasGroupProps,
  CanvasConnector,
  type CanvasConnectorProps,
  type CanvasConnectorPoint,
  CanvasTopic,
  type CanvasTopicProps,
  type CanvasDirectionProps,
  type CanvasDirectionMarkProps,
  type CanvasFrameCaptionProps,
  type CanvasFrameFullScreenProps,
  type CanvasFrameLabelProps,
  type CanvasFrameProps,
  type CanvasFrameScreenProps,
} from "./components/canvas-frame";
export { CanvasHeader, CanvasHeaderBack, canvasHeaderStyles, type CanvasHeaderBackProps, type CanvasHeaderProps } from "./components/canvas-header";
export { CanvasSidebar, CanvasSidebarTitle, canvasSidebarStyles, type CanvasSidebarProps, type CanvasSidebarTitleProps } from "./components/canvas-sidebar";
export {
  CANVAS_SPEC_ANCHOR,
  CANVAS_SPEC_WIDTH,
  CanvasSpec,
  CanvasSpecBehavior,
  CanvasSpecCallouts,
  CanvasSpecConnector,
  CanvasSpecHeader,
  CanvasSpecMeasures,
  CanvasSpecPart,
  CanvasSpecParts,
  CanvasSpecPlayground,
  CanvasSpecSection,
  CanvasSpecSettings,
  CanvasSpecStage,
  CanvasSpecStateItem,
  CanvasSpecStateList,
  CanvasSpecStates,
  canvasSpecDefaults,
  canvasSpecStyles,
  type CanvasSpecBehaviorProps,
  type CanvasSpecCallout,
  type CanvasSpecCalloutsProps,
  type CanvasSpecConnectorProps,
  type CanvasSpecControl,
  type CanvasSpecHeaderProps,
  type CanvasSpecMeasuresProps,
  type CanvasSpecPartProps,
  type CanvasSpecPlaygroundProps,
  type CanvasSpecProps,
  type CanvasSpecSectionProps,
  type CanvasSpecSettingsProps,
  type CanvasSpecStageProps,
  type CanvasSpecState,
  type CanvasSpecStateItemProps,
  type CanvasSpecStateListProps,
  type CanvasSpecStatesProps,
} from "./components/canvas-spec";
export {
  CanvasToolbar,
  CanvasToolbarSeparator,
  CanvasToolbarTool,
  CanvasToolbarTools,
  canvasToolbarStyles,
  type CanvasToolbarProps,
  type CanvasToolbarToolProps,
  type CanvasToolbarToolsProps,
} from "./components/canvas-toolbar";
export { Checkbox, CheckboxGroup, type CheckboxGroupProps, type CheckboxProps } from "./components/checkbox";
export { CodeBlock, type CodeBlockProps } from "./components/code-block";
export {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  type CollapsiblePanelProps,
  type CollapsibleProps,
  type CollapsibleTriggerProps,
} from "./components/collapsible";
export { Combobox, type ComboboxItem, type ComboboxProps } from "./components/combobox";
export {
  CommandMenu,
  CommandMenuTrigger,
  type CommandGroup,
  type CommandItem,
  type CommandMenuProps,
} from "./components/command-menu";
export { ContextMenu, ContextMenuPopup, ContextMenuTrigger, type ContextMenuPopupProps } from "./components/context-menu";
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
} from "./components/comments";
export { DatePicker, type DatePickerProps } from "./components/date-picker";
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
  type DialogProps,
  type DialogTrayProps,
} from "./components/dialog";
export {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerPopup,
  DrawerTrigger,
  type DrawerPopupProps,
  type DrawerProps,
} from "./components/drawer";
export { EmptyState, type EmptyStateProps } from "./components/empty-state";
export { Field, Fieldset, type FieldProps, type FieldsetProps } from "./components/field";
export { Filter, filterStyles, type FilterItem, type FilterProps } from "./components/filter";
export { TableOfContents, tableOfContentsStyles, tableOfContentsLinesStyles, type TableOfContentsItem, type TableOfContentsProps } from "./components/table-of-contents";
export { Timestamp, formatTimestamp, formatExactTimestamp, useNow, type TimestampProps, type TimestampPrecision } from "./components/timestamp";
export { Form, type FormProps, type FormValues } from "./components/form";
export { HoverCard, HoverCardPopup, HoverCardTrigger, type HoverCardPopupProps } from "./components/hover-card";
export { IconButton, iconButtonStyles, type IconButtonProps } from "./components/icon-button";
export { Input, type InputProps } from "./components/input";
export { Kbd, kbdStyles, type KbdProps } from "./components/kbd";
export { Layer, Layers, layersStyles, type LayerProps, type LayersProps } from "./components/layers";
export { PageList, PageListItem, pageListStyles, type PageListItemProps, type PageListProps } from "./components/page-list";
export { Property, PropertyList, propertyListStyles, type PropertyListProps, type PropertyProps } from "./components/property-list";
export {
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
  type MenuCheckboxItemProps,
  type MenuItemProps,
  type MenuPopupProps,
  type MenuRadioItemProps,
} from "./components/menu";
export { Meter, type MeterProps } from "./components/meter";
export { PageHeader, type PageHeaderProps } from "./components/page-header";
export { Pagination, type PaginationProps } from "./components/pagination";
export {
  control,
  Playground,
  PlaygroundHeadings,
  type PlaygroundControl,
  type PlaygroundProps,
  type PlaygroundValues,
} from "./components/playground";
export { Popover, PopoverClose, PopoverPopup, PopoverTrigger, type PopoverPopupProps } from "./components/popover";
export { Progress, progressStyles, type ProgressProps } from "./components/progress";
export { Radio, RadioGroup, type RadioGroupProps, type RadioProps } from "./components/radio-group";
export { SegmentedControl, segmentedStyles, type SegmentedControlProps, type SegmentedOption } from "./components/segmented-control";
export { ScrollArea, type ScrollAreaProps } from "./components/scroll-area";
export { Select, type SelectAvatar, type SelectItem, type SelectProps } from "./components/select";
export { Separator, separatorStyles, type SeparatorProps } from "./components/separator";
export {
  AccountBox,
  NavItem,
  NavSection,
  Sidebar,
  SpaceSwitcher,
  type AccountBoxProps,
  type NavItemProps,
  type SidebarProps,
  type Space,
  type SpaceSwitcherProps,
} from "./components/sidebar";
export { Skeleton, skeletonStyles, type SkeletonProps } from "./components/skeleton";
export { Slider, type SliderProps } from "./components/slider";
export { SpecTree, type SpecTreeNode, type SpecTreeProps } from "./components/spec-tree";
export { Spinner, spinnerStyles, type SpinnerProps } from "./components/spinner";
export { Switch, type SwitchProps } from "./components/switch";
export { Tab, TabList, TabPanel, Tabs, type TabProps } from "./components/tabs";
export { Textarea, textareaStyles, type TextareaProps } from "./components/textarea";
export {
  createToastManager,
  ToastProvider,
  toastStyles,
  useToast,
  type ToastManager,
  type ToastProviderProps,
  type ToastType,
} from "./components/toast";
export {
  RouterProvider,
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

// ---- Helpers ----------------------------------------------------------------------
export { cn, tv, type VariantProps } from "./lib/tv";
