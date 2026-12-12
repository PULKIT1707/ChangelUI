import { FlutedGlass, type FlutedGlassProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { ribWidth: number; angle: number; blur: number; sheen: number; speed: number; grain: boolean };
const defaults: DemoProps = { ribWidth: 28, angle: 0, blur: 14, sheen: 0.5, speed: 16, grain: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "ribWidth", label: "Rib width (px)", min: 6, max: 120, step: 2 },
  { type: "number", prop: "angle", label: "Angle (deg)", min: -90, max: 90, step: 5 },
  { type: "number", prop: "blur", label: "Blur (px)", min: 0, max: 40, step: 1 },
  { type: "number", prop: "sheen", label: "Sheen", min: 0, max: 1, step: 0.05 },
  { type: "number", prop: "speed", label: "Drift (s)", min: 4, max: 40, step: 1 },
  { type: "boolean", prop: "grain", label: "Grain" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border px-6 text-center">
      <FlutedGlass {...props} className="-z-10" />
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-pui-foreground/70">Studio series</p>
      <p className="m-0 max-w-md text-3xl font-bold tracking-tight text-pui-foreground">Calm color behind reeded glass</p>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg">
      <FlutedGlass ribWidth={16} />
    </div>
  );
}
function CardDemo() {
  return (
    <div className="relative isolate w-full max-w-sm overflow-hidden rounded-pui-2xl border border-pui-border p-6">
      <FlutedGlass className="-z-10" colors={["var(--pui-chart-4)", "var(--pui-chart-5)", "var(--pui-chart-3)"]} ribWidth={18} angle={20} />
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.14em] text-pui-foreground/70">Membership</p>
      <p className="m-0 mt-1 text-2xl font-bold text-pui-foreground">Founders pass</p>
      <p className="m-0 mt-6 font-mono text-sm tabular-nums text-pui-foreground/80">0042 · Valid through 2027</p>
    </div>
  );
}
function StaticDemo() {
  return (
    <div className="relative isolate grid h-48 w-full place-items-center overflow-hidden rounded-pui-xl border border-pui-border">
      <FlutedGlass className="-z-10" ribWidth={60} blur={24} sheen={0.8} speed={40} grain={false} />
      <span className="rounded-pui-full bg-pui-background/80 px-4 py-2 text-sm font-medium text-pui-foreground backdrop-blur">Wide ribs, slow drift</span>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("FlutedGlass", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<FlutedGlassProps>()([
    { name: "colors", type: "readonly string[]", default: "four chart tokens", description: "Blob colors behind the glass (2 to 5 used)." },
    { name: "ribWidth", type: "number", default: "28", description: "Width of one rib in px." },
    { name: "angle", type: "number", default: "0", description: "Rib direction in degrees; 0 is vertical." },
    { name: "blur", type: "number", default: "14", description: "Frosting blur in px." },
    { name: "sheen", type: "number", default: "0.5", description: "Strength of each rib's highlight and shadow (0..1)." },
    { name: "speed", type: "number", default: "16", description: "Seconds for one slow drift of the blobs." },
    { name: "grain", type: "boolean", default: "true", description: "Fine grain over the glass." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. Put text on top and check its contrast against the lightest blob."],
  reducedMotion: "The blobs hold still; the glass looks the same.",
  examples: [
    { title: "Membership card", description: "Warm blobs, angled ribs.", Demo: CardDemo },
    { title: "Wide ribs", description: "Heavy frost and a very slow drift.", Demo: StaticDemo },
  ],
};
export default item;
