import { Button, PathInput, type PathFolder, type PathInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  allowCreate: boolean;
  disabled: boolean;
  rootLabel: string;
};
const defaults: DemoProps = { allowCreate: true, disabled: false, rootLabel: "My Drive" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "allowCreate", label: "Allow new folders" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
  { type: "text", prop: "rootLabel", label: "Root label" },
];

const tree: PathFolder[] = [
  {
    name: "Clients",
    children: [
      { name: "Acme", children: [{ name: "Contracts" }, { name: "Invoices" }, { name: "Brand assets" }] },
      { name: "Northwind", children: [{ name: "Contracts" }, { name: "Reports" }] },
      { name: "Globex" },
    ],
  },
  { name: "Design", children: [{ name: "Exports" }, { name: "Icons" }, { name: "Mockups" }] },
  { name: "Finance", children: [{ name: "2025" }, { name: "2026", children: [{ name: "Q3" }, { name: "Q4" }] }] },
  { name: "Personal" },
];

function MoveCard({ props }: { props: DemoProps }) {
  const [path, setPath] = useState<string[]>(["Clients", "Acme"]);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <div>
        <p className="text-sm font-semibold text-pui-surface-foreground">Move “Q3 invoice.pdf”</p>
        <p className="text-xs text-pui-muted-foreground">Type to search inside a folder, “/” to go deeper, Backspace to go up.</p>
      </div>
      <PathInput
        folders={tree}
        value={path}
        onValueChange={setPath}
        allowCreate={props.allowCreate}
        disabled={props.disabled}
        rootLabel={props.rootLabel}
        label="Destination folder"
      />
      <div className="flex items-center justify-between gap-3">
        <code className="truncate text-xs text-pui-muted-foreground">/{path.join("/")}</code>
        <Button size="sm" disabled={props.disabled}>
          Move here
        </Button>
      </div>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return <MoveCard props={props} />;
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-1 rounded-pui-lg border border-pui-input bg-pui-background px-2 py-1.5 text-[0.65rem] text-pui-foreground">
      <span className="text-pui-muted-foreground">Home</span>
      <span className="text-pui-muted-foreground">›</span>
      <span className="font-medium">Clients</span>
      <span className="text-pui-muted-foreground">›</span>
      <span className="font-medium">Acme</span>
      <span className="ms-1 h-3 w-px bg-pui-foreground" />
    </div>
  );
}

function SaveAsDemo() {
  return (
    <form className="mx-auto flex w-full max-w-md flex-col gap-2" onSubmit={(e) => e.preventDefault()}>
      <span className="text-sm font-medium text-pui-foreground">Save export to</span>
      <PathInput folders={tree} defaultValue={["Finance", "2026"]} name="folder" label="Save location" rootLabel="Shared" />
      <p className="text-xs text-pui-muted-foreground">Try pasting “Design/Exports/November” to fill three levels at once.</p>
    </form>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<PathInput\n  folders={tree} // { name, children? }[]\n  value={path}\n  onValueChange={setPath}${p.allowCreate ? "" : "\n  allowCreate={false}"}${p.rootLabel !== "Home" ? `\n  rootLabel="${p.rootLabel}"` : ""}\n  label="Destination folder"\n/>`,
  propsTable: propDocs<PathInputProps>()([
    { name: "folders", type: "PathFolder[]", required: true, description: "Folder tree used for suggestions." },
    { name: "value", type: "string[]", description: "Controlled segments, root first (with onValueChange)." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Initial segments." },
    { name: "onValueChange", type: "(segments: string[]) => void", description: "Called whenever a segment is added, edited or removed." },
    { name: "allowCreate", type: "boolean", default: "true", description: "Allow folders that don't exist yet; they're marked new." },
    { name: "rootLabel", type: "string", default: '"Home"', description: "Root crumb; clicking it clears the path." },
    { name: "label", type: "string", default: '"Folder path"', description: "Accessible name of the field." },
    { name: "placeholder", type: "string", default: '"Type a folder…"', description: "Shown while the path is empty." },
    { name: "name", type: "string", description: "Submits the joined path with forms." },
    { name: "separator", type: "string", default: '"/"', description: "Accept key, join character and paste splitter." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables every part." },
    { name: "labels", type: "Partial<Record<…, string>>", description: "Override any label (translations)." },
  ]),
  a11y: [
    'The field is a named group; crumbs are an ordered list of buttons labelled "Edit <folder>", the last one aria-current="location".',
    "The input is a combobox with aria-activedescendant into a listbox of folders; Arrow keys move, Enter or / accepts, Escape closes.",
    "Backspace on an empty input moves the last folder back into the input, so the path is fully editable from the keyboard.",
  ],
  reducedMotion: "Crumbs fade in and out without the scale and layout spring, and the suggestion list fades without sliding.",
  examples: [{ title: "Save as, with a form field", description: "Submits the joined path; paste a/b/c to fill several levels.", Demo: SaveAsDemo }],
};
export default item;
