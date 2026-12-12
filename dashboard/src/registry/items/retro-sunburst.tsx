import { RetroSunburst, type RetroSunburstProps, type SunburstOrigin } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { rays: number; intensity: number; origin: SunburstOrigin; speed: number; fade: boolean; sun: boolean };
const defaults: DemoProps = { rays: 24, intensity: 0.18, origin: "bottom", speed: 120, fade: true, sun: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "rays", label: "Rays", min: 6, max: 72, step: 2 },
  { type: "number", prop: "intensity", label: "Intensity", min: 0.05, max: 1, step: 0.05 },
  { type: "select", prop: "origin", label: "Origin", options: ["bottom", "top", "center", "bottom-left", "bottom-right", "left", "right"] },
  { type: "number", prop: "speed", label: "Turn (s, 0 = still)", min: 0, max: 300, step: 10 },
  { type: "boolean", prop: "fade", label: "Edge fade" },
  { type: "boolean", prop: "sun", label: "Sun glow" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <RetroSunburst {...props} className="-z-10" />
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-muted-foreground">This weekend only</p>
      <p className="m-0 max-w-md text-4xl font-black tracking-tight text-pui-foreground">The big spring sale</p>
      <p className="m-0 text-sm text-pui-muted-foreground">Up to 40% off everything in the shop.</p>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg bg-pui-background">
      <RetroSunburst rays={16} intensity={0.3} />
    </div>
  );
}
function WarmDemo() {
  return (
    <div className="relative isolate grid h-56 w-full max-w-md place-items-center overflow-hidden rounded-pui-2xl" style={{ background: "var(--pui-chart-4)" }}>
      <RetroSunburst className="-z-10" color="var(--pui-background)" intensity={0.35} rays={36} origin="center" speed={90} sun={false} />
      <span className="rounded-pui-full bg-pui-background px-5 py-2 text-lg font-bold text-pui-foreground shadow-md">Grand opening</span>
    </div>
  );
}
function CornerDemo() {
  return (
    <div className="relative isolate h-48 w-full max-w-md overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <RetroSunburst className="-z-10" origin="bottom-right" rays={18} intensity={0.22} speed={0} />
      <p className="m-0 text-lg font-semibold text-pui-foreground">Still rays from a corner</p>
      <p className="m-0 mt-1 text-sm text-pui-muted-foreground">speed=0 holds them still.</p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("RetroSunburst", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<RetroSunburstProps>()([
    { name: "rays", type: "number", default: "24", description: "Number of rays (6 to 72)." },
    { name: "color", type: "string", default: "primary token", description: "Ray color." },
    { name: "base", type: "string", default: '"transparent"', description: "Color between the rays." },
    { name: "intensity", type: "number", default: "0.18", description: "How strongly the rays show (0..1)." },
    { name: "origin", type: '"center" | "top" | "bottom" | "bottom-left" | "bottom-right" | "left" | "right"', default: '"bottom"', description: "Where the rays come from." },
    { name: "speed", type: "number", default: "120", description: "Seconds per turn; 0 holds still." },
    { name: "fade", type: "boolean", default: "true", description: "Fade the rays toward the edges." },
    { name: "sun", type: "boolean", default: "true", description: "Soft glowing sun at the origin." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. The default intensity is low so text on top keeps its contrast."],
  reducedMotion: "The rays hold still.",
  examples: [
    { title: "Poster", description: "Light rays on a warm color, from the center.", Demo: WarmDemo },
    { title: "Corner, still", description: "From the bottom-right, not turning.", Demo: CornerDemo },
  ],
};
export default item;
