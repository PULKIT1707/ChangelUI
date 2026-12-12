import { RoseChart, type RoseChartProps, type RoseDatum } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { size: number; innerRadius: number; padAngle: number; colors: "sequential" | "categorical"; showLabels: boolean; rings: number };
const defaults: DemoProps = { size: 340, innerRadius: 0.2, padAngle: 1.5, colors: "sequential", showLabels: true, rings: 3 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "size", label: "Size (px)", min: 180, max: 520, step: 10 },
  { type: "number", prop: "innerRadius", label: "Inner radius", min: 0, max: 0.6, step: 0.02 },
  { type: "number", prop: "padAngle", label: "Gap (deg)", min: 0, max: 6, step: 0.5 },
  { type: "select", prop: "colors", label: "Colors", options: ["sequential", "categorical"] },
  { type: "boolean", prop: "showLabels", label: "Labels" },
  { type: "number", prop: "rings", label: "Rings", min: 0, max: 6, step: 1 },
];
const MONTHS: RoseDatum[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({
  label,
  value: Math.round(120 + 90 * Math.sin((i - 2) / 1.9) + (i % 3) * 14),
}));
const HOURS: RoseDatum[] = Array.from({ length: 24 }, (_, h) => ({
  label: `${h}h`,
  value: Math.round(10 + 60 * Math.exp(-((h - 10) ** 2) / 10) + 45 * Math.exp(-((h - 20) ** 2) / 6)),
}));
function Preview({ props }: { props: DemoProps }) {
  return <RoseChart data={MONTHS} {...props} title="Bike rentals by month" description="Wedge area is proportional to rentals (thousands)." className="w-full max-w-md" />;
}
function Mini() {
  return <RoseChart data={MONTHS} size={160} showLabels={false} rings={0} innerRadius={0.1} animation="never" className="w-28" chartLabel="Rentals" />;
}
function HoursDemo() {
  return <RoseChart data={HOURS} size={320} padAngle={0.8} innerRadius={0.28} colors="var(--pui-chart-2)" title="Support tickets by hour" description="Two peaks: late morning and evening." className="w-full max-w-sm" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<RoseChart\n  title="Bike rentals by month"\n  data={[\n    { label: "Jan", value: 52 },\n    { label: "Feb", value: 78 },\n  ]}${p.size !== 320 ? `\n  size={${p.size}}` : ""}${p.innerRadius !== 0.18 ? `\n  innerRadius={${p.innerRadius}}` : ""}${p.padAngle !== 1.5 ? `\n  padAngle={${p.padAngle}}` : ""}${p.colors !== "sequential" ? `\n  colors="${p.colors}"` : ""}${p.showLabels ? "" : "\n  showLabels={false}"}${p.rings !== 3 ? `\n  rings={${p.rings}}` : ""}\n/>`,
  propsTable: propDocs<RoseChartProps>()([
    { name: "data", type: "readonly RoseDatum[]", description: "Wedges of { label, value } in clockwise order." },
    { name: "size", type: "number", default: "320", description: "Width and height in px (it shrinks with its container)." },
    { name: "innerRadius", type: "number", default: "0.18", description: "Hole radius as a fraction of the outer radius; the total shows inside." },
    { name: "padAngle", type: "number", default: "1.5", description: "Gap between wedges in degrees." },
    { name: "startAngle", type: "number", default: "0", description: "Start of the first wedge, degrees clockwise from 12 o'clock." },
    { name: "colors", type: '"sequential" | "categorical" | string', default: '"sequential"', description: "Shade by value, palette per wedge, or one color." },
    { name: "showLabels", type: "boolean", default: "true", description: "Labels around the outside." },
    { name: "rings", type: "number", default: "3", description: "Dashed reference rings." },
    { name: "format", type: "NumberFormat", description: "Value format." },
    { name: "title", type: "ReactNode", description: "Chart title (also the accessible name when a string)." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  a11y: [
    "A figure with an sr-only summary (total, largest, smallest) and a hidden data table with shares.",
    "The chart is focusable: arrow keys walk the wedges (wrapping), the center shows the value, and a polite live region reads it.",
  ],
  reducedMotion: "Wedges appear at full size; the selected wedge does not slide out.",
  examples: [{ title: "24 hours", description: "One color and thin gaps for a daily cycle.", Demo: HoursDemo }],
};
export default item;
