import { Badge, DescriptionList, type DescriptionItem, type DescriptionListProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { layout: NonNullable<DescriptionListProps["layout"]>; columns: number; dividers: boolean; animate: boolean };
const defaults: DemoProps = { layout: "rows", columns: 2, dividers: true, animate: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "layout", label: "Layout", options: ["rows", "stacked", "grid"] },
  { type: "number", prop: "columns", label: "Grid columns", min: 1, max: 3, step: 1 },
  { type: "boolean", prop: "dividers", label: "Dividers" },
  { type: "boolean", prop: "animate", label: "Stagger in" },
];
const ORDER: DescriptionItem[] = [
  { term: "Order", value: "#1042", copyValue: "1042", mono: true },
  { term: "Status", value: <Badge tone="success" variant="soft">Paid</Badge> },
  { term: "Customer", value: "Maya Okafor", hint: "Returning, 6 orders" },
  { term: "Email", value: "maya@example.com", copyValue: "maya@example.com" },
  { term: "Total", value: "$248.60", mono: true },
  { term: "Gift message", value: null },
  { term: "Shipping address", value: "18 Rue des Lilas, 75019 Paris, France", copyValue: "18 Rue des Lilas, 75019 Paris, France", full: true },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="w-full max-w-2xl rounded-pui-xl border border-pui-border bg-pui-surface px-5 py-2">
      <DescriptionList
        key={props.animate ? "a" : "s"}
        items={ORDER}
        layout={props.layout}
        columns={Math.min(3, Math.max(1, props.columns)) as 1 | 2 | 3}
        dividers={props.dividers}
        animate={props.animate}
      />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <DescriptionList items={ORDER.slice(0, 3)} />
    </div>
  );
}
function ResourceDemo() {
  return (
    <DescriptionList
      layout="grid"
      columns={3}
      items={[
        { term: "Region", value: "eu-west" },
        { term: "Runtime", value: "Node 24" },
        { term: "Memory", value: "512 MB", mono: true },
        { term: "Function ID", value: "fn_8c21d0a7e4", copyValue: "fn_8c21d0a7e4", mono: true, full: true },
        { term: "Last deploy", value: "2 hours ago by sam" },
        { term: "Domain", value: null },
        {
          term: "Plan",
          value: "Hobby",
          action: (
            <a href="#/components/description-list" className="text-sm font-medium text-pui-primary-text underline-offset-4 hover:underline">
              Upgrade
            </a>
          ),
        },
      ]}
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<DescriptionList${props.layout !== "rows" ? `\n  layout="${props.layout}"` : ""}${props.layout === "grid" && props.columns !== 2 ? `\n  columns={${props.columns}}` : ""}${props.dividers ? "" : "\n  dividers={false}"}${props.animate ? "\n  animate" : ""}\n  items={[\n    { term: "Order", value: "#1042", copyValue: "1042", mono: true },\n    { term: "Customer", value: "Maya Okafor", hint: "Returning, 6 orders" },\n    { term: "Gift message", value: null },\n  ]}\n/>`,
  propsTable: propDocs<DescriptionListProps>()([
    { name: "items", type: "DescriptionItem[]", required: true, description: "{ term, value?, copyValue?, hint?, mono?, action?, full?, id? }." },
    { name: "layout", type: '"rows" | "stacked" | "grid"', default: '"rows"', description: "Term beside value, above it, or cells in columns." },
    { name: "columns", type: "1 | 2 | 3", default: "2", description: "Grid columns from the sm breakpoint; full items span all." },
    { name: "dividers", type: "boolean", default: "true", description: "Lines between rows." },
    { name: "emptyValue", type: "ReactNode", default: '"—"', description: "Shown for null, undefined or empty values." },
    { name: "animate", type: "boolean", default: "false", description: "Stagger rows in on mount." },
  ]),
  a11y: [
    "Uses a native dl with dt/dd pairs grouped in divs, so screen readers announce term and definition.",
    "Copy buttons are named after the term (Copy Email) and switch to \"Email copied\".",
    "Copy buttons are always visible on touch widths and on keyboard focus.",
  ],
  reducedMotion: "Rows appear at once and the copy check swaps without the spring.",
  examples: [{ title: "Resource details", description: "Three-column grid with a full-width ID and a row action.", Demo: ResourceDemo, wide: true }],
};
export default item;
