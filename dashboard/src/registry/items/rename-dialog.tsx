import { Button, RenameDialog, type RenameDialogProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { fileName: boolean; failSave: boolean; maxLength: number };
const defaults: DemoProps = { fileName: true, failSave: false, maxLength: 60 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "fileName", label: "File name mode" },
  { type: "boolean", prop: "failSave", label: "Simulate save error" },
  { type: "number", prop: "maxLength", label: "Max length", min: 10, max: 255, step: 5 },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Preview({ props }: { props: DemoProps }) {
  const [files, setFiles] = useState(["Q3 report.pdf", "Budget 2027.xlsx", "Team photo.jpg"]);
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="w-full max-w-sm">
      <ul className="m-0 list-none overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-0">
        {files.map((f, i) => (
          <li key={f} className={"flex items-center justify-between gap-3 px-4 py-2.5" + (i ? " border-t border-pui-border" : "")}>
            <span className="truncate text-sm text-pui-foreground">{f}</span>
            <Button size="sm" variant="ghost" tone="neutral" onClick={() => setEditing(f)}>
              Rename
            </Button>
          </li>
        ))}
      </ul>
      <RenameDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        value={editing ?? ""}
        existingNames={files}
        fileName={props.fileName}
        maxLength={props.maxLength}
        description="Names must be unique in this folder."
        onSubmit={async (name) => {
          await wait(700);
          if (props.failSave) throw new Error("You're offline. Your change wasn't saved.");
          setFiles((list) => list.map((f) => (f === editing ? name : f)));
        }}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-56 flex-col gap-2 rounded-pui-lg border border-pui-border bg-pui-surface p-3">
      <span className="text-xs font-semibold text-pui-foreground">Rename</span>
      <span className="rounded-pui-md border border-pui-ring px-2 py-1.5 text-xs text-pui-foreground">
        <span className="bg-pui-primary/25">Q3 report</span>.pdf
      </span>
    </div>
  );
}

function Project() {
  const [name, setName] = useState("Checkout redesign");
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="m-0 text-sm text-pui-foreground">
        Project: <span className="font-semibold">{name}</span>
      </p>
      <RenameDialog
        trigger={
          <Button size="sm" variant="outline" tone="neutral">
            Rename project
          </Button>
        }
        title="Rename project"
        label="Project name"
        fileName={false}
        value={name}
        existingNames={["Onboarding", "Mobile app"]}
        validate={(n) => (n.length < 3 ? "Use at least 3 characters." : null)}
        onSubmit={setName}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<RenameDialog\n  open={open}\n  onOpenChange={setOpen}\n  value={file.name}\n  existingNames={folder.names}${p.fileName ? "" : "\n  fileName={false}"}${p.maxLength !== 255 ? `\n  maxLength={${p.maxLength}}` : ""}\n  onSubmit={(name) => api.rename(file.id, name)}\n/>`,
  propsTable: propDocs<RenameDialogProps>()([
    { name: "value", type: "string", required: true, description: "Current name." },
    { name: "onSubmit", type: "(name: string) => void | Promise<unknown>", required: true, description: "Save; a rejection keeps the dialog open with its message." },
    { name: "existingNames", type: "string[]", description: "Taken names, compared case-insensitively." },
    { name: "validate", type: "(name: string) => string | null", description: "Extra rule returning an error message." },
    { name: "fileName", type: "boolean", default: "true", description: "Selects only the base name and warns on extension changes." },
    { name: "maxLength", type: "number", default: "255", description: "Longest allowed name." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on open and close." },
    { name: "trigger", type: "ReactElement", description: "Element that opens the dialog." },
    { name: "title", type: "ReactNode", default: '"Rename"', description: "Dialog title." },
    { name: "label", type: "string", default: '"Name"', description: "Field label." },
    { name: "submitLabel", type: "ReactNode", default: '"Rename"', description: "Submit button text." },
  ]),
  keyboard: [
    { keys: "Enter", action: "Save" },
    { keys: "Esc", action: "Cancel (not while saving)" },
  ],
  a11y: [
    "The field is labelled and linked to its error or hint with aria-describedby; errors set aria-invalid.",
    "Messages update in a polite live region as you type.",
    "Focus lands in the field with the base name selected.",
  ],
  reducedMotion: "Messages swap without the small slide.",
  examples: [{ title: "Project name", description: "Not a file: whole name selected, custom rule and duplicate check.", Demo: Project }],
};
export default item;
