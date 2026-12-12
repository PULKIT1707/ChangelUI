import {
  ColumnManager,
  getVisibleColumns,
  normalizeColumnState,
  type ColumnDef,
  type ColumnManagerProps,
  type ColumnState,
} from "changelui";
import { useState, type CSSProperties, type ReactNode } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  inline: boolean;
  allowPinning: boolean;
  label: string;
};

const defaults: DemoProps = { inline: false, allowPinning: true, label: "Columns" };

const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "inline", label: "Inline panel" },
  { type: "boolean", prop: "allowPinning", label: "Pinning" },
  { type: "text", prop: "label", label: "Label", maxLength: 24 },
];

interface Customer {
  name: string;
  email: string;
  plan: "Starter" | "Growth" | "Scale";
  status: "Active" | "Trial" | "Past due";
  mrr: number;
  seats: number;
  country: string;
  signedUp: string;
  lastActive: string;
}

type Col = ColumnDef & { px: number; align?: "end"; cell: (c: Customer) => ReactNode };

const STATUS_DOT: Record<Customer["status"], string> = { Active: "bg-pui-success", Trial: "bg-pui-info", "Past due": "bg-pui-danger" };

const COLUMNS: Col[] = [
  { id: "name", label: "Customer", required: true, width: 1.6, px: 170, cell: (c) => <span className="font-medium text-pui-foreground">{c.name}</span> },
  { id: "email", label: "Billing email", width: 1.8, px: 200, cell: (c) => <span className="text-pui-muted-foreground">{c.email}</span> },
  { id: "plan", label: "Plan", px: 96, cell: (c) => c.plan },
  {
    id: "status",
    label: "Status",
    px: 110,
    cell: (c) => (
      <span className="inline-flex items-center gap-1.5">
        <span className={`size-1.5 rounded-full ${STATUS_DOT[c.status]}`} />
        {c.status}
      </span>
    ),
  },
  { id: "mrr", label: "MRR", px: 90, align: "end", cell: (c) => `$${c.mrr.toLocaleString("en-US")}` },
  { id: "seats", label: "Seats", width: 0.7, px: 72, align: "end", cell: (c) => c.seats },
  { id: "country", label: "Country", px: 110, cell: (c) => c.country },
  { id: "signedUp", label: "Signed up", px: 110, cell: (c) => c.signedUp },
  { id: "lastActive", label: "Last active", px: 110, cell: (c) => c.lastActive },
];

const ROWS: Customer[] = [
  { name: "Northwind Labs", email: "billing@northwind.dev", plan: "Scale", status: "Active", mrr: 4800, seats: 64, country: "Germany", signedUp: "Mar 2, 2024", lastActive: "2 min ago" },
  { name: "Juniper & Co", email: "accounts@juniper.co", plan: "Growth", status: "Active", mrr: 1290, seats: 18, country: "Canada", signedUp: "Jun 14, 2024", lastActive: "1 h ago" },
  { name: "Harbor Health", email: "finance@harbor.health", plan: "Scale", status: "Past due", mrr: 3650, seats: 41, country: "United States", signedUp: "Nov 8, 2023", lastActive: "Yesterday" },
  { name: "Kitekite Studio", email: "hello@kitekite.jp", plan: "Starter", status: "Trial", mrr: 0, seats: 3, country: "Japan", signedUp: "Oct 20, 2026", lastActive: "4 h ago" },
  { name: "Bramble Foods", email: "ap@bramblefoods.com", plan: "Growth", status: "Active", mrr: 980, seats: 12, country: "United Kingdom", signedUp: "Jan 30, 2025", lastActive: "3 days ago" },
];

const INITIAL: ColumnState = { order: COLUMNS.map((c) => c.id), hidden: ["country", "signedUp"], pinned: { left: ["name"], right: [] } };
const RESET: ColumnState = INITIAL;

/** The table the manager drives: hidden columns drop out, pinned ones stick to their edge. */
function CustomerTable({ state }: { state: ColumnState }) {
  const visible = getVisibleColumns(COLUMNS, state);
  const offsets = new Map<string, CSSProperties>();
  let left = 0;
  for (const v of visible.filter((v) => v.pinned === "left")) {
    offsets.set(v.column.id, { position: "sticky", left, zIndex: 1 });
    left += v.column.px;
  }
  let right = 0;
  for (const v of [...visible].reverse().filter((v) => v.pinned === "right")) {
    offsets.set(v.column.id, { position: "sticky", right, zIndex: 1 });
    right += v.column.px;
  }
  const edge = (i: number) => {
    const v = visible[i];
    const next = visible[i + 1];
    const prev = visible[i - 1];
    if (v?.pinned === "left" && next?.pinned !== "left") return "shadow-[inset_-1px_0_0_var(--pui-border),6px_0_8px_-6px_color-mix(in_oklab,var(--pui-foreground)_18%,transparent)]";
    if (v?.pinned === "right" && prev?.pinned !== "right") return "shadow-[inset_1px_0_0_var(--pui-border),-6px_0_8px_-6px_color-mix(in_oklab,var(--pui-foreground)_18%,transparent)]";
    return "";
  };
  const total = visible.reduce((s, v) => s + v.column.px, 0);
  return (
    <div className="overflow-x-auto rounded-pui-lg border border-pui-border bg-pui-surface text-pui-surface-foreground">
      <table className="border-separate border-spacing-0 text-left text-sm" style={{ width: Math.max(total, 0), minWidth: "100%", tableLayout: "fixed" }}>
        <colgroup>
          {visible.map((v) => (
            <col key={v.column.id} style={{ width: v.column.px }} />
          ))}
        </colgroup>
        <thead className="text-xs text-pui-muted-foreground">
          <tr>
            {visible.map((v, i) => (
              <th
                key={v.column.id}
                style={offsets.get(v.column.id)}
                className={`border-b border-pui-border bg-pui-muted px-3 py-2 font-medium whitespace-nowrap ${v.column.align === "end" ? "text-end" : ""} ${edge(i)}`}
              >
                {v.column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.name}>
              {visible.map((v, i) => (
                <td
                  key={v.column.id}
                  style={offsets.get(v.column.id)}
                  className={`truncate border-b border-pui-border bg-pui-surface px-3 py-2 whitespace-nowrap tabular-nums ${v.column.align === "end" ? "text-end" : ""} ${edge(i)}`}
                >
                  {v.column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [state, setState] = useState<ColumnState>(INITIAL);
  const manager = (
    <ColumnManager
      columns={COLUMNS}
      value={state}
      onValueChange={setState}
      resetValue={RESET}
      inline={props.inline}
      allowPinning={props.allowPinning}
      label={props.label || "Columns"}
    />
  );
  if (props.inline) {
    return (
      <div className="flex w-full max-w-5xl flex-col items-start gap-4 lg:flex-row">
        {manager}
        <div className="w-full min-w-0 flex-1">
          <CustomerTable state={state} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <div className="flex items-center gap-2">
        <div>
          <div className="text-sm font-semibold text-pui-foreground">Customers</div>
          <div className="text-xs text-pui-muted-foreground">{ROWS.length} accounts · MRR ${ROWS.reduce((s, r) => s + r.mrr, 0).toLocaleString("en-US")}</div>
        </div>
        <div className="ms-auto">{manager}</div>
      </div>
      <CustomerTable state={state} />
      <p className="text-xs text-pui-muted-foreground">Open Columns to hide, reorder or pin. The pinned Customer column stays put when the table scrolls sideways.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80 origin-top scale-[0.82]">
      <ColumnManager inline columns={COLUMNS.slice(0, 5)} defaultValue={{ order: [], hidden: ["plan"], pinned: { left: ["name"], right: [] } }} />
    </div>
  );
}

/** A saved state from an older release: one column is gone and two are new. */
const STALE: ColumnState = { order: ["mrr", "name", "fax", "status"], hidden: ["fax", "name"], pinned: { left: ["fax"], right: ["mrr"] } };

function PersistedDemo() {
  const columns = COLUMNS.slice(0, 6);
  const fixed = normalizeColumnState(columns, STALE);
  const [state, setState] = useState<ColumnState>(fixed);
  const line = (s: ColumnState) => `order: [${s.order.join(", ")}]\nhidden: [${s.hidden.join(", ")}]\npinned: { left: [${s.pinned.left.join(", ")}], right: [${s.pinned.right.join(", ")}] }`;
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="grid gap-2 font-mono text-[0.6875rem] leading-5 sm:grid-cols-2">
        <div className="rounded-pui-md border border-dashed border-pui-border bg-pui-muted/40 px-3 py-2">
          <div className="mb-1 font-sans text-xs font-semibold text-pui-foreground">localStorage (last release)</div>
          <pre className="m-0 whitespace-pre-wrap text-pui-muted-foreground">{line(STALE)}</pre>
        </div>
        <div className="rounded-pui-md border border-pui-success/35 bg-pui-success/6 px-3 py-2">
          <div className="mb-1 font-sans text-xs font-semibold text-pui-foreground">normalizeColumnState()</div>
          <pre className="m-0 whitespace-pre-wrap text-pui-muted-foreground">{line(fixed)}</pre>
        </div>
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground">“fax” was removed, “email”, “plan” and “seats” are new, and Customer is required, so it can't stay hidden.</p>
      <ColumnManager inline columns={columns} value={state} onValueChange={setState} label="Restored view" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const columns = [\n  { id: "name", label: "Customer", required: true },\n  { id: "email", label: "Billing email" },\n  { id: "mrr", label: "MRR" },\n];\nconst [view, setView] = useLocalStorage<ColumnState>("customers.columns");\n\n<ColumnManager\n  columns={columns}\n  value={view}                    // { order, hidden, pinned: { left, right } }\n  onValueChange={setView}${props.inline ? "\n  inline" : ""}${props.allowPinning ? "" : "\n  allowPinning={false}"}${props.label !== "Columns" ? `\n  label="${props.label}"` : ""}\n/>\n\n// Render the table from the same state:\ngetVisibleColumns(columns, view).map(({ column, pinned }) => …)`,
  propsTable: propDocs<ColumnManagerProps>()([
    { name: "columns", type: "ColumnDef[]", required: true, description: "{ id, label, required?, width? }. Required columns are locked on; width scales the preview." },
    { name: "value", type: "ColumnState", description: "{ order, hidden, pinned: { left, right } } (or defaultValue). Stale ids are dropped and new columns appended." },
    { name: "onValueChange", type: "(state) => void", description: "Every change; persist it to keep the view." },
    { name: "resetValue", type: "ColumnState", default: "column order", description: "What Reset goes back to; Reset is disabled while the state matches." },
    { name: "inline", type: "boolean", default: "false", description: "Render the panel in place instead of a trigger and popover." },
    { name: "allowPinning", type: "boolean", default: "true", description: "Pin left / right buttons per row." },
    { name: "label", type: "string", default: '"Columns"', description: "Heading and trigger text." },
    { name: "searchPlaceholder", type: "string", default: '"Search columns"', description: "Search field placeholder and label." },
    { name: "align", type: '"start" | "center" | "end"', default: '"end"', description: "Popover alignment against the trigger." },
    { name: "open", type: "boolean", description: "Popover open state (or defaultOpen), with onOpenChange." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Search, then each row's reorder handle, pin buttons and switch" },
    { keys: "Space (handle)", action: "Pick up the column; ↑ / ↓ move it, Space drops, Escape cancels" },
    { keys: "Space (switch)", action: "Show or hide the column" },
    { keys: "Escape (search)", action: "Clear the search; again to close the popover" },
  ],
  a11y: [
    "Pinned left, Scrolling and Pinned right are labelled groups; pin buttons are toggle buttons with aria-pressed.",
    "Reorder steps and show / hide / pin changes are announced with the column name and the new count.",
    "Required columns say “always shown” and their switch is disabled.",
  ],
  reducedMotion: "The preview columns and rows fade instead of springing into place.",
  examples: [{ title: "Restoring a saved view", description: "normalizeColumnState repairs a persisted view after the schema changed.", Demo: PersistedDemo, wide: true }],
};

export default item;
