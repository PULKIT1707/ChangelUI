import { StatusPicker, type StatusOption, type StatusPickerProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { showLabel: boolean; disabled: boolean };
const defaults: DemoProps = { showLabel: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "showLabel", label: "Show label" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const ISSUES = [
  { key: "WEB-212", title: "Checkout button overlaps footer on iOS", status: "in-progress" },
  { key: "WEB-207", title: "Add dark mode to email templates", status: "todo" },
  { key: "WEB-199", title: "Rate-limit password reset requests", status: "in-review" },
  { key: "WEB-188", title: "Migrate image CDN to new bucket", status: "done" },
];
function Preview({ props }: { props: DemoProps }) {
  const [status, setStatus] = useState<Record<string, string>>(() => Object.fromEntries(ISSUES.map((i) => [i.key, i.status])));
  return (
    <ul className="flex w-full max-w-xl flex-col divide-y divide-pui-border rounded-pui-xl border border-pui-border bg-pui-surface">
      {ISSUES.map((i) => (
        <li key={i.key} className="flex items-center gap-3 px-3 py-2">
          <StatusPicker
            label={`${i.key} status`}
            value={status[i.key]}
            onValueChange={(v) => setStatus((s) => ({ ...s, [i.key]: v }))}
            showLabel={props.showLabel}
            disabled={props.disabled}
          />
          <span className="w-16 shrink-0 font-mono text-xs text-pui-muted-foreground">{i.key}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-pui-foreground">{i.title}</span>
        </li>
      ))}
    </ul>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex flex-col gap-2">
      <StatusPicker defaultValue="in-progress" />
      <StatusPicker defaultValue="done" />
    </div>
  );
}
const SUPPORT: StatusOption[] = [
  { id: "new", label: "New", kind: "todo" },
  { id: "triaged", label: "Triaged", kind: "started", progress: 0.25 },
  { id: "waiting", label: "Waiting on customer", kind: "started", progress: 0.5 },
  { id: "solved", label: "Solved", kind: "done" },
  { id: "spam", label: "Spam", kind: "canceled" },
];
/** A support desk's own workflow with custom ring progress. */
function CustomDemo() {
  return <StatusPicker options={SUPPORT} defaultValue="triaged" label="Ticket status" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<StatusPicker\n  value={issue.status}\n  onValueChange={(status) => update(issue.id, { status })}${props.showLabel ? "" : "\n  showLabel={false}"}${props.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<StatusPickerProps>()([
    { name: "options", type: "StatusOption[]", default: "Backlog … Canceled", description: "{ id, label, kind, progress? }; kind picks the ring style." },
    { name: "value", type: "string", description: "Controlled option id." },
    { name: "defaultValue", type: "string", default: "first option", description: "Initial id when uncontrolled." },
    { name: "onValueChange", type: "(id: string) => void", description: "Fires when a different status is picked." },
    { name: "showLabel", type: "boolean", default: "true", description: "Icon only when false." },
    { name: "label", type: "string", default: "\"Status\"", description: "Prefix of the trigger name (\"Status: Todo\")." },
    { name: "placeholder", type: "string", default: "\"Change status…\"", description: "Filter input placeholder." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the trigger." },
  ]),
  keyboard: [
    { keys: "Enter / Space / ↓", action: "Open the menu" },
    { keys: "1-9", action: "Pick the status with that number" },
    { keys: "Type", action: "Filter by name" },
    { keys: "↑ / ↓ then Enter", action: "Move and pick" },
    { keys: "Esc", action: "Close and return focus to the trigger" },
  ],
  a11y: [
    "The trigger is named with the current status and exposes aria-haspopup and aria-expanded.",
    "The filter is a combobox using aria-activedescendant over a listbox; options carry aria-selected.",
    "Clicking outside closes the menu without moving focus.",
  ],
  reducedMotion: "Rings fill and the menu opens without the spring.",
  examples: [{ title: "Custom workflow", description: "Support desk states with their own ring progress.", Demo: CustomDemo }],
};
export default item;
