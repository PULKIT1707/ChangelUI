import { ButterflyChart, type ButterflyChartProps, type ButterflyDatum } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { percent: boolean; ghost: boolean; showValues: boolean; rowHeight: number };
const defaults: DemoProps = { percent: true, ghost: true, showValues: true, rowHeight: 28 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "percent", label: "Share of each total" },
  { type: "boolean", prop: "ghost", label: "Ghost of other side" },
  { type: "boolean", prop: "showValues", label: "Values" },
  { type: "number", prop: "rowHeight", label: "Row height (px)", min: 18, max: 44, step: 2 },
];

const AGES: ButterflyDatum[] = [
  { label: "18-24", left: 1240, right: 380 },
  { label: "25-34", left: 2310, right: 1480 },
  { label: "35-44", left: 1690, right: 1720 },
  { label: "45-54", left: 920, right: 1310 },
  { label: "55-64", left: 510, right: 760 },
  { label: "65+", left: 260, right: 410 },
];

const SURVEY: ButterflyDatum[] = [
  { label: "Speed", left: 72, right: 58 },
  { label: "Price", left: 41, right: 66 },
  { label: "Support", left: 63, right: 49 },
  { label: "Design", left: 80, right: 77 },
  { label: "Docs", left: 38, right: 54 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <ButterflyChart
      data={AGES}
      leftLabel="Free"
      rightLabel="Paid"
      percent={props.percent}
      ghost={props.ghost}
      showValues={props.showValues}
      rowHeight={props.rowHeight}
      title="Users by age, free vs paid"
      description="Dashed outlines show the other plan's value, so the gap is visible on both sides."
      className="w-full max-w-2xl"
    />
  );
}

function Mini() {
  return <ButterflyChart data={AGES.slice(0, 4)} rowHeight={16} showValues={false} percent animation="never" leftLabel="A" rightLabel="B" className="w-44" chartLabel="Users" />;
}

function SurveyDemo() {
  return (
    <ButterflyChart
      data={SURVEY}
      leftLabel="Us"
      rightLabel="Competitor"
      leftColor="var(--pui-primary)"
      rightColor="var(--pui-muted-foreground)"
      format={{ maximumFractionDigits: 0 }}
      title="Satisfaction score vs competitor"
      className="w-full max-w-xl"
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ButterflyChart\n  title="Users by age, free vs paid"\n  leftLabel="Free"\n  rightLabel="Paid"\n  data={[\n    { label: "18-24", left: 1240, right: 380 },\n    { label: "25-34", left: 2310, right: 1480 },\n  ]}${p.percent ? "\n  percent" : ""}${p.ghost ? "" : "\n  ghost={false}"}${p.showValues ? "" : "\n  showValues={false}"}${p.rowHeight !== 26 ? `\n  rowHeight={${p.rowHeight}}` : ""}\n/>`,
  propsTable: propDocs<ButterflyChartProps>()([
    { name: "data", type: "readonly { label; left; right }[]", description: "Rows, top to bottom.", required: true },
    { name: "leftLabel", type: "string", default: '"Left"', description: "Name of the left group." },
    { name: "rightLabel", type: "string", default: '"Right"', description: "Name of the right group." },
    { name: "leftColor", type: "string", default: "chart color 1", description: "Left bar color." },
    { name: "rightColor", type: "string", default: "chart color 2", description: "Right bar color." },
    { name: "percent", type: "boolean", default: "false", description: "Each side as a share of its own total." },
    { name: "ghost", type: "boolean", default: "true", description: "Dashed outline of the other side's value." },
    { name: "showValues", type: "boolean", default: "true", description: "Value labels at the bar ends." },
    { name: "rowHeight", type: "number", default: "26", description: "Row height in px." },
    { name: "format", type: "NumberFormat", description: "Value format (ignored in percent mode)." },
    { name: "title", type: "ReactNode", description: "Chart title (also the accessible name when a string)." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Move between rows" },
    { keys: "Home / End", action: "First or last row" },
    { keys: "Escape", action: "Clear the selection" },
  ],
  a11y: [
    "A figure with an sr-only summary naming the row with the biggest gap, and a hidden data table.",
    "Arrow keys walk the rows; a polite live region reads both values and who is ahead by how much.",
    "The groups differ by side as well as color, and the legend sits above each side.",
  ],
  reducedMotion: "Bars appear at full length without growing out from the center.",
  examples: [{ title: "Survey vs competitor", description: "Raw scores, custom colors.", Demo: SurveyDemo }],
};

export default item;
