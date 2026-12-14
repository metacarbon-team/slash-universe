// Slash app's runtime: every component, pattern and helper, and nothing else. It's what a
// published version's runtime.js bundles (pnpm ds:publish), which prototypes on App design
// canvases load, and what src/index.ts re-exports. Every component and pattern exported here has
// a DSDS entry in manifest/ whose sourceFiles (or rel: source ref) points at its file; pnpm
// ds:check enforces it.

// ---- Components -------------------------------------------------------------------
export { Button, ButtonIcon, buttonStyles, type ButtonIconProps, type ButtonProps } from "./components/button";
export { Checkbox, checkboxStyles, type CheckboxControlProps, type CheckboxRootProps } from "./components/checkbox";
export { IconButton,iconButtonStyles, type IconButtonProps } from "./components/icon-button";
export { fieldStyles, Input, useInputRoot, type FieldSize, type InputFieldProps, type InputRootProps, type ValidationState } from "./components/input";
export { Panel, panelStyles, type PanelRootProps } from "./components/panel";
export { Select, selectStyles, type SelectItemProps, type SelectRootProps, type SelectTriggerProps } from "./components/select";
export { Table, tableStyles, type TableRootProps, type TableRowProps } from "./components/table";
export { Tabs, tabsStyles, type TabsRootProps, type TabsTabProps } from "./components/tabs";
export { Tag, tagStyles, type TagProps } from "./components/tag";

// ---- Patterns ---------------------------------------------------------------------
export { PageHeader, pageHeaderStyles, type PageHeaderRootProps } from "./patterns/page-header";
export {
  SidebarShell,
  sidebarShellStyles,
  type SidebarShellItemProps,
  type SidebarShellRootProps,
  type SidebarShellSectionProps,
} from "./patterns/sidebar-shell";

// ---- Helpers ----------------------------------------------------------------------
export { cn, tv, type VariantProps } from "./lib/tv";
