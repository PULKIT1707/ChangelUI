import { Crosshair, type CrosshairPoint, type CrosshairProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { color: string; dashed: boolean; readout: boolean; disabled: boolean };
const defaults: DemoProps = { color: "primary", dashed: true, readout: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "color", label: "Color", options: ["primary", "foreground", "chart-2", "danger"] },
  { type: "boolean", prop: "dashed", label: "Dashed" },
  { type: "boolean", prop: "readout", label: "Readout" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const W = 600;
const H = 240;
const revenue = [42, 48, 45, 53, 61, 58, 66, 72, 69, 78, 84, 91];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const max = 100;
const xs = (i: number) => (i / (revenue.length - 1)) * W;
const ys = (v: number) => H - (v / max) * H;
const linePath = revenue.map((v, i) => `${i ? "L" : "M"}${xs(i).toFixed(1)} ${ys(v).toFixed(1)}`).join(" ");
const areaPath = `${linePath} L${W} ${H} L0 ${H} Z`;

/** Snaps the readout to the nearest month and shows its value. */
const chartLabel = (p: CrosshairPoint) => {
  const i = Math.round((p.x / Math.max(1, p.width)) * (revenue.length - 1));
  const at = Math.min(revenue.length - 1, Math.max(0, i));
  return `${months[at]} · $${revenue[at]}k`;
};

function RevenueChart() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Monthly revenue, January $42k rising to December $91k" className="block h-60 w-full">
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1="0" x2={W} y1={H * t} y2={H * t} stroke="var(--pui-border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <path d={areaPath} fill="color-mix(in oklab, var(--pui-chart-1) 18%, transparent)" />
      <path d={linePath} fill="none" stroke="var(--pui-chart-1)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-pui-foreground">Revenue, 2025</span>
        <span className="text-xs text-pui-muted-foreground">Hover the chart</span>
      </div>
      <Crosshair
        color={`var(--pui-${props.color})`}
        dashed={props.dashed}
        disabled={props.disabled}
        label={props.readout ? chartLabel : () => ""}
        className="rounded-pui-md"
      >
        <RevenueChart />
      </Crosshair>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative h-16 w-28 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface">
      <span className="absolute inset-y-0 left-1/2 w-px bg-pui-primary" />
      <span className="absolute inset-x-0 top-1/2 h-px bg-pui-primary" />
    </div>
  );
}

/** Design canvas: guides and a px readout for lining up layers. */
function CanvasDemo() {
  return (
    <Crosshair color="var(--pui-danger)" dashed={false} className="w-full max-w-xl rounded-pui-lg">
      <div className="relative h-64 rounded-pui-lg border border-pui-border bg-[radial-gradient(var(--pui-border)_1px,transparent_1px)] [background-size:16px_16px]">
        <div className="absolute left-12 top-10 h-24 w-40 rounded-pui-md bg-pui-chart-2/70" />
        <div className="absolute left-60 top-28 h-20 w-20 rounded-pui-full bg-pui-chart-4/70" />
        <div className="absolute bottom-8 right-10 h-10 w-44 rounded-pui-md bg-pui-chart-1/70" />
      </div>
    </Crosshair>
  );
}

/** Floor plan with a seat-style grid label. */
function FloorDemo() {
  const cols = "ABCDEFGH";
  const label = (p: CrosshairPoint) => {
    const col = cols[Math.min(7, Math.floor((p.x / p.width) * 8))] ?? "A";
    const row = Math.min(6, Math.floor((p.y / p.height) * 6)) + 1;
    return `Desk ${col}${row}`;
  };
  return (
    <Crosshair label={label} className="w-full max-w-lg rounded-pui-lg">
      <div className="grid h-56 grid-cols-8 grid-rows-6 gap-1 rounded-pui-lg border border-pui-border bg-pui-background p-2">
        {Array.from({ length: 48 }, (_, i) => (
          <span key={i} className={`rounded-pui-sm ${i % 7 === 3 ? "bg-pui-muted" : "bg-pui-success/25"}`} />
        ))}
      </div>
    </Crosshair>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<Crosshair${p.color !== "primary" ? ` color="var(--pui-${p.color})"` : ""}${p.dashed ? "" : " dashed={false}"}${p.readout ? ` label={(p) => \`\${Math.round(p.x)}, \${Math.round(p.y)}\`}` : ` label={() => ""}`}${p.disabled ? " disabled" : ""}>\n  <RevenueChart />\n</Crosshair>`,
  propsTable: propDocs<CrosshairProps>()([
    { name: "color", type: "string", default: '"var(--pui-primary)"', description: "Guide and readout color." },
    { name: "dashed", type: "boolean", default: "true", description: "Dashed guides instead of solid." },
    { name: "label", type: "(point: CrosshairPoint) => string", default: '"x, y" in px', description: "Readout text; return an empty string to hide it." },
    { name: "disabled", type: "boolean", default: "false", description: "Turn the guides off." },
  ]),
  a11y: [
    "The guides and readout are an aria-hidden overlay that ignores pointer events, so the wrapped content keeps its own semantics and clicks.",
    "The crosshair is a pointer aid only; give charts and plans their own accessible names or tables for the underlying values.",
    "Touch pointers are ignored, so a finger drag scrolls the page as usual.",
  ],
  reducedMotion: "Guides appear and disappear without a fade.",
  examples: [
    { title: "Design canvas", description: "Solid guides with a px readout for lining up layers.", Demo: CanvasDemo },
    { title: "Floor plan", description: "A custom readout that names the desk under the pointer.", Demo: FloorDemo },
  ],
};
export default item;
