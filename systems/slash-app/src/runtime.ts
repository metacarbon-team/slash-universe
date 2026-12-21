// Slash app's runtime: every component, icon and helper, and nothing else. It's what a published
// version's runtime.js bundles (pnpm ds:publish), which prototypes on App design canvases load,
// and what src/index.ts re-exports. Every component exported here has a DSDS entry in manifest/
// whose sourceFiles point at its file; pnpm ds:check enforces it. Patterns have no code: they're
// entries on how to use these components together.

// ---- Components -------------------------------------------------------------------
export { Alert, alertStyles, type AlertActionProps, type AlertDismissProps, type AlertIconProps, type AlertRootProps } from "./components/alert";
export { Breadcrumbs, breadcrumbsStyles, type BreadcrumbsIconProps, type BreadcrumbsItemProps, type BreadcrumbsRootProps } from "./components/breadcrumbs";
export { AppShell, appShellStyles, type AppShellPageProps, type AppShellRootProps } from "./components/app-shell";
export { Button, ButtonIcon, buttonStyles, type ButtonIconProps, type ButtonProps } from "./components/button";
export { Card, cardStyles, type CardRootProps } from "./components/card";
export { CHART_COLOR_ORDER, Chart, chartStyles, type ChartColor, type ChartFormat, type ChartProps, type ChartSeries } from "./components/chart";
export {
  FlowShell,
  flowShellStyles,
  type FlowShellFooterProps,
  type FlowShellBodyProps,
  type FlowShellHeaderProps,
  type FlowShellMainProps,
  type FlowShellSwitcherItemProps,
  type FlowShellSwitcherProps,
  type FlowShellTitleProps,
} from "./components/flow-shell";
export { Stepper, stepperStyles, type StepperProps } from "./components/stepper";
export { Form, formStyles, type FormActionsProps, type FormRootProps, type FormRowProps, type FormSectionProps } from "./components/form";
export { UploadZone, uploadZoneStyles, type UploadZoneFileProps, type UploadZoneRootProps, type UploadZoneTitleProps } from "./components/upload-zone";
export { ButtonGroup, buttonGroupStyles, type ButtonGroupProps } from "./components/button-group";
export { Checkbox, checkboxStyles, type CheckboxBoxProps, type CheckboxControlProps, type CheckboxRootProps } from "./components/checkbox";
export { Choicebox, choiceboxStyles, type ChoiceboxItemProps, type ChoiceboxRootProps, type ChoiceboxType, type ChoiceboxControlPosition, type ChoiceboxLayout } from "./components/choicebox";
export {
  Combobox,
  comboboxStyles,
  type ComboboxPopupProps,
  type ComboboxFieldProps,
  type ComboboxItemProps,
  type ComboboxOption,
  type ComboboxOptionGroup,
  type ComboboxRootProps,
} from "./components/combobox";
export { Collapsible, collapsibleStyles, type CollapsiblePanelProps, type CollapsibleRootProps, type CollapsibleTriggerProps } from "./components/collapsible";
export { EmptyState, emptyStateStyles, type EmptyStateIconProps, type EmptyStateRootProps } from "./components/empty-state";
export { IconButton,iconButtonStyles, type IconButtonProps } from "./components/icon-button";
export { InputGroup, inputGroupStyles, type InputGroupProps } from "./components/input-group";
export { Kbd, kbdStyles, type KbdProps } from "./components/kbd";
export { fieldStyles, Input, inputButtonStyles, useInputRoot, type FieldSize, type InputButtonProps, type InputFieldProps, type InputLabelProps, type InputRootProps, type ValidationState } from "./components/input";
export {
  Menu,
  menuStyles,
  type MenuCheckboxItemProps,
  type MenuItemProps,
  type MenuLinkItemProps,
  type MenuPopupProps,
  type MenuRadioGroupProps,
  type MenuRadioItemProps,
  type MenuRootProps,
  type MenuSubmenuProps,
  type MenuSubmenuTriggerProps,
  type MenuTriggerProps,
} from "./components/menu";
export { PageHeader, pageHeaderStyles, type PageHeaderTitleProps } from "./components/page-header";
export { Aggregations, aggregationsStyles, type AggregationsItemProps } from "./components/aggregations";
export { TableToolbar, tableToolbarStyles } from "./components/table-toolbar";
export { Popover, popoverStyles, type PopoverPopupProps, type PopoverRootProps, type PopoverTriggerProps } from "./components/popover";
export { Drawer, drawerStyles, type DrawerRootProps } from "./components/drawer";
export { Dialog, dialogStyles, type DialogHeaderProps, type DialogPopupProps, type DialogRootProps, type DialogSideProps, type DialogTabsProps } from "./components/dialog";
export { createToastManager, Toast, toastStyles, useToast, type ToastManager, type ToastOptions, type ToastManagerApi, type ToastProviderProps, type ToastColor } from "./components/toast";
export { HoverCard, hoverCardStyles, type HoverCardPopupProps, type HoverCardRootProps, type HoverCardTriggerProps } from "./components/hover-card";
export { Tooltip, tooltipStyles, type TooltipPopupProps, type TooltipProviderProps, type TooltipRootProps, type TooltipTriggerProps } from "./components/tooltip";
export { Select, selectStyles, type SelectItemProps, type SelectOption, type SelectRootProps, type SelectTriggerProps, type SelectVariant } from "./components/select";
export { Sidebar, sidebarStyles, type SidebarAccount, type SidebarAccountSwitcherProps, type SidebarGroupProps, type SidebarItemProps, type SidebarRootProps, type SidebarSectionProps } from "./components/sidebar";
export { Table, TableCollection, type TableBodyProps, type TableEmptyProps, type TableGroupHeaderProps, type TableGroupRowProps, type TableRootProps, type TableRowProps } from "./components/table";
export { type Key, type Selection, type TableCellProps, type TableHeaderCellProps } from "./components/table";
export { useSort, type TableSectionHeaderProps, type TableSort } from "./components/html-table";
export {
  Spreadsheet,
  spreadsheetStyles,
  type SpreadsheetCellProps,
  type SpreadsheetComboboxCellProps,
  type SpreadsheetHeaderCellProps,
  type SpreadsheetInputCellProps,
  type SpreadsheetMark,
  type SpreadsheetRootProps,
} from "./components/spreadsheet";
export { Tabs, tabsStyles, type TabsRootProps, type TabsTabProps } from "./components/tabs";
export { Badge, badgeStyles, type BadgeProps } from "./components/badge";
export { InlineChip, inlineChipStyles, type InlineChipProps } from "./components/inline-chip";
export { Counter, counterStyles, type CounterProps } from "./components/counter";
export { PaymentCard, paymentCardStyles, type PaymentCardProps, type PaymentCardMaterial } from "./components/payment-card";
export { Truncate, truncateStyles, type TruncateProps } from "./components/truncate";
export { Timestamp, timestampStyles, formatDate, formatExact, formatRelative, type TimestampProps } from "./components/timestamp";
export { RadioGroup, radioGroupStyles, type RadioGroupItemProps, type RadioGroupRootProps } from "./components/radio-group";
export { SegmentedControl, segmentedControlStyles, type SegmentedControlItemProps, type SegmentedControlRootProps, type SegmentedControlSize } from "./components/segmented-control";
export { Switch, switchStyles, type SwitchControlProps, type SwitchRootProps, type SwitchSize } from "./components/switch";
export { Textarea, textareaStyles, type TextareaProps } from "./components/textarea";
export { Calendar, calendarStyles, type CalendarProps, type DateRange, type UnavailableDates } from "./components/calendar";
export { DatePicker, datePickerStyles, type DatePickerProps, type DatePreset } from "./components/date-picker";
export { FilterPill, filterPillStyles, type FilterOption, type FilterPillDateProps, type FilterPillProps, type FilterPillSearchProps, type FilterPillSortProps } from "./components/filter-pill";
export { ScrollArea, scrollAreaStyles, type ScrollAreaProps } from "./components/scroll-area";
export { Separator, separatorStyles, type SeparatorProps } from "./components/separator";
export { Bleed, bleedStyles, type BleedProps } from "./components/bleed";
export { Skeleton, skeletonStyles, type SkeletonProps } from "./components/skeleton";
export { Spinner, spinnerStyles, type SpinnerProps } from "./components/spinner";
export { Avatar, avatarBadgeStyles, avatarGroupStyles, avatarStyles, type AvatarBadge, type AvatarBadgeCorner, type AvatarGroupProps, type AvatarProps } from "./components/avatar";
export { CRYPTO_ICON_NAMES, CryptoIcon, cryptoIconStyles, type CryptoIconName, type CryptoIconProps } from "./components/crypto-icon";
export { ProgressBar, progressBarStyles, type ProgressBarRootProps, type ProgressBarValueProps } from "./components/progress-bar";
export { ProgressCircle, progressCircleStyles, type ProgressCircleProps } from "./components/progress-circle";
export { DescriptionList, descriptionListStyles, type DescriptionListActionProps, type DescriptionListMoreProps, type DescriptionListRootProps, type DescriptionListSectionProps, type DescriptionListValueProps } from "./components/description-list";
export { ListItem, listItemStyles, type ListItemDescriptionProps, type ListItemFlagProps, type ListItemLeadingProps, type ListItemRootProps, type ListItemSize, type ListItemTitleProps, type ListItemTone, type ListItemValueProps, type ListItemVariant } from "./components/list-item";
export { List, listStyles, type ListGroupProps, type ListRootProps } from "./components/list";
export { EntityIcon, entityIconStyles, type EntityIconColor, type EntityIconProps, type EntityIconTone } from "./components/entity-icon";

// ---- Icons ------------------------------------------------------------------------
// The system's own icons, from icons/*.svg, for what Phosphor doesn't have. Phosphor's come from
// @phosphor-icons/react; these take the same props.
export * from "./icons.generated";

// ---- Helpers ----------------------------------------------------------------------
export { cn, tv, type VariantProps } from "./lib/tv";
