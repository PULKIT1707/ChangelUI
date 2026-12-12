import { VersionHistory, type DocVersion, type VersionHistoryProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { foldBursts: boolean; onlyNamed: boolean };
const defaults: DemoProps = { foldBursts: true, onlyNamed: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "foldBursts", label: "Fold autosave bursts" },
  { type: "boolean", prop: "onlyNamed", label: "Start with only named" },
];

const now = new Date(2026, 10, 11, 17, 30);
const at = (daysAgo: number, h: number, m: number) => new Date(2026, 10, 11 - daysAgo, h, m);
const seed: DocVersion[] = [
  { id: "v9", date: at(0, 17, 12), author: { name: "Maya Chen" }, summary: "Tightened the pricing section" },
  { id: "v8", date: at(0, 15, 48), author: { name: "Jonas Weber" }, summary: "Added Q4 timeline" },
  { id: "v7", date: at(0, 15, 31), author: { name: "Jonas Weber" } },
  { id: "v6", date: at(0, 15, 20), author: { name: "Jonas Weber" } },
  { id: "v5", date: at(0, 10, 2), author: { name: "Maya Chen" }, name: "Sent for legal review" },
  { id: "v4", date: at(1, 16, 40), author: { name: "Priya Nair" }, summary: "Rewrote the goals" },
  { id: "v3", date: at(1, 9, 15), author: { name: "Maya Chen" }, name: "First full draft" },
  { id: "v2", date: at(3, 14, 0), author: { name: "Maya Chen" } },
  { id: "v1", date: at(3, 13, 45), author: { name: "Maya Chen" }, name: "Outline" },
];

function DocDemo({ props }: { props: DemoProps }) {
  const [versions, setVersions] = useState(seed);
  const [selected, setSelected] = useState("v9");
  const [note, setNote] = useState("");
  const picked = versions.find((v) => v.id === selected);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 md:flex-row md:items-start">
      <div className="min-h-40 flex-1 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
        <p className="text-xs font-medium text-pui-muted-foreground">Previewing</p>
        <p className="mt-1 text-lg font-semibold text-pui-surface-foreground">{picked?.name ?? "Untitled version"}</p>
        <p className="text-sm text-pui-muted-foreground">{picked?.summary ?? `Edits by ${picked?.author.name ?? ""}`}</p>
        <p className="mt-4 text-xs text-pui-muted-foreground" aria-live="polite">
          {note}
        </p>
      </div>
      <VersionHistory
        key={String(props.onlyNamed)}
        versions={versions}
        now={now}
        value={selected}
        onValueChange={setSelected}
        foldBursts={props.foldBursts}
        defaultOnlyNamed={props.onlyNamed}
        onRestore={(id) =>
          new Promise<void>((resolve) =>
            setTimeout(() => {
              setNote(`Restored ${versions.find((v) => v.id === id)?.name ?? "version"}`);
              resolve();
            }, 400),
          )
        }
        onRename={(id, name) => setVersions((list) => list.map((v) => (v.id === id ? { ...v, name } : v)))}
      />
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <DocDemo props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-40 flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-2 text-[0.6rem] text-pui-surface-foreground">
      <span className="font-semibold uppercase text-pui-muted-foreground">Today</span>
      <span className="rounded-pui-sm bg-pui-primary/10 px-1.5 py-1 font-semibold">5:12 PM</span>
      <span className="px-1.5 font-semibold">Sent for legal review</span>
      <span className="px-1.5 text-pui-primary-text">2 more edits</span>
    </div>
  );
}

function ReadOnlyDemo() {
  return (
    <div className="mx-auto w-full max-w-sm">
      <VersionHistory title="Contract history" versions={seed.slice(3)} now={now} defaultOnlyNamed />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: () =>
    `<VersionHistory\n  versions={versions} // { id, date, author: { name }, name?, summary? }[]\n  value={previewId}\n  onValueChange={setPreviewId}\n  onRestore={restoreVersion}\n  onRename={nameVersion}\n/>`,
  propsTable: propDocs<VersionHistoryProps>()([
    { name: "versions", type: "DocVersion[]", required: true, description: "Any order; shown newest first." },
    { name: "currentId", type: "string", default: "newest", description: "The live version: badged, never restorable." },
    { name: "value", type: "string", description: "Selected (previewed) version (with onValueChange)." },
    { name: "defaultValue", type: "string", default: "currentId", description: "Initial selection." },
    { name: "onValueChange", type: "(id: string) => void", description: "Called when a version is selected." },
    { name: "onRestore", type: "(id: string) => void | Promise<unknown>", description: "Shows Restore behind a confirm step." },
    { name: "onRename", type: "(id: string, name: string) => void", description: "Shows Name version / Rename." },
    { name: "foldBursts", type: "boolean", default: "true", description: "Fold unnamed back-to-back versions by one author within 30 minutes." },
    { name: "defaultOnlyNamed", type: "boolean", default: "false", description: "Start with the Only named filter on." },
    { name: "now", type: "Date", description: "Freeze Today/Yesterday. Default: the client clock (dates show until mount)." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  a11y: [
    "The panel is a region named by its heading; each day is a labelled section with an ordered list.",
    'Versions are buttons; the selected one has aria-current="true". Folded edits use a disclosure button with aria-expanded.',
    "The Only named filter is a labelled switch; Escape cancels naming.",
  ],
  reducedMotion: "The selection highlight jumps instead of sliding and the action row fades instead of growing.",
  examples: [{ title: "Read-only, named only", description: "Without onRestore and onRename it is a plain history list.", Demo: ReadOnlyDemo }],
};
export default item;
