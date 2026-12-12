import { TransferList, type TransferListItem, type TransferListProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { searchable: boolean; height: number; disabled: boolean };
const defaults: DemoProps = { searchable: true, height: 240, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "searchable", label: "Filter boxes" },
  { type: "number", prop: "height", label: "List height", min: 160, max: 360, step: 40 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const columns: TransferListItem[] = [
  { value: "id", label: "Order ID", description: "Always included", disabled: true },
  { value: "date", label: "Order date" },
  { value: "customer", label: "Customer name" },
  { value: "email", label: "Customer email" },
  { value: "country", label: "Shipping country" },
  { value: "items", label: "Line items" },
  { value: "subtotal", label: "Subtotal" },
  { value: "tax", label: "Tax" },
  { value: "discount", label: "Discount code" },
  { value: "total", label: "Total" },
  { value: "status", label: "Fulfillment status" },
  { value: "carrier", label: "Carrier" },
];
function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState(["id", "date", "customer", "total"]);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <TransferList
        items={columns}
        value={value}
        onValueChange={setValue}
        titles={["Available columns", "Export columns"]}
        searchable={props.searchable}
        height={props.height}
        disabled={props.disabled}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">CSV header: {value.join(", ")}</p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-1.5 text-[0.6rem]">
      {[["Date", "Email", "Tax"], ["ID", "Total"]].map((col, i) => (
        <div key={i} className="flex w-16 flex-col gap-0.5 rounded-pui-md border border-pui-border bg-pui-surface p-1">
          {col.map((c, j) => (
            <span key={c} className={j === 0 && i === 0 ? "rounded-pui-sm bg-pui-primary/12 px-1 text-pui-foreground" : "px-1 text-pui-muted-foreground"}>
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
const people: TransferListItem[] = [
  "Ada Lovelace|Engineering",
  "Grace Hopper|Engineering",
  "Katherine Johnson|Research",
  "Alan Turing|Research",
  "Hedy Lamarr|Design",
  "Margaret Hamilton|Engineering",
].map((s) => {
  const [label = "", description] = s.split("|");
  return { value: label.toLowerCase().replace(/\s+/g, "-"), label, description };
});
function MembersDemo() {
  return <TransferList items={people} defaultValue={["grace-hopper"]} titles={["People", "Project members"]} height={200} />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<TransferList\n  items={columns}\n  value={picked}\n  onValueChange={setPicked}\n  titles={["Available columns", "Export columns"]}${p.searchable ? "" : "\n  searchable={false}"}${p.height !== 240 ? `\n  height={${p.height}}` : ""}\n/>`,
  propsTable: propDocs<TransferListProps>()([
    { name: "items", type: "TransferListItem[]", required: true, description: "{ value, label, description?, disabled? }. Disabled items can't move." },
    { name: "value", type: "string[]", description: "Values on the right side; kept in items order." },
    { name: "defaultValue", type: "string[]", default: "[]", description: "Initial right-side values." },
    { name: "onValueChange", type: "(value: string[]) => void", description: "Called after every move." },
    { name: "titles", type: "[string, string]", default: '["Available", "Selected"]', description: "Column titles, also the listbox names." },
    { name: "searchable", type: "boolean", default: "true", description: "Filter box above each list." },
    { name: "height", type: "number", default: "240", description: "List height in px." },
    { name: "disabled", type: "boolean", default: "false", description: "Read-only." },
  ]),
  keyboard: [
    { keys: "↑ ↓ Home End", action: "Move the active row" },
    { keys: "Space", action: "Mark or unmark the active row" },
    { keys: "Enter", action: "Move marked rows (or the active row) across" },
    { keys: "⌘A / Ctrl+A", action: "Mark every visible row" },
  ],
  a11y: [
    "Each side is a multi-select listbox named by its title, using aria-activedescendant; marked rows are aria-selected.",
    "Move buttons have explicit names such as “Move marked to export columns”, and the chosen count is announced.",
  ],
  reducedMotion: "Rows switch sides at once instead of gliding across.",
  examples: [{ title: "Project members", description: "Descriptions under each name.", Demo: MembersDemo }],
};
export default item;
