import { MarimekkoChart, type MarimekkoChartProps, type MarimekkoColumn } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { height: number; gap: number; showLabels: boolean; legend: boolean };
const defaults: DemoProps = { height: 320, gap: 3, showLabels: true, legend: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "height", label: "Height (px)", min: 160, max: 480, step: 10 },
  { type: "number", prop: "gap", label: "Gap (px)", min: 0, max: 10, step: 1 },
  { type: "boolean", prop: "showLabels", label: "Cell labels" },
  { type: "boolean", prop: "legend", label: "Legend" },
];
const MARKET: MarimekkoColumn[] = [
  { label: "North America", values: { Us: 38, Rival: 44, Others: 18 } },
  { label: "Europe", values: { Us: 22, Rival: 30, Others: 26 } },
  { label: "Asia Pacific", values: { Us: 9, Rival: 21, Others: 40 } },
  { label: "LatAm", values: { Us: 8, Rival: 6, Others: 10 } },
  { label: "MEA", values: { Us: 3, Rival: 4, Others: 7 } },
];
const PLANS: MarimekkoColumn[] = [
  { label: "Free", values: { Monthly: 0, Annual: 0, Trial: 64 } },
  { label: "Starter", values: { Monthly: 30, Annual: 18, Trial: 6 } },
  { label: "Team", values: { Monthly: 22, Annual: 31, Trial: 4 } },
  { label: "Business", values: { Monthly: 6, Annual: 19, Trial: 1 } },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <MarimekkoChart
      data={MARKET}
      {...props}
      title="Market share by region"
      description="Width is region size ($M); height is the share each vendor holds there."
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      className="w-full max-w-3xl"
    />
  );
}
function Mini() {
  return <MarimekkoChart data={MARKET} height={70} legend={false} showLabels={false} animation="never" className="w-40" chartLabel="Market share" />;
}
function PlansDemo() {
  return (
    <MarimekkoChart
      data={PLANS}
      height={240}
      colors={{ Monthly: "var(--pui-chart-1)", Annual: "var(--pui-chart-2)", Trial: "var(--pui-chart-4)" }}
      title="Accounts by plan and billing"
      description="Free is the widest column, but it is all trials."
      className="w-full max-w-2xl"
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<MarimekkoChart\n  title="Market share by region"\n  data={[\n    { label: "North America", values: { Us: 38, Rival: 44, Others: 18 } },\n    { label: "Europe", values: { Us: 22, Rival: 30, Others: 26 } },\n  ]}${p.height !== 320 ? `\n  height={${p.height}}` : ""}${p.gap !== 3 ? `\n  gap={${p.gap}}` : ""}${p.showLabels ? "" : "\n  showLabels={false}"}${p.legend ? "" : "\n  legend={false}"}\n/>`,
  propsTable: propDocs<MarimekkoChartProps>()([
    { name: "data", type: "readonly MarimekkoColumn[]", description: "Columns of { label, values: { series: number } }." },
    { name: "series", type: "readonly string[]", default: "first-seen order", description: "Series order from bottom to top." },
    { name: "colors", type: "Record<string, string>", default: "chart palette", description: "Series colors by name." },
    { name: "height", type: "number", default: "320", description: "Plot height in px." },
    { name: "gap", type: "number", default: "3", description: "Gap between columns in px." },
    { name: "showLabels", type: "boolean", default: "true", description: "Share labels inside cells that are big enough." },
    { name: "legend", type: "boolean", default: "true", description: "Legend chips; hover spotlights, click pins a series." },
    { name: "format", type: "NumberFormat", description: "Value format for tooltips and the table." },
    { name: "title", type: "ReactNode", description: "Chart title (also the accessible name when a string)." },
    { name: "description", type: "ReactNode", description: "Line under the title." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  a11y: [
    "A figure with an sr-only summary and a hidden data table of every cell.",
    "The plot is focusable: arrow keys walk columns and segments, a polite live region reads each cell, Escape clears.",
    "Legend chips are aria-pressed toggles that pin a series.",
  ],
  reducedMotion: "Columns appear at full height and the tooltip does not glide.",
  examples: [{ title: "Plans and billing", description: "Custom series colors and a shorter plot.", Demo: PlansDemo }],
};
export default item;
