import { Badge, Button, SilkThreads, type SilkThreadsProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
const PALETTES = {
  primary: undefined,
  aurora: ["var(--pui-aurora-1)", "var(--pui-aurora-2)", "var(--pui-aurora-3)"],
  chart: ["var(--pui-chart-1)", "var(--pui-chart-2)", "var(--pui-chart-3)", "var(--pui-chart-4)"],
  mono: ["var(--pui-foreground)"],
} as const;
type DemoProps = {
  palette: keyof typeof PALETTES;
  count: number;
  amplitude: number;
  speed: number;
  interactive: boolean;
  opacity: number;
  mask: NonNullable<SilkThreadsProps["mask"]>;
};
const defaults: DemoProps = { palette: "primary", count: 28, amplitude: 0.18, speed: 1, interactive: true, opacity: 0.6, mask: "none" };
const componentDefaults: Record<string, unknown> = { count: 28, amplitude: 0.18, speed: 1, interactive: true, opacity: 0.6, mask: "none" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "palette", label: "Palette", options: Object.keys(PALETTES) },
  { type: "number", prop: "count", label: "Threads", min: 4, max: 80, step: 1 },
  { type: "number", prop: "amplitude", label: "Amplitude", min: 0, max: 0.5, step: 0.01 },
  { type: "number", prop: "speed", label: "Speed", min: 0, max: 4, step: 0.1 },
  { type: "boolean", prop: "interactive", label: "Part around pointer" },
  { type: "number", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.05 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];
function toComponentProps({ palette, ...rest }: DemoProps): SilkThreadsProps {
  const colors = PALETTES[palette];
  return colors ? { ...rest, colors: [...colors] } : rest;
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <SilkThreads {...toComponentProps(props)} />
      <Badge tone="primary" className="relative">
        Move your pointer
      </Badge>
      <h2 className="relative m-0 font-pui-display text-3xl font-bold tracking-tight text-pui-foreground sm:text-4xl">
        Woven into the page
      </h2>
      <p className="relative m-0 max-w-sm text-sm text-pui-muted-foreground">Hairline threads that ripple and part around you.</p>
    </div>
  );
}
function LaunchDemo() {
  return (
    <div className="dark relative isolate flex h-72 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-6 text-center">
      <SilkThreads colors={[...PALETTES.aurora]} count={44} amplitude={0.24} speed={0.6} opacity={0.75} mask="fade-x" />
      <p className="relative m-0 font-pui-display text-2xl font-semibold text-pui-foreground">Sync, now in real time</p>
      <Button size="sm" className="relative">
        Join the beta
      </Button>
    </div>
  );
}
function FooterDemo() {
  return (
    <div className="relative isolate flex h-56 w-full items-end justify-between gap-4 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <SilkThreads colors={[...PALETTES.mono]} count={16} amplitude={0.1} speed={0.4} opacity={0.35} interactive={false} mask="fade-y" />
      <p className="relative m-0 text-sm font-medium text-pui-foreground">Northwind Studio</p>
      <p className="relative m-0 text-xs text-pui-muted-foreground">© 2026 · Made with care</p>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-56 overflow-hidden rounded-pui-lg bg-pui-background">
      <SilkThreads count={18} interactive={false} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>(
      "SilkThreads",
      { ...toComponentProps(props) },
      componentDefaults,
      undefined,
      controls as ControlSpec<Record<string, unknown>>[],
    ),
  propsTable: propDocs<SilkThreadsProps>()([
    { name: "colors", type: "string[]", default: "primary, chart-2", description: "1–4 colors spread across the bundle." },
    { name: "count", type: "number", default: "28", description: "Number of threads (4..80)." },
    { name: "amplitude", type: "number", default: "0.18", description: "Wave height as a share of the box height (0..0.5)." },
    { name: "speed", type: "number", default: "1", description: "Animation speed (0..4)." },
    { name: "interactive", type: "boolean", default: "true", description: "Threads part around the pointer over the parent." },
    { name: "opacity", type: "number", default: "0.6", description: "Opacity of the layer (0..1)." },
    { name: "mask", type: "PatternMask", default: '"none"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden; pointer listeners are passive and on the parent.", "Pauses off screen and in hidden tabs."],
  reducedMotion: "Draws one still frame and ignores the pointer.",
  examples: [
    { title: "Launch banner", description: "Aurora threads in a dark island.", Demo: LaunchDemo, wide: true },
    { title: "Quiet footer", description: "A few mono threads, no pointer response.", Demo: FooterDemo },
  ],
};
export default item;
