import { BulkEditForm, type BulkEditFormProps, type BulkEditRow } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { noun: string; cancel: boolean };
const defaults: DemoProps = { noun: "tasks", cancel: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "noun", label: "Noun", maxLength: 20 },
  { type: "boolean", prop: "cancel", label: "Cancel button" },
];

const STATUS = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "In progress" },
  { value: "done", label: "Done" },
];
const PRIORITY = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];
const FIELDS: BulkEditFormProps["fields"] = [
  { id: "status", label: "Status", type: "select", options: STATUS },
  { id: "priority", label: "Priority", type: "select", options: PRIORITY },
  { id: "assignee", label: "Assignee", placeholder: "Name" },
  { id: "estimate", label: "Estimate", type: "number", placeholder: "Points" },
];
const TASKS: BulkEditRow[] = [
  { status: "todo", priority: "high", assignee: "Maya", estimate: 3 },
  { status: "doing", priority: "high", assignee: "Maya", estimate: 5 },
  { status: "todo", priority: "high", assignee: "Maya", estimate: 3 },
  { status: "done", priority: "high", assignee: "Maya", estimate: 2 },
  { status: "todo", priority: "high", assignee: "Maya", estimate: 3 },
];

function Preview({ props }: { props: DemoProps }) {
  const [rows, setRows] = useState(TASKS);
  const [note, setNote] = useState("");
  const [key, setKey] = useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <BulkEditForm
        key={key}
        rows={rows}
        fields={FIELDS}
        noun={props.noun || "items"}
        onCancel={props.cancel ? () => setKey((k) => k + 1) : undefined}
        onApply={(changes) => {
          setRows((rs) => rs.map((r) => ({ ...r, ...changes })));
          setNote(`Applied ${Object.keys(changes).join(", ")}`);
          setKey((k) => k + 1);
        }}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">{note || "Check a field to overwrite it on every selected row."}</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <BulkEditForm rows={TASKS.slice(0, 3)} fields={FIELDS.slice(0, 2)} onApply={() => {}} />
    </div>
  );
}

/** Contacts with many distinct values: the breakdown truncates after three. */
function ContactsDemo() {
  const rows: BulkEditRow[] = [
    { list: "Newsletter", region: "EU" },
    { list: "Customers", region: "US" },
    { list: "Leads", region: "APAC" },
    { list: "Partners", region: "EU" },
    { list: "Newsletter", region: "" },
  ];
  return (
    <div className="w-full max-w-lg">
      <BulkEditForm
        rows={rows}
        noun="contacts"
        fields={[
          { id: "list", label: "List" },
          { id: "region", label: "Region", type: "select", options: ["EU", "US", "APAC"].map((v) => ({ value: v, label: v })) },
        ]}
        onApply={() => {}}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<BulkEditForm\n  rows={selectedRows}\n  fields={[\n    { id: "status", label: "Status", type: "select", options },\n    { id: "assignee", label: "Assignee" },\n  ]}\n  noun="${props.noun || "items"}"\n  onApply={(changes, rows) => updateMany(rows, changes)}${props.cancel ? "\n  onCancel={close}" : ""}\n/>`,
  propsTable: propDocs<BulkEditFormProps>()([
    { name: "rows", type: "Record<string, unknown>[]", description: "The selected rows." },
    { name: "fields", type: "BulkEditField[]", description: "{ id, label, type?: text | number | select, options?, placeholder? }." },
    { name: "noun", type: "string", default: "\"items\"", description: "Plural noun used in the heading and summary." },
    { name: "onApply", type: "(changes, rows) => void", description: "Gets only the opted-in fields; empty values become null." },
    { name: "onCancel", type: "() => void", description: "Shows a Cancel button." },
  ]),
  keyboard: [
    { keys: "Space", action: "Opt a field in or out (focus moves to its input)" },
    { keys: "Enter", action: "Apply from any input" },
  ],
  a11y: [
    "Each “Change <field>” checkbox is described by the current value, e.g. “Mixed (3 values)”.",
    "The new-value inputs are labelled with how many rows they affect.",
    "The “n of m will change” summary is a status region.",
  ],
  reducedMotion: "Inputs fade in place instead of expanding.",
  examples: [{ title: "Many values", description: "The breakdown shows the top three and a count.", Demo: ContactsDemo }],
};

export default item;
