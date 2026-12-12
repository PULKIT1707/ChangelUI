import { Badge, Button, HexGrid, type HexGridProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  size: number;
  gap: number;
  interactive: boolean;
  pulse: boolean;
  radius: number;
  mask: NonNullable<HexGridProps["mask"]>;
};
const defaults: DemoProps = { size: 26, gap: 3, interactive: true, pulse: true, radius: 140, mask: "radial" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "size", label: "Cell size", min: 10, max: 60, step: 1 },
  { type: "number", prop: "gap", label: "Gap", min: 0, max: 10, step: 1 },
  { type: "number", prop: "radius", label: "Glow radius", min: 40, max: 400, step: 10 },
  { type: "boolean", prop: "interactive", label: "Pointer glow" },
  { type: "boolean", prop: "pulse", label: "Wave" },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <HexGrid {...props} />
      <Badge tone="primary" className="relative">
        Hive 2.0
      </Badge>
      <h2 className="relative m-0 font-pui-display text-3xl font-bold tracking-tight text-pui-foreground sm:text-4xl">
        Every cell, connected
      </h2>
      <p className="relative m-0 max-w-sm text-sm text-pui-muted-foreground">
        Move the pointer across the honeycomb: nearby cells light up and fade as you pass.
      </p>
    </div>
  );
}

function DarkHeroDemo() {
  return (
    <div className="dark relative isolate flex h-72 w-full items-end overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-6">
      <HexGrid size={18} gap={2} radius={220} glowColor="var(--pui-chart-2)" mask="fade-bottom" />
      <div className="relative flex flex-col items-start gap-3">
        <p className="m-0 text-xs font-medium tracking-widest text-pui-muted-foreground uppercase">Mesh network</p>
        <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">2,048 nodes online</p>
        <Button size="sm">Open topology</Button>
      </div>
    </div>
  );
}

function CalmDemo() {
  return (
    <div className="relative isolate grid h-64 w-full place-items-center overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <HexGrid size={40} gap={6} interactive={false} mask="fade-y" />
      <p className="relative m-0 max-w-xs text-center text-lg font-semibold text-pui-surface-foreground">
        A calm wave only, for sign-in and empty states.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-24 w-56 overflow-hidden rounded-pui-lg bg-pui-background">
      <HexGrid size={14} gap={2} interactive={false} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("HexGrid", props, defaults, undefined, controls),
  propsTable: propDocs<HexGridProps>()([
    { name: "size", type: "number", default: "26", description: "Hexagon radius in px (8..80)." },
    { name: "gap", type: "number", default: "3", description: "Gap between cells in px." },
    { name: "lineColor", type: "string", default: '"var(--pui-border)"', description: "Outline color." },
    { name: "glowColor", type: "string", default: '"var(--pui-primary)"', description: "Color of lit cells." },
    { name: "interactive", type: "boolean", default: "true", description: "Cells glow near the pointer (mouse and pen)." },
    { name: "radius", type: "number", default: "140", description: "Glow radius around the pointer in px." },
    { name: "pulse", type: "boolean", default: "true", description: "A slow diagonal wave of light." },
    { name: "mask", type: "PatternMask", default: '"radial"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden.", "Pointer-events none, so content above keeps its events."],
  reducedMotion: "One static frame: no wave and no pointer glow.",
  examples: [
    { title: "Dark network hero", description: "Small cells, wide glow, chart-2 tint.", Demo: DarkHeroDemo, wide: true },
    { title: "Calm wave", description: "Large cells, wave only.", Demo: CalmDemo },
  ],
};
export default item;
