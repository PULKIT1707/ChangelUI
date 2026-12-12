import { formatQuery, QueryBuilder, type QueryBuilderProps, type QueryField, type QueryGroup } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { maxDepth: number; showSummary: boolean; disabled: boolean };
const defaults: DemoProps = { maxDepth: 2, showSummary: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "maxDepth", label: "Max group depth", min: 0, max: 3, step: 1 },
  { type: "boolean", prop: "showSummary", label: "Plain-English summary" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const fields: QueryField[] = [
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "active", label: "Active" },
      { value: "trial", label: "Trialing" },
      { value: "past_due", label: "Past due" },
      { value: "canceled", label: "Canceled" },
    ],
  },
  {
    name: "plan",
    label: "Plan",
    type: "select",
    options: [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
      { value: "team", label: "Team" },
    ],
  },
  { name: "seats", label: "Seats", type: "number" },
  { name: "email", label: "Email", type: "text" },
  { name: "signup", label: "Signed up", type: "date" },
];

const initial: QueryGroup = {
  id: "root",
  combinator: "and",
  rules: [
    { id: "r1", field: "status", operator: "eq", value: "active" },
    {
      id: "g1",
      combinator: "or",
      rules: [
        { id: "r2", field: "plan", operator: "eq", value: "team" },
        { id: "r3", field: "seats", operator: "gt", value: "10" },
      ],
    },
  ],
};

function Preview({ props }: { props: DemoProps }) {
  const [query, setQuery] = useState<QueryGroup>(initial);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <QueryBuilder fields={fields} value={query} onValueChange={setQuery} maxDepth={props.maxDepth} showSummary={props.showSummary} disabled={props.disabled} />
      <details className="text-xs text-pui-muted-foreground">
        <summary className="cursor-pointer">Query JSON</summary>
        <pre className="m-0 mt-2 max-h-48 overflow-auto rounded-pui-md bg-pui-muted/60 p-2 font-mono text-[0.7rem]">{JSON.stringify(query, null, 2)}</pre>
      </details>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex w-44 flex-col gap-1 rounded-pui-md border border-pui-border bg-pui-surface p-1.5 text-[0.6rem]">
      <span className="rounded-pui-sm bg-pui-muted px-1.5 py-0.5 text-pui-foreground">Status is Active</span>
      <span className="font-semibold uppercase text-pui-primary">and</span>
      <span className="rounded-pui-sm border border-pui-primary/30 bg-pui-primary/5 px-1.5 py-0.5 text-pui-foreground">Plan is Team or Seats &gt; 10</span>
    </div>
  );
}

const logFields: QueryField[] = [
  {
    name: "level",
    label: "Level",
    type: "select",
    options: ["debug", "info", "warn", "error"].map((v) => ({ value: v, label: v })),
  },
  { name: "service", label: "Service", type: "text" },
  { name: "latency", label: "Latency (ms)", type: "number" },
];

function LogsDemo() {
  const [query, setQuery] = useState<QueryGroup>({
    id: "logs",
    combinator: "or",
    rules: [
      { id: "l1", field: "level", operator: "eq", value: "error" },
      { id: "l2", field: "latency", operator: "gte", value: "800" },
    ],
  });
  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <QueryBuilder fields={logFields} value={query} onValueChange={setQuery} maxDepth={1} summaryPrefix="Alert when" />
      <code className="text-xs text-pui-muted-foreground">formatQuery(): {formatQuery(query, logFields)}</code>
    </div>
  );
}

function EmptyDemo() {
  return <QueryBuilder fields={fields} maxDepth={1} />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `const fields = [\n  { name: "status", label: "Status", type: "select", options: statuses },\n  { name: "seats", label: "Seats", type: "number" },\n];\n\n<QueryBuilder\n  fields={fields}\n  value={query}\n  onValueChange={setQuery}${p.maxDepth !== 2 ? `\n  maxDepth={${p.maxDepth}}` : ""}${p.showSummary ? "" : "\n  showSummary={false}"}\n/>\n\nformatQuery(query, fields); // "Status is Active and (Plan is Team or Seats is greater than 10)"`,
  propsTable: propDocs<QueryBuilderProps>()([
    { name: "fields", type: "QueryField[]", required: true, description: '{ name, label, type?: "text" | "number" | "select" | "date", options? }.' },
    { name: "value", type: "QueryGroup", description: "{ id, combinator: \"and\" | \"or\", rules: (QueryRule | QueryGroup)[] }." },
    { name: "defaultValue", type: "QueryGroup", default: "empty AND group", description: "Initial query when uncontrolled." },
    { name: "onValueChange", type: "(value: QueryGroup) => void", description: "Called after every edit." },
    { name: "maxDepth", type: "number", default: "2", description: "Deepest group nesting; 0 allows rules only." },
    { name: "showSummary", type: "boolean", default: "true", description: "Live plain-English read-back under the builder." },
    { name: "summaryPrefix", type: "string", default: '"Showing rows where"', description: "Words before the read-back." },
    { name: "disabled", type: "boolean", default: "false", description: "Read-only." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Field, operator, value, then move up / down and remove" },
    { keys: "← →", action: "Native select and input editing" },
  ],
  a11y: [
    "Every rule and group is a named group (“Rule 2.1”), and each control is labelled with its rule number.",
    "AND / OR is a radiogroup; reordering uses Move up / Move down buttons, so no drag is needed.",
    "The read-back sentence is a polite live region, so screen readers hear the query change.",
  ],
  reducedMotion: "Rows and groups appear and leave without sliding; the AND/OR pill jumps.",
  examples: [
    { title: "Alert rule", description: "One level deep, a custom prefix, and the exported formatQuery() helper.", Demo: LogsDemo },
    { title: "Empty", description: "Uncontrolled, starting with no conditions.", Demo: EmptyDemo },
  ],
};
export default item;
