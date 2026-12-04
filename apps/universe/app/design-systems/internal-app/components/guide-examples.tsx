"use client";

// Live examples for a guide's topics, like New component's: what a variant, a state, motion, a
// spec tree and a canvas look like, built only from the Internal app system. Mock data only.
// The trees and the do and don't code come from the guide's entry; these are what only a live
// page can show.

import { CaretDown, LinkSimple, PencilSimple, Trash } from "@phosphor-icons/react";
import {
  Button,
  CanvasPlayground,
  Field,
  Input,
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
  SpecTree,
  Switch,
  type SpecTreeNode,
} from "@slash-universe/internal-app";

const BUTTON_STYLES = [
  `export const buttonStyles = tv({`,
  `  base: "inline-flex items-center gap-1.5 rounded-sm transition …",`,
  `  variants: {`,
  `    variant: {`,
  `      default: "border border-tertiary bg-primary hover:bg-tertiary active:bg-muted …",`,
  `      cta: "bg-inverse-primary text-inverse-primary hover:bg-inverse-tertiary …",`,
  `      ghost: "text-primary hover:bg-muted active:bg-selected …",`,
  `    },`,
  `    size: {`,
  `      sm: "h-control-sm px-2.5 text-label-13-medium",`,
  `      md: "h-control-md px-3 text-label-14-medium",`,
  `      lg: "h-control-lg px-4 text-label-14-medium",`,
  `    },`,
  `  },`,
  `  defaultVariants: { variant: "default", size: "md" },`,
  `});`,
].join("\n");

function VariantsAndSizes() {
  return (
    <CanvasPlayground
      id="example-variants-and-sizes"
      title="Button variants and sizes"
      description="Three of Button's variants, then its three sizes. Each is set with one prop, and all of them are defined in the tv() call below."
      code={BUTTON_STYLES}
    >
      <CanvasPlayground.Item caption="default">
        <Button>Save draft</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="cta">
        <Button variant="cta">Invite member</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="ghost">
        <Button variant="ghost">Cancel</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="sm">
        <Button size="sm">Small</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="md">
        <Button>Medium</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="lg">
        <Button size="lg">Large</Button>
      </CanvasPlayground.Item>
    </CanvasPlayground>
  );
}

function States() {
  return (
    <CanvasPlayground
      id="example-states"
      title="Shared states"
      description="Press Tab to move through the controls: each one shows the same focus ring. Hover and press raise the background one step each. Disabled controls respond to neither."
      code={[
        `<Button>Save draft</Button>`,
        `<Button disabled>Save draft</Button>`,
        `<Button loading>Saving</Button>`,
        `<Field label="Email" error="Enter a whole email, like maya@slash.com." invalid>`,
        `  <Input defaultValue="maya@" />`,
        `</Field>`,
        `<Switch label="Email me" defaultChecked />`,
      ].join("\n")}
    >
      <CanvasPlayground.Item caption="rest">
        <Button>Save draft</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="disabled">
        <Button disabled>Save draft</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="loading">
        <Button loading>Saving</Button>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="invalid">
        <Field label="Email" error="Enter a whole email, like maya@slash.com." invalid className="w-64">
          <Input defaultValue="maya@" />
        </Field>
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="on">
        <Switch label="Email me" defaultChecked />
      </CanvasPlayground.Item>
    </CanvasPlayground>
  );
}

function Motion() {
  return (
    <CanvasPlayground
      id="example-motion"
      title="Popup motion"
      description="Open the menu. It fades in and scales up from 98% at its origin, over 200ms. With reduced motion on, it only fades."
      code={[
        `// src/lib/styles.ts, on every popup`,
        `export const popupMotion =`,
        `  "origin-(--transform-origin) transition-[opacity,scale] duration-(--duration-base) " +`,
        `  "data-starting-style:opacity-0 data-ending-style:opacity-0 " +`,
        `  "motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98";`,
      ].join("\n")}
    >
      <CanvasPlayground.Item caption="menu">
        <Menu>
          <MenuTrigger render={<Button iconEnd={<CaretDown />}>Actions</Button>} />
          <MenuPopup className="w-56">
            <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
            <MenuItem icon={<LinkSimple />} meta="⌘L">
              Copy link
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash />} destructive>
              Delete canvas
            </MenuItem>
          </MenuPopup>
        </Menu>
      </CanvasPlayground.Item>
    </CanvasPlayground>
  );
}

// A checkbox the system doesn't have yet, as its entry would describe it.
const CHECKBOX_TREE: SpecTreeNode = {
  label: "Checkbox",
  children: [
    { label: "Checked", children: [{ label: "Off" }, { label: "On" }, { label: "Mixed" }] },
    { label: "States", children: [{ label: "Hover" }, { label: "Keyboard focus" }, { label: "Disabled" }, { label: "Invalid" }] },
    { label: "Content", children: [{ label: "Label" }, { label: "Description" }] },
    { label: "Keyboard", children: [{ label: "Space" }, { label: "Tab" }] },
    { label: "Errors", children: [{ label: "Required and left off" }] },
  ],
};

function EntrySpecTree() {
  return (
    <CanvasPlayground
      id="example-spec-tree"
      resizable
      title="Checkbox spec tree"
      description="Every case a checkbox must support, as its entry would list them: each trait, then Keyboard and Errors. On a component's page, each case links to the canvas that shows it."
    >
      <SpecTree tree={CHECKBOX_TREE} className="w-full" />
    </CanvasPlayground>
  );
}

const NOTIFY = "Email me when a canvas needs my review";

function Canvas() {
  return (
    <CanvasPlayground
      id="example-canvas"
      title="States"
      description="Off by default. Disabled when the person's role can't change the setting, with the reason shown nearby."
      code={[`<Switch label="${NOTIFY}" />`, `<Switch label="${NOTIFY}" defaultChecked />`, `<Switch label="${NOTIFY}" disabled />`].join("\n")}
    >
      <CanvasPlayground.Item caption="off">
        <Switch label={NOTIFY} />
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="on">
        <Switch label={NOTIFY} defaultChecked />
      </CanvasPlayground.Item>
      <CanvasPlayground.Item caption="disabled">
        <Switch label={NOTIFY} disabled />
      </CanvasPlayground.Item>
    </CanvasPlayground>
  );
}

/** A guide's live example for one topic, by the entry's id and the topic's; nothing for a topic without one. */
export function GuideExample({ entry, topic }: { entry: string; topic: string }) {
  if (entry !== "new-component") return null;
  switch (topic) {
    case "variants-and-sizes":
      return <VariantsAndSizes />;
    case "states":
      return <States />;
    case "motion":
      return <Motion />;
    case "entry":
      return <EntrySpecTree />;
    case "examples":
      return <Canvas />;
    default:
      return null;
  }
}
