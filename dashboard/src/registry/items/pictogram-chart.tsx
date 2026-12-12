import { PictogramChart, type PictogramChartProps, type PictogramDatum } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { icon: "person" | "circle" | "square" | "heart" | "drop"; unit: number; perRow: number; iconSize: number };
const defaults: DemoProps = { icon: "person", unit: 100, perRow: 10, iconSize: 20 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "icon", label: "Icon", options: ["person", "circle", "square", "heart", "drop"] },
  { type: "number", prop: "unit", label: "One icon =", min: 50, max: 500, step: 50 },
  { type: "number", prop: "perRow", label: "Icons per line", min: 4, max: 20, step: 1 },
  { type: "number", prop: "iconSize", label: "Icon size (px)", min: 12, max: 32, step: 1 },
];
const SIGNUPS: PictogramDatum[] = [
  { label: "Organic search", value: 1240 },
  { label: "Referrals", value: 860 },
  { label: "Social", value: 430 },
  { label: "Paid ads", value: 275 },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <PictogramChart
      data={SIGNUPS}
      icon={props.icon}
      unit={props.unit}
      perRow={props.perRow}
      iconSize={props.iconSize}
      unitLabel="sign-ups"
      title="New sign-ups by channel, November"
      description="The last icon in each row is cut to the remainder."
      className="w-full max-w-2xl"
    />
  );
}
function Mini() {
  return <PictogramChart data={[{ label: "A", value: 6 }, { label: "B", value: 3.5 }]} animation="never" iconSize={12} perRow={6} className="w-48" chartLabel="Count" />;
}
function ShareDemo() {
  return (
    <PictogramChart
      data={[
        { label: "Finish onboarding", value: 7, color: "var(--pui-success)" },
        { label: "Invite a teammate", value: 4, color: "var(--pui-primary)" },
        { label: "Connect billing", value: 2, color: "var(--pui-warning)" },
      ]}
      outOf={10}
      title="Out of every 10 new teams, how many..."
      className="w-full max-w-lg"
    />
  );
}
function WaterDemo() {
  return (
    <PictogramChart
      data={[
        { label: "Shower", value: 65 },
        { label: "Dishwasher", value: 12 },
        { label: "Washing machine", value: 50 },
      ]}
      icon="drop"
      unit={10}
      color="var(--pui-info)"
      unitLabel="litres"
      title="Water per use"
      className="w-full max-w-md"
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<PictogramChart\n  title="New sign-ups by channel"\n  icon="${p.icon}"\n  unit={${p.unit}}\n  unitLabel="sign-ups"\n  data={[\n    { label: "Organic search", value: 1240 },\n    { label: "Referrals", value: 860 },\n  ]}${p.perRow !== 10 ? `\n  perRow={${p.perRow}}` : ""}${p.iconSize !== 20 ? `\n  iconSize={${p.iconSize}}` : ""}\n/>`,
  propsTable: propDocs<PictogramChartProps>()([
    { name: "data", type: "readonly { label; value; color? }[]", description: "Rows, top to bottom.", required: true },
    { name: "unit", type: "number", default: "1", description: "Value one icon stands for." },
    { name: "outOf", type: "number", description: "Show this many icons per row and fill the share." },
    { name: "icon", type: '"person" | "circle" | "square" | "heart" | "drop" | string', default: '"person"', description: "Preset or an SVG path in a 24 box." },
    { name: "iconSize", type: "number", default: "20", description: "Icon size in px." },
    { name: "perRow", type: "number", default: "10", description: "Icons per line before wrapping." },
    { name: "maxIcons", type: "number", default: "200", description: "Most icons per row; larger values are capped and noted." },
    { name: "color", type: "string", description: "One color for all rows." },
    { name: "unitLabel", type: "string", default: '"item"', description: "What one icon stands for." },
    { name: "format", type: "NumberFormat", description: "Value format." },
    { name: "title", type: "ReactNode", description: "Chart title." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Move between rows" },
    { keys: "Home / End", action: "First or last row" },
    { keys: "Escape", action: "Clear the selection" },
  ],
  a11y: [
    "A figure with an sr-only summary of the largest row and what one icon means, plus a hidden data table.",
    "Arrow keys walk the rows; a polite live region reads the value and icon count.",
    "Every row also prints its number, so nobody has to count icons.",
  ],
  reducedMotion: "Icons appear at once without popping in.",
  examples: [
    { title: "Out of 10", description: "outOf shows the full set and fills the share.", Demo: ShareDemo },
    { title: "Custom icon and unit", description: "Drops, one per 10 litres.", Demo: WaterDemo },
  ],
};
export default item;
