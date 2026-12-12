import { LabelPicker, type LabelPickerProps, type PickerLabel } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  creatable: boolean;
  title: string;
};
const defaults: DemoProps = { creatable: true, title: "Labels" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "creatable", label: "Allow creating" },
  { type: "text", prop: "title", label: "Title", maxLength: 24 },
];

const LABELS: PickerLabel[] = [
  { id: "bug", name: "bug", color: "var(--pui-danger)", description: "Something isn't working" },
  { id: "feature", name: "feature", color: "var(--pui-primary)", description: "New capability or request" },
  { id: "docs", name: "documentation", color: "var(--pui-info)", description: "Improvements to the docs" },
  { id: "good-first", name: "good first issue", color: "var(--pui-success)", description: "Good for newcomers" },
  { id: "blocked", name: "blocked", color: "var(--pui-warning)", description: "Waiting on something else" },
  { id: "wontfix", name: "wontfix", color: "var(--pui-muted-foreground)", description: "This will not be worked on" },
];

function Preview({ props }: { props: DemoProps }) {
  const [ids, setIds] = useState(["bug", "blocked"]);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <LabelPicker title={props.title} options={LABELS} value={ids} onValueChange={setIds} onCreate={props.creatable ? () => undefined : undefined} />
      <p className="m-0 text-xs text-pui-muted-foreground">Type “perf” and press Enter to create a label. Backspace in an empty filter removes the last one.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64 scale-90">
      <LabelPicker options={LABELS.slice(0, 3)} defaultValue={["bug"]} />
    </div>
  );
}

/** Custom colors from your own palette. */
function TeamDemo() {
  return (
    <LabelPicker
      title="Teams"
      placeholder="Filter teams"
      options={[
        { id: "web", name: "Web", color: "#8b5cf6" },
        { id: "ios", name: "iOS", color: "#0ea5e9" },
        { id: "android", name: "Android", color: "#22c55e" },
        { id: "infra", name: "Infra", color: "#f97316" },
      ]}
      defaultValue={["web", "infra"]}
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<LabelPicker\n  options={labels}\n  value={selected}\n  onValueChange={setSelected}${props.creatable ? "\n  onCreate={(label) => api.createLabel(label)}" : ""}${props.title === "Labels" ? "" : `\n  title="${props.title}"`}\n/>`,
  propsTable: propDocs<LabelPickerProps>()([
    { name: "options", type: "PickerLabel[]", required: true, description: "Labels: { id, name, color, description? }." },
    { name: "value", type: "string[]", description: "Controlled selected ids." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Initial selection when uncontrolled." },
    { name: "onValueChange", type: "(ids: string[]) => void", description: "Called after every toggle." },
    { name: "onCreate", type: "(label) => PickerLabel | void", description: "Enables Create label; return the saved label or nothing to keep the suggested one." },
    { name: "palette", type: "string[]", default: "theme tones", description: "Colors for new labels; one is picked from the name." },
    { name: "title", type: "string", default: '"Labels"', description: "Heading and listbox name." },
    { name: "placeholder", type: "string", default: '"Filter or create labels"', description: "Filter placeholder and name." },
  ]),
  keyboard: [
    { keys: "ArrowUp / ArrowDown", action: "Move through labels and Create" },
    { keys: "Home / End", action: "First or last row" },
    { keys: "Enter", action: "Toggle the active label or create the typed one" },
    { keys: "Backspace", action: "Remove the last chip when the filter is empty" },
    { keys: "Escape", action: "Clear the filter" },
  ],
  a11y: [
    "The filter is a combobox that controls a multi-select listbox through aria-activedescendant.",
    "Options report aria-selected; chips have named Remove buttons.",
    "A status region announces added, removed and created labels.",
  ],
  reducedMotion: "Chips and checkmarks appear without scaling.",
  examples: [{ title: "Custom colors", description: "Any CSS color works, without Create.", Demo: TeamDemo }],
};
export default item;
