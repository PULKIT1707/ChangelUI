import { SortBuilder, type SortBuilderColumn, type SortBuilderProps, type SortRule } from "changelui";
import { useMemo, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { maxRules: number };
const defaults: DemoProps = { maxRules: 4 };
const controls: ControlSpec<DemoProps>[] = [{ type: "number", prop: "maxRules", label: "Max rules", min: 1, max: 5, step: 1 }];

const columns: SortBuilderColumn[] = [
  { id: "status", label: "Status" },
  { id: "due", label: "Due date", kind: "date" },
  { id: "priority", label: "Priority", kind: "number" },
  { id: "owner", label: "Owner" },
  { id: "title", label: "Title" },
];

type Row = { title: string; status: string; due: string; priority: number; owner: string };
const rows: Row[] = [
  { title: "Fix invoice rounding", status: "In progress", due: "2026-11-18", priority: 1, owner: "Priya" },
  { title: "Migrate billing webhooks", status: "Todo", due: "2026-11-21", priority: 2, owner: "Marco" },
  { title: "Dark mode for receipts", status: "Todo", due: "2026-11-18", priority: 3, owner: "Priya" },
  { title: "Retry failed payouts", status: "In progress", due: "2026-11-20", priority: 1, owner: "Lena" },
  { title: "Tax ID validation", status: "Done", due: "2026-11-12", priority: 2, owner: "Marco" },
];

function sortRows(list: Row[], rules: readonly SortRule[]): Row[] {
  return [...list].sort((a, b) => {
    for (const r of rules) {
      const k = r.id as keyof Row;
      const c = a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0;
      if (c) return r.desc ? -c : c;
    }
    return 0;
  });
}

function Preview({ props }: { props: DemoProps }) {
  const [rules, setRules] = useState<SortRule[]>([
    { id: "status", desc: false },
    { id: "due", desc: false },
  ]);
  const sorted = useMemo(() => sortRows(rows, rules), [rules]);
  return (
    <div className="grid w-full max-w-3xl items-start gap-4 md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <SortBuilder columns={columns} value={rules} onValueChange={setRules} maxRules={props.maxRules} />
      <table className="w-full border-collapse text-left text-xs text-pui-foreground">
        <thead>
          <tr className="border-b border-pui-border text-pui-muted-foreground">
            <th className="py-1.5 pr-2 font-medium">Title</th>
            <th className="py-1.5 pr-2 font-medium">Status</th>
            <th className="py-1.5 pr-2 font-medium">Due</th>
            <th className="py-1.5 font-medium">P</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.title} className="border-b border-pui-border/60">
              <td className="py-1.5 pr-2">{r.title}</td>
              <td className="py-1.5 pr-2 text-pui-muted-foreground">{r.status}</td>
              <td className="py-1.5 pr-2 tabular-nums text-pui-muted-foreground">{r.due.slice(5)}</td>
              <td className="py-1.5 tabular-nums">{r.priority}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80">
      <SortBuilder columns={columns} defaultValue={[{ id: "priority", desc: true }, { id: "due", desc: false }]} />
    </div>
  );
}

/** Starts empty: the list explains the current order and offers Add sort. */
function EmptyDemo() {
  return <SortBuilder columns={columns.slice(0, 3)} />;
}

/** A single-rule sort for simple lists. */
function SingleDemo() {
  return <SortBuilder columns={columns} maxRules={1} defaultValue={[{ id: "due", desc: true }]} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [sort, setSort] = useState<SortRule[]>([{ id: "status", desc: false }]);\n\n<SortBuilder\n  columns={[\n    { id: "status", label: "Status" },\n    { id: "due", label: "Due date", kind: "date" },\n    { id: "priority", label: "Priority", kind: "number" },\n  ]}\n  value={sort}\n  onValueChange={setSort}${props.maxRules !== 4 ? `\n  maxRules={${props.maxRules}}` : ""}\n/>`,
  propsTable: propDocs<SortBuilderProps>()([
    { name: "columns", type: "{ id, label, kind? }[]", description: 'Sortable columns; kind "number" or "date" changes the direction labels.' },
    { name: "value", type: "{ id: string; desc: boolean }[]", description: "Controlled rules, highest priority first." },
    { name: "defaultValue", type: "SortRule[]", default: "[]", description: "Uncontrolled start." },
    { name: "onValueChange", type: "(rules) => void", description: "Fires on add, remove, reorder, column or direction change." },
    { name: "maxRules", type: "number", default: "columns.length", description: "Most rules allowed." },
    { name: "label", type: "string", default: '"Sort rules"', description: "Accessible name of the rule list." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Move through each rule's column, direction, move and remove buttons" },
    { keys: "Alt + ↑ / ↓", action: "Move the focused rule up or down in priority; focus stays on the same control" },
    { keys: "Enter / Space", action: "Flip direction, move, remove or add" },
  ],
  a11y: [
    "An ordered list, so priority is announced as position.",
    'Each button names its rule ("Move Due date up", "Remove sort by Owner").',
    "Removing a rule moves focus to the next rule, or to Add sort when none are left.",
  ],
  reducedMotion: "Rules appear, reorder and leave without layout animation; the direction arrow flips instantly.",
  examples: [
    { title: "Empty", description: "No sort yet.", Demo: EmptyDemo },
    { title: "Single rule", description: "maxRules={1}.", Demo: SingleDemo },
  ],
};

export default item;
