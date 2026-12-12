import { QuadrantChart, type QuadrantChartProps, type QuadrantDatum } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { editable: boolean; showLabels: boolean; height: number };
const defaults: DemoProps = { editable: true, showLabels: true, height: 400 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "editable", label: "Draggable points" },
  { type: "boolean", prop: "showLabels", label: "Point labels" },
  { type: "number", prop: "height", label: "Height (px)", min: 240, max: 560, step: 20 },
];

const IDEAS: QuadrantDatum[] = [
  { key: "dark", label: "Dark mode", x: 2.5, y: 7.5 },
  { key: "csv", label: "CSV export", x: 1.5, y: 6 },
  { key: "sso", label: "SSO", x: 7.5, y: 9 },
  { key: "mobile", label: "Mobile app", x: 9, y: 7 },
  { key: "emoji", label: "Emoji picker", x: 2, y: 2 },
  { key: "themes", label: "Custom themes", x: 7, y: 2.5 },
  { key: "search", label: "Better search", x: 4, y: 8.5 },
  { key: "ai", label: "AI summary", x: 6, y: 5.5 },
];
const NAMES = ["Quick wins", "Big bets", "Fill-ins", "Money pits"] as const;

function Preview({ props }: { props: DemoProps }) {
  const [data, setData] = useState(IDEAS);
  return (
    <QuadrantChart
      data={data}
      xLabel="Effort"
      yLabel="Impact"
      quadrants={NAMES}
      colors={["var(--pui-success)", "var(--pui-primary)", "var(--pui-muted-foreground)", "var(--pui-danger)"]}
      editable={props.editable}
      showLabels={props.showLabels}
      height={props.height}
      onPointChange={(key, next) => setData((d) => d.map((p) => (p.key === key ? { ...p, ...next } : p)))}
      title="Roadmap ideas: impact vs effort"
      description="Drag a point, or select it with the arrow keys and nudge it with Shift + arrows."
      className="w-full max-w-2xl"
    />
  );
}

function Mini() {
  return <QuadrantChart data={IDEAS.slice(0, 5)} showLabels={false} height={200} animation="never" className="w-44" chartLabel="Ideas" quadrants={["", "", "", ""]} />;
}

const RISK: QuadrantDatum[] = [
  { label: "Vendor lock-in", x: 30, y: 80 },
  { label: "Data loss", x: 15, y: 95 },
  { label: "Slow pages", x: 75, y: 40 },
  { label: "Typos", x: 85, y: 8 },
  { label: "Outage", x: 40, y: 70 },
];

function RiskDemo() {
  return (
    <QuadrantChart
      data={RISK}
      xLabel="Likelihood (%)"
      yLabel="Severity"
      xDomain={[0, 100]}
      yDomain={[0, 100]}
      split={{ x: 50, y: 50 }}
      quadrants={["Watch", "Act now", "Accept", "Reduce"]}
      height={320}
      title="Risk register"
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
    `<QuadrantChart\n  title="Roadmap ideas: impact vs effort"\n  xLabel="Effort"\n  yLabel="Impact"\n  quadrants={["Quick wins", "Big bets", "Fill-ins", "Money pits"]}\n  data={ideas}${p.editable ? "\n  editable\n  onPointChange={(key, next) => move(key, next)}" : ""}${p.showLabels ? "" : "\n  showLabels={false}"}${p.height !== 380 ? `\n  height={${p.height}}` : ""}\n/>`,
  propsTable: propDocs<QuadrantChartProps>()([
    { name: "data", type: "readonly { label; x; y; key? }[]", description: "Points.", required: true },
    { name: "xLabel", type: "string", default: '"x"', description: "Horizontal axis name." },
    { name: "yLabel", type: "string", default: '"y"', description: "Vertical axis name." },
    { name: "xDomain", type: "[number, number]", default: "[0, 10]", description: "Horizontal range." },
    { name: "yDomain", type: "[number, number]", default: "[0, 10]", description: "Vertical range." },
    { name: "split", type: "{ x?: number; y?: number }", default: "middle", description: "Where the quadrants split." },
    { name: "quadrants", type: "[string, string, string, string]", default: "Top left ... Bottom right", description: "Names, top-left first." },
    { name: "colors", type: "[string, string, string, string]", default: "chart colors", description: "Quadrant colors, same order." },
    { name: "showLabels", type: "boolean", default: "true", description: "Point labels." },
    { name: "editable", type: "boolean", default: "false", description: "Drag points or nudge with Shift + arrows." },
    { name: "onPointChange", type: "(key, { x, y }) => void", description: "Fires while a point moves." },
    { name: "height", type: "number", default: "380", description: "Plot height in px." },
    { name: "title", type: "ReactNode", description: "Chart title (also the accessible name when a string)." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Move between points, quadrant by quadrant" },
    { keys: "Shift + arrows", action: "Nudge the selected point (editable)" },
    { keys: "Home / End", action: "First or last point" },
    { keys: "Escape", action: "Clear the selection" },
  ],
  a11y: [
    "The sr-only summary counts the points in each quadrant, and the hidden data table includes the quadrant name per point.",
    "The live readout names the point, both values and its quadrant; dragging has a full keyboard alternative.",
    "Quadrant names are drawn in each corner with their counts, so the meaning does not rely on the tint.",
  ],
  reducedMotion: "Points appear in place without popping in or easing between positions.",
  examples: [{ title: "Risk register", description: "Custom domains and split, read-only.", Demo: RiskDemo }],
};

export default item;
