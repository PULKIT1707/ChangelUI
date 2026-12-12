import { Input, Switch, UnsavedChangesBar, type UnsavedChangesBarProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { shortcut: boolean; discard: boolean };
const defaults: DemoProps = { shortcut: true, discard: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "shortcut", label: "Cmd/Ctrl+S" },
  { type: "boolean", prop: "discard", label: "Discard button" },
];
const initial = { name: "Ada Lovelace", email: "ada@example.com", digest: true };
function SettingsDemo({ props }: { props: DemoProps }) {
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState({ ...initial, name: "Ada King" });
  const [nudge, setNudge] = useState(0);
  const changes = (Object.keys(form) as (keyof typeof form)[]).filter((k) => form[k] !== saved[k]).length;
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
        <h3 className="m-0 text-base font-semibold text-pui-surface-foreground">Profile</h3>
        <label className="flex flex-col gap-1.5 text-sm text-pui-surface-foreground">
          Name
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-pui-surface-foreground">
          Email
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm text-pui-surface-foreground">
          Weekly digest
          <Switch checked={form.digest} onCheckedChange={(digest) => setForm({ ...form, digest })} />
        </label>
        <button
          type="button"
          onClick={() => setNudge((n) => n + 1)}
          className="self-start cursor-pointer border-0 bg-transparent p-0 text-sm text-pui-primary underline underline-offset-4"
        >
          Go to Billing →
        </button>
      </div>
      <UnsavedChangesBar
        position="inline"
        changes={changes}
        attention={nudge}
        shortcut={props.shortcut}
        onSave={() => new Promise<void>((r) => setTimeout(() => (setSaved(form), r()), 700))}
        onDiscard={props.discard ? () => setForm(saved) : undefined}
      />
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return <SettingsDemo props={props} />;
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 items-center gap-1.5 rounded-pui-lg border border-pui-border bg-pui-surface px-2 py-1.5 text-[0.6rem] shadow-pui-md">
      <span className="size-1.5 rounded-pui-full bg-pui-warning" />
      <span className="flex-1 text-pui-surface-foreground">2 unsaved changes</span>
      <span className="rounded-pui-sm bg-pui-primary px-1.5 py-0.5 text-pui-primary-foreground">Save</span>
    </div>
  );
}
function CustomDemo() {
  return <UnsavedChangesBar position="inline" changes={1} message="Theme draft not published" labels={{ save: "Publish" }} onSave={() => undefined} shortcut={false} />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<UnsavedChangesBar\n  changes={dirtyCount}\n  attention={leaveAttempts}\n  onSave={save}${p.discard ? "\n  onDiscard={reset}" : ""}${p.shortcut ? "" : "\n  shortcut={false}"}\n/>`,
  propsTable: propDocs<UnsavedChangesBarProps>()([
    { name: "changes", type: "number", required: true, description: "Changed fields; the bar shows while above 0." },
    { name: "open", type: "boolean", description: "Force the bar open or closed." },
    { name: "onSave", type: "() => void | Promise<unknown>", description: "Shows Save; a promise keeps the Saving state until it settles." },
    { name: "onDiscard", type: "() => void", description: "Shows Discard." },
    { name: "attention", type: "number", description: "Bump to shake the bar and show the warning line (blocked navigation)." },
    { name: "position", type: '"fixed" | "inline"', default: '"fixed"', description: "Pin to the viewport bottom or stay in flow." },
    { name: "shortcut", type: "boolean", default: "true", description: "Cmd/Ctrl+S saves while open." },
    { name: "message", type: "ReactNode", description: "Replaces the change count." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override button and warning text." },
  ]),
  keyboard: [{ keys: "⌘S / Ctrl+S", action: "Save while the bar is open" }],
  a11y: [
    "The bar is a region named “Unsaved changes”; the count and the warning are in a polite live region.",
    "Save shows a busy state while saving, and Discard is disabled meanwhile so edits can't be lost mid-save.",
  ],
  reducedMotion: "The bar fades in place, and attention shows the warning border and text without shaking.",
  examples: [{ title: "Custom message", description: "A publish bar for a theme editor.", Demo: CustomDemo }],
};
export default item;
