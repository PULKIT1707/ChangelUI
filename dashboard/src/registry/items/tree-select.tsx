import { TreeSelect, type TreeSelectNode, type TreeSelectProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { multiple: boolean; maxChips: number; disabled: boolean; placeholder: string };
const defaults: DemoProps = { multiple: true, maxChips: 2, disabled: false, placeholder: "Choose regions" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "multiple", label: "Multiple" },
  { type: "number", prop: "maxChips", label: "Max chips", min: 1, max: 5, step: 1 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
  { type: "text", prop: "placeholder", label: "Placeholder", maxLength: 30 },
];

const REGIONS: TreeSelectNode[] = [
  {
    value: "americas",
    label: "Americas",
    children: [
      { value: "us-east", label: "US East (Virginia)" },
      { value: "us-west", label: "US West (Oregon)" },
      { value: "ca-central", label: "Canada (Montreal)" },
      { value: "sa-east", label: "South America (São Paulo)", disabled: true },
    ],
  },
  {
    value: "europe",
    label: "Europe",
    children: [
      { value: "eu-west", label: "Ireland" },
      { value: "eu-central", label: "Frankfurt" },
      { value: "eu-north", label: "Stockholm" },
    ],
  },
  {
    value: "apac",
    label: "Asia Pacific",
    children: [
      { value: "ap-south", label: "Mumbai" },
      { value: "ap-northeast", label: "Tokyo" },
      { value: "ap-southeast", label: "Sydney" },
    ],
  },
];

const FOLDERS: TreeSelectNode[] = [
  {
    value: "design",
    label: "Design",
    children: [
      { value: "design/brand", label: "Brand", children: [{ value: "design/brand/logos", label: "Logos" }, { value: "design/brand/type", label: "Typography" }] },
      { value: "design/product", label: "Product screens" },
    ],
  },
  {
    value: "eng",
    label: "Engineering",
    children: [
      { value: "eng/rfcs", label: "RFCs" },
      { value: "eng/runbooks", label: "Runbooks" },
    ],
  },
  { value: "archive", label: "Archive" },
];

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<string[]>(["us-east", "eu-west", "eu-central", "eu-north"]);
  return (
    <div className="flex min-h-[380px] w-full max-w-sm flex-col gap-1.5 self-start pt-4">
      <span className="text-sm font-medium text-pui-foreground">Deploy to</span>
      <TreeSelect
        key={props.multiple ? "m" : "s"}
        nodes={REGIONS}
        multiple={props.multiple}
        value={props.multiple ? value : value.slice(0, 1)}
        onValueChange={setValue}
        maxChips={props.maxChips}
        disabled={props.disabled}
        placeholder={props.placeholder}
        defaultExpanded={["europe"]}
        label="Regions"
      />
      <span className="text-xs text-pui-muted-foreground">Picking a whole continent collapses it into one chip.</span>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <TreeSelect nodes={REGIONS} multiple defaultValue={["eu-west", "eu-central", "eu-north", "us-east"]} label="Mini" />
    </div>
  );
}

function SingleFolder() {
  const [value, setValue] = useState<string[]>(["eng/runbooks"]);
  return (
    <div className="flex min-h-[340px] w-full max-w-xs flex-col gap-1.5">
      <span className="text-sm font-medium text-pui-foreground">Move to folder</span>
      <TreeSelect nodes={FOLDERS} value={value} onValueChange={setValue} label="Folder" placeholder="Pick a folder" searchPlaceholder="Find a folder" />
      <span className="text-xs text-pui-muted-foreground">Selected: {value[0] ?? "none"}</span>
    </div>
  );
}

function Empty() {
  return (
    <div className="flex min-h-[300px] w-full max-w-xs flex-col gap-1.5">
      <span className="text-sm font-medium text-pui-foreground">Category (try typing “zz”)</span>
      <TreeSelect nodes={FOLDERS} multiple label="Categories" emptyText="No folders match. Check the spelling." />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<TreeSelect\n  nodes={regions}${p.multiple ? "\n  multiple" : ""}\n  value={selected}\n  onValueChange={setSelected}${p.maxChips !== 2 ? `\n  maxChips={${p.maxChips}}` : ""}\n  placeholder="${p.placeholder}"\n  label="Regions"${p.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<TreeSelectProps>()([
    { name: "nodes", type: "TreeSelectNode[]", required: true, description: "Tree of { value, label, children?, disabled? }." },
    { name: "value", type: "string[]", description: "Selected values (controlled). Leaf values in multiple mode." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Initial selection." },
    { name: "onValueChange", type: "(value: string[]) => void", description: "Called on every change." },
    { name: "multiple", type: "boolean", default: "false", description: "Checkboxes with parent/child cascading." },
    { name: "placeholder", type: "string", default: '"Select…"', description: "Shown with nothing selected." },
    { name: "searchPlaceholder", type: "string", default: '"Search…"', description: "Filter field placeholder." },
    { name: "emptyText", type: "string", default: '"No matches"', description: "Shown when the filter finds nothing." },
    { name: "maxChips", type: "number", default: "2", description: "Chips before the +N counter." },
    { name: "defaultExpanded", type: "string[]", default: "[]", description: "Branches open on first open." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the field." },
    { name: "label", type: "string", default: '"Select"', description: "Accessible name of the field and tree." },
  ]),
  keyboard: [
    { keys: "↓ (on the field)", action: "Open the panel" },
    { keys: "↑ / ↓", action: "Move through visible nodes" },
    { keys: "→ / ←", action: "Expand or collapse a branch, or jump to the parent" },
    { keys: "Enter", action: "Select, or toggle the check" },
    { keys: "Esc", action: "Close and return focus" },
  ],
  a11y: [
    "The field is a combobox with aria-haspopup=\"tree\"; the panel is a real tree with aria-level and aria-expanded.",
    "Focus stays in the search box and aria-activedescendant follows the highlighted node.",
    "Partly checked parents report aria-checked=\"mixed\".",
    "Each chip has its own Remove button, outside the toggle.",
  ],
  reducedMotion: "The panel appears without the scale-in.",
  examples: [
    { title: "Single select, nested folders", description: "Any level can be picked; the panel closes on choice.", Demo: SingleFolder },
    { title: "Honest empty state", description: "Filtering to nothing says so instead of showing a blank panel.", Demo: Empty },
  ],
};
export default item;
