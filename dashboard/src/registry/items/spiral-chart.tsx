import { SpiralChart, type SpiralChartProps, type SpiralDatum } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { weeks: number; maxRadius: number };
const defaults: DemoProps = { weeks: 8, maxRadius: 11 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "weeks", label: "Weeks", min: 2, max: 12, step: 1 },
  { type: "number", prop: "maxRadius", label: "Largest dot (px)", min: 4, max: 18, step: 1 },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SHAPE = [42, 38, 40, 47, 66, 92, 81];
/** Deterministic daily orders: a weekend peak, slow growth and a little noise. */
function orders(weeks: number): SpiralDatum[] {
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const w = Math.floor(i / 7);
    const noise = ((i * 37) % 11) - 5;
    return { label: `Week ${w + 1} ${DAYS[i % 7]}`, value: Math.round(SHAPE[i % 7]! * (1 + w * 0.04) + noise) };
  });
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TEMPS: SpiralDatum[] = Array.from({ length: 36 }, (_, i) => ({
  label: `${MONTHS[i % 12]} ${2024 + Math.floor(i / 12)}`,
  value: Math.round((9 + 9 * Math.sin(((i % 12) - 3) * (Math.PI / 6)) + Math.floor(i / 12) * 0.4) * 10) / 10,
}));
function Preview({ props }: { props: DemoProps }) {
  return (
    <SpiralChart
      data={orders(props.weeks)}
      period={7}
      periodLabels={DAYS}
      maxRadius={props.maxRadius}
      title="Daily orders, one turn per week"
      description="Same weekday, same spoke: the weekend bulge shows on every turn."
      className="w-full max-w-md"
    />
  );
}
function Mini() {
  return <SpiralChart data={orders(5)} period={7} animation="never" size={120} maxRadius={6} chartLabel="Orders" className="w-32" />;
}
function TempDemo() {
  return (
    <SpiralChart
      data={TEMPS}
      period={12}
      periodLabels={MONTHS}
      format={{ maximumFractionDigits: 1, style: "unit", unit: "celsius" }}
      title="Mean temperature, 2024 to 2026"
      className="w-full max-w-sm"
      size={340}
    />
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<SpiralChart\n  title="Daily orders, one turn per week"\n  period={7}\n  periodLabels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}\n  data={[{ label: "Week 1 Mon", value: 42 }, ...]}${p.maxRadius !== 11 ? `\n  maxRadius={${p.maxRadius}}` : ""}\n/>`,
  propsTable: propDocs<SpiralChartProps>()([
    { name: "data", type: "readonly { label; value }[]", description: "Points in time order.", required: true },
    { name: "period", type: "number", default: "7", description: "Points per turn (2 to 60)." },
    { name: "periodLabels", type: "readonly string[]", description: "Spoke labels, one per slot." },
    { name: "maxRadius", type: "number", default: "11", description: "Largest dot radius in px." },
    { name: "size", type: "number", default: "380", description: "Rendered size in px; it shrinks to fit." },
    { name: "format", type: "NumberFormat", description: "Value format." },
    { name: "title", type: "ReactNode", description: "Chart title (also the accessible name when a string)." },
    { name: "animation", type: '"auto" | "always" | "never"', default: '"auto"', description: "Entrance policy." },
  ]),
  keyboard: [
    { keys: "Left / Right", action: "Previous or next point in time" },
    { keys: "Up / Down", action: "Same slot one turn earlier or later" },
    { keys: "Home / End", action: "First or last point" },
    { keys: "Escape", action: "Clear the selection" },
  ],
  a11y: [
    "A figure with an sr-only summary naming the slot that is highest on average and the peak, plus a hidden data table.",
    "Arrow keys walk the points; a polite live region reads the label, slot and value.",
    "Value is shown by dot size as well as color; the selected slot's spoke is drawn solid.",
  ],
  reducedMotion: "The spiral and dots appear at once without drawing in.",
  examples: [{ title: "Seasons", description: "Twelve months per turn, three years.", Demo: TempDemo }],
};
export default item;
