import { SplitButton, type SplitButtonOption, type SplitButtonProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  variant: NonNullable<SplitButtonProps["variant"]>;
  tone: NonNullable<SplitButtonProps["tone"]>;
  size: NonNullable<SplitButtonProps["size"]>;
  selectBehavior: NonNullable<SplitButtonProps["selectBehavior"]>;
  loading: boolean;
};

const defaults: DemoProps = { variant: "solid", tone: "success", size: "md", selectBehavior: "switch", loading: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["solid", "outline", "soft", "ghost"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "neutral", "success", "warning", "danger", "info"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "selectBehavior", label: "On pick", options: ["switch", "run"] },
  { type: "boolean", prop: "loading", label: "Loading" },
];

const MERGE: SplitButtonOption[] = [
  { value: "merge", label: "Create a merge commit", description: "All commits from this branch are added to the base branch with a merge commit." },
  { value: "squash", label: "Squash and merge", description: "The 6 commits are combined into one commit on the base branch." },
  { value: "rebase", label: "Rebase and merge", description: "The 6 commits are rebased and added to the base branch one by one." },
];

const PAST: Record<string, string> = { merge: "Merged with a merge commit", squash: "Squashed into one commit", rebase: "Rebased 6 commits" };

function Preview({ props }: { props: DemoProps }) {
  const [log, setLog] = useState<string[]>([]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-pui-foreground">This branch has no conflicts with the base branch</span>
        <span className="text-xs text-pui-muted-foreground">Merging can be performed automatically. Your last choice is remembered on this device.</span>
      </div>
      <div>
        <SplitButton
          options={MERGE}
          storageKey="demo-merge-method"
          menuTitle="Merge method"
          menuLabel="Choose merge method"
          variant={props.variant}
          tone={props.tone}
          size={props.size}
          selectBehavior={props.selectBehavior}
          loading={props.loading}
          onAction={(v) => setLog((l) => [PAST[v] ?? v, ...l].slice(0, 3))}
        />
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-xs text-pui-muted-foreground" aria-live="polite">
        {log.length === 0 ? <li>Press the button or pick another method from the menu.</li> : log.map((l, i) => <li key={`${l}-${i}`}>{l}</li>)}
      </ul>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <SplitButton options={MERGE.slice(1)} tone="success" size="sm" />
    </div>
  );
}

const PUBLISH: SplitButtonOption[] = [
  { value: "publish", label: "Publish now", description: "Visible to everyone right away." },
  { value: "schedule", label: "Schedule…", description: "Pick a date and time to go live." },
  { value: "draft", label: "Save as draft", description: "Only editors can see it." },
];

/** A neutral outline variant in an editor toolbar; the pick runs once and the main action stays. */
function PublishDemo() {
  const [status, setStatus] = useState("Unsaved changes");
  return (
    <div className="flex w-full max-w-lg items-center justify-between gap-3 rounded-pui-lg border border-pui-border bg-pui-surface px-4 py-2.5">
      <span className="text-xs text-pui-muted-foreground" aria-live="polite">
        {status}
      </span>
      <div className="flex items-center gap-2">
        <SplitButton options={PUBLISH} size="sm" selectBehavior="run" menuLabel="More publish options" onAction={(v) => setStatus(v === "draft" ? "Draft saved" : v === "schedule" ? "Scheduling…" : "Published")} />
      </div>
    </div>
  );
}

const EXPORT: SplitButtonOption[] = [
  { value: "csv", label: "Export CSV", description: "Opens in any spreadsheet." },
  { value: "xlsx", label: "Export Excel", description: "Keeps column formats." },
  { value: "json", label: "Export JSON", description: "For scripts and APIs." },
  { value: "pdf", label: "Export PDF", description: "Coming soon.", disabled: true },
];

function ExportDemo() {
  const [value, setValue] = useState("csv");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SplitButton options={EXPORT} value={value} onValueChange={setValue} variant="outline" tone="neutral" menuTitle="Format" />
      <span className="text-xs text-pui-muted-foreground">Controlled value: {value}</span>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SplitButton\n  options={[\n    { value: "merge", label: "Create a merge commit", description: "…" },\n    { value: "squash", label: "Squash and merge", description: "…" },\n  ]}\n  storageKey="merge-method" // remember the last pick\n  menuTitle="Merge method"${p.tone !== "primary" ? `\n  tone="${p.tone}"` : ""}${p.variant !== "solid" ? `\n  variant="${p.variant}"` : ""}${p.selectBehavior !== "switch" ? `\n  selectBehavior="${p.selectBehavior}"` : ""}\n  onAction={(method) => merge(method)}\n/>`,
  propsTable: propDocs<SplitButtonProps>()([
    { name: "options", type: "SplitButtonOption[]", description: "{ value, label, description?, icon?, disabled? }." },
    { name: "value", type: "string", description: "Controlled main action." },
    { name: "defaultValue", type: "string", description: "Uncontrolled start; default the first enabled option." },
    { name: "onValueChange", type: "(value) => void", description: "Called when a pick switches the main action." },
    { name: "onAction", type: "(value) => void", description: "Run the action." },
    { name: "selectBehavior", type: '"switch" | "run"', default: '"switch"', description: "Switch the main action, or run the picked option once." },
    { name: "storageKey", type: "string", description: "Remember the last pick in localStorage (read after mount)." },
    { name: "variant", type: '"solid" | "outline" | "soft" | "ghost"', default: '"solid"', description: "Button variant for both halves." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Button tone." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Button size." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables both halves." },
    { name: "loading", type: "boolean", default: "false", description: "Spinner on the main half; the menu is disabled." },
    { name: "menuLabel", type: "string", default: '"More options"', description: "Accessible name of the caret button." },
    { name: "menuTitle", type: "string", description: "Heading inside the menu." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Run the main action, or open the menu from the caret" },
    { keys: "↓ / ↑ on the caret", action: "Open the menu on the first or last option" },
    { keys: "↑ / ↓, Home / End, letters", action: "Move through options" },
    { keys: "Enter / Space, Escape", action: "Pick an option, or close and return to the caret" },
  ],
  a11y: [
    "Both halves sit in a role=group named after the current action.",
    "The caret has aria-haspopup=menu, aria-expanded and aria-controls.",
    "Options are menuitemradio with aria-checked on the current action; disabled options use aria-disabled.",
  ],
  reducedMotion: "The menu appears without the fade and slide, and the caret doesn't rotate.",
  examples: [
    { title: "Publish options", description: 'selectBehavior="run": the pick runs once and Publish now stays the main action.', Demo: PublishDemo },
    { title: "Controlled export", description: "Outline neutral, with a disabled option.", Demo: ExportDemo },
  ],
};

export default item;
