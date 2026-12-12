import { InlineConfirm, type InlineConfirmProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  prompt: string;
  timeout: number;
  tone: NonNullable<InlineConfirmProps["tone"]>;
  slow: boolean;
};
const defaults: DemoProps = { prompt: "Delete 3 files?", timeout: 5000, tone: "danger", slow: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "prompt", label: "Prompt", maxLength: 40 },
  { type: "number", prop: "timeout", label: "Auto-collapse (ms)", min: 0, max: 10000, step: 500 },
  { type: "select", prop: "tone", label: "Tone", options: ["danger", "warning", "primary", "neutral"] },
  { type: "boolean", prop: "slow", label: "Slow confirm" },
];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const FILES = ["Q3 report.pdf", "Board deck v7.key", "Notes 2026-11-02.md"];
function Preview({ props }: { props: DemoProps }) {
  const [files, setFiles] = useState(FILES);
  return (
    <div className="w-full max-w-md rounded-pui-xl border border-pui-border bg-pui-surface shadow-pui-sm">
      <div className="flex items-center justify-between gap-3 border-b border-pui-border px-4 py-3">
        <p className="m-0 text-sm font-medium text-pui-foreground">{files.length ? `${files.length} selected` : "Folder is empty"}</p>
        {files.length ? (
          <InlineConfirm prompt={props.prompt} timeout={props.timeout} tone={props.tone} pendingLabel="Deleting…" onConfirm={async () => {
            if (props.slow) await wait(900);
            setFiles([]);
          }}>
            Delete
          </InlineConfirm>
        ) : (
          <button type="button" onClick={() => setFiles(FILES)} className="rounded-pui-md border border-pui-border px-2.5 py-1 text-xs text-pui-foreground hover:bg-pui-muted">
            Reset demo
          </button>
        )}
      </div>
      <ul className="m-0 list-none p-2">
        {files.map((f) => (
          <li key={f} className="rounded-pui-md px-2 py-1.5 text-sm text-pui-foreground">
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <InlineConfirm>Delete</InlineConfirm>
    </div>
  );
}
/** In a table row: each row confirms on its own, no modal stack. */
function RowsDemo() {
  const [rows, setRows] = useState(["ana@acme.io", "devon@acme.io", "kai@acme.io"]);
  return (
    <ul className="m-0 flex w-full max-w-md list-none flex-col divide-y divide-pui-border rounded-pui-lg border border-pui-border p-0">
      {rows.map((r) => (
        <li key={r} className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-pui-foreground">
          {r}
          <InlineConfirm prompt="Remove access?" confirmLabel="Remove" onConfirm={() => setRows((x) => x.filter((y) => y !== r))}>
            Remove
          </InlineConfirm>
        </li>
      ))}
      {!rows.length ? <li className="px-3 py-2 text-sm text-pui-muted-foreground">No members left.</li> : null}
    </ul>
  );
}
/** Not only deletes: discard a draft with a warning tone and no auto-collapse. */
function DiscardDemo() {
  return (
    <InlineConfirm tone="warning" prompt="Discard 2 unsaved edits?" confirmLabel="Discard" timeout={0} onConfirm={() => wait(400)}>
      Discard draft
    </InlineConfirm>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<InlineConfirm\n  prompt="${props.prompt}"${props.timeout !== 5000 ? `\n  timeout={${props.timeout}}` : ""}${props.tone !== "danger" ? `\n  tone="${props.tone}"` : ""}\n  onConfirm={() => api.deleteFiles(selected)}\n>\n  Delete\n</InlineConfirm>`,
  propsTable: propDocs<InlineConfirmProps>()([
    { name: "children", type: "ReactNode", description: "Trigger label." },
    { name: "onConfirm", type: "() => void | Promise<void>", description: "Runs on confirm; pending while the promise runs." },
    { name: "onCancel", type: "() => void", description: "Cancel, Escape or timeout." },
    { name: "prompt", type: "ReactNode", default: '"Are you sure?"', description: "Question shown in place of the trigger." },
    { name: "confirmLabel", type: "ReactNode", default: "children", description: "Confirm button copy." },
    { name: "cancelLabel", type: "string", default: '"Cancel"', description: "Cancel button copy." },
    { name: "pendingLabel", type: "string", default: '"Working…"', description: "Shown while pending." },
    { name: "timeout", type: "number", default: "5000", description: "Auto-collapse in ms; 0 keeps it open." },
    { name: "tone", type: "Tone", default: '"danger"', description: "Trigger and confirm tone." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"sm"', description: "Button size." },
    { name: "icon", type: "ReactNode", description: "Icon before the trigger label." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the trigger." },
  ]),
  keyboard: [
    { keys: "Enter / Space", action: "Open the prompt, then activate Cancel or Confirm" },
    { keys: "Escape", action: "Back out and return focus to the trigger" },
  ],
  a11y: [
    "Opening moves focus to Cancel, so a double press of Enter never confirms by accident.",
    "The prompt is a group named by its question; backing out returns focus to the trigger.",
    "The countdown pauses while the pointer is over it; keep timeout={0} where people need more time.",
  ],
  reducedMotion: "The prompt swaps in without sliding or resizing, and the countdown bar stays static.",
  examples: [
    { title: "Row actions", description: "Each row confirms on its own.", Demo: RowsDemo },
    { title: "Discard a draft", description: "Warning tone, no auto-collapse.", Demo: DiscardDemo },
  ],
};
export default item;
