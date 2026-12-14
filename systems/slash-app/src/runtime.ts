// Slash app's runtime: every component, icon and helper, and nothing else. It's what a published
// version's runtime.js bundles (pnpm ds:publish), which prototypes on App design canvases load,
// and what src/index.ts re-exports. Every component exported here has a DSDS entry in manifest/
// whose sourceFiles point at its file; pnpm ds:check enforces it. Patterns have no code: they're
// entries on how to use these components together.

// ---- Components -------------------------------------------------------------------
export { Alert, alertStyles, type AlertDismissProps, type AlertIconProps, type AlertRootProps } from "./components/alert";
export { Breadcrumbs, breadcrumbsStyles, type BreadcrumbsIconProps, type BreadcrumbsItemProps, type BreadcrumbsRootProps } from "./components/breadcrumbs";
export { Button, ButtonIcon, buttonStyles, type ButtonIconProps, type ButtonProps } from "./components/button";
export { ButtonGroup, buttonGroupStyles, type ButtonGroupProps } from "./components/button-group";
export { Checkbox, checkboxStyles, type CheckboxControlProps, type CheckboxRootProps } from "./components/checkbox";
export { Collapsible, collapsibleStyles, type CollapsiblePanelProps, type CollapsibleRootProps, type CollapsibleTriggerProps } from "./components/collapsible";
export { EmptyState, emptyStateStyles, type EmptyStateIconProps, type EmptyStateRootProps } from "./components/empty-state";
export { IconButton,iconButtonStyles, type IconButtonProps } from "./components/icon-button";
export { fieldStyles, Input, useInputRoot, type FieldSize, type InputFieldProps, type InputRootProps, type ValidationState } from "./components/input";
export { Panel, panelStyles, type PanelRootProps } from "./components/panel";
export { Select, selectStyles, type SelectItemProps, type SelectRootProps, type SelectTriggerProps } from "./components/select";
export { Table, tableStyles, type TableRootProps, type TableRowProps } from "./components/table";
export { Tabs, tabsStyles, type TabsRootProps, type TabsTabProps } from "./components/tabs";
export { Badge, badgeStyles, type BadgeProps } from "./components/badge";

// ---- Icons ------------------------------------------------------------------------
// The system's own icons, from icons/*.svg, for what Phosphor doesn't have. Phosphor's come from
// @phosphor-icons/react; these take the same props.
export * from "./icons.generated";

// ---- Helpers ----------------------------------------------------------------------
export { cn, tv, type VariantProps } from "./lib/tv";
