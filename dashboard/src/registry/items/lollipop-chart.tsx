import { LollipopChart, type LollipopChartProps, type LollipopDatum } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { sort: "desc" | "asc" | "none"; reference: "average" | "median" | "target" | "none"; showValues: boolean; belowColor: boolean; rowHeight: number };
const defaults: DemoProps = { sort: "desc", reference: "average", showValues: true, belowColor: true, rowHeight: 30 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "sort", label: "Sort", options: ["desc", "asc", "none"] },
  { type: "select", prop: "reference", label: "Reference", options: ["average", "median", "target", "none"] },
  { type: "boolean", prop: "showValues", label: "Values" },
  { type: "boolean", prop: "belowColor", label: "Color below reference" },
  { type: "number", prop: "rowHeight", label: "Row height (px)", min: 20, max: 48, step: 2 },
];
const NPS: LollipopDatum[] = [
  { label: "Onboarding", value: 62 },
  { label: "Search", value: 48 },
  { label: "Checkout", value: 71 },
  { label: "Notifications", value: 22 },
  { label: "Settings", value: 35 },
  { label: "Mobile app", value: 54 },
  { label: "Help center", value: 41 },
  { label: "Billing", value: 18 },
];
const CHANGE: LollipopDatum[] = [
  { label: "Lisbon", value: 12.4 },
  { label: "Berlin", value: 6.1 },
  { label: "Austin", value: -3.2 },
  { label: "Osaka", value: 8.8 },
  { label: "Toronto", value: -7.5 },
  { label: "Nairobi", value: 15.2 },
];
function Preview({ props }: { props: DemoProps }) {
  const reference = props.reference === "none" ? null : props.reference === "target" ? 50 : props.reference;
  return (
    <LollipopChart
      data={NPS}
      sort={props.sort}
      reference={reference}
      referenceLabel="Goal"
      showValues={props.showValues}
      belowColor={props.belowColor ? "var(--pui-danger)" : undefined}
      rowHeight={props.rowHeight}
      title="Satisfaction by product area"
      description="Score out of 100 from last month's in-app survey."
      className="w-full max-w-2xl"
    />
  );
}
function Mini() {
  return <LollipopChart data={NPS.slice(0, 4)} rowHeight={16} showValues={false} reference={null} animation="never" className="w-40" chartLabel="Scores" />;
}
function ChangeDemo() {
  return (
    <LollipopChart
      data={CHANGE}
      reference={0}
      referenceLabel="No change"
      belowColor="var(--pui-danger)"
      color="var(--pui-success)"
      format={{ maximumFractionDigits: 1, signDisplay: "exceptZero" }}
      title="Bookings vs last quarter (%)"
      className="w-full max-w-xl"
    />
  );
}
function HighlightDemo() {
  return <LollipopChart data={NPS} highlight={["Notifications", "Billing"]} reference="median" title="Focus: two weakest areas" className="w-full max-w-xl" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<LollipopChart\n  title="Satisfaction by product area"\n  data={[\n    { label: "Onboarding", value: 62 },\n    { label: "Search", value: 48 },\n  ]}${p.sort !== "desc" ? `\n  sort="${p.sort}"` : ""}${p.reference === "average" ? "" : p.reference === "none" ? "\n  reference={null}" : p.reference === "target" ? '\n  reference={50}\n  referenceLabel="Goal"' : `\n  reference="${p.reference}"`}${p.belowColor ? '\n  belowColor="var(--pui-danger)"' : ""}${p.showValues ? "" : "\n  showValues={false}"}${p.rowHeight !== 30 ? `\n  rowHeight={${p.rowHeight}}` : ""}\n/>`,
  propsTable: propDocs<LollipopChartProps>()([
    { name: "data", type: "readonly LollipopDatum[]", description: "Rows of { label, value }." },
    { name: "sort", type: '"desc" | "asc" | "none"', default: '"desc"', description: "Row order." },
    { name: "reference", type: '"average" | "median" | number | null', default: '"average"', description: "Dashed reference line." },
    { name: "referenceLabel", type: "string", default: '"Target"', description: "Label for a numeric reference." },
    { name: "highlight", type: "readonly string[]", description: "Labels to emphasize; the rest are muted." },
    { name: "color", type: "string", default: "first chart color", description: "Main color." },
    { name: "belowColor", type: "string", description: "Color for rows below the reference." },
    { name: "rowHeight", type: "number", default: "30", description: "Row height in px." },
    { name: "dotRadius", type: "number", default: "6", description: "Dot radius in px." },
    { name: "showValues", type: "boolean", default: "true", description: "Value labels after each dot." },
    { name: "format", type: "NumberFormat", description: "Value format." },
    { name: "title", type: "ReactNode", description: "Chart title (also the accessible name when a string)." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  a11y: [
    "A figure with an sr-only summary (highest, lowest, reference and how many are above it) and a hidden data table with ranks.",
    "The plot is focusable: arrow keys walk the rows, and a polite live region reads label, value, rank and above or below the reference.",
    "Below-reference rows differ by position against the dashed line, not only by color.",
  ],
  reducedMotion: "Stems and dots appear at their values without growing.",
  examples: [
    { title: "Change vs zero", description: "Negative values grow left from a zero reference.", Demo: ChangeDemo },
    { title: "Highlight", description: "Two rows emphasized against the median.", Demo: HighlightDemo },
  ],
};
export default item;
