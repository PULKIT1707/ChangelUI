import { CloudDrift, type CloudDriftProps, type CloudSky } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { count: number; speed: number; sky: CloudSky; softness: number; seed: number };
const defaults: DemoProps = { count: 7, speed: 60, sky: "day", softness: 6, seed: 5 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Clouds", min: 1, max: 24, step: 1 },
  { type: "number", prop: "speed", label: "Crossing (s, 0 = still)", min: 0, max: 240, step: 5 },
  { type: "select", prop: "sky", label: "Sky", options: ["day", "dawn", "dusk", "none"] },
  { type: "number", prop: "softness", label: "Softness (px)", min: 0, max: 24, step: 1 },
  { type: "number", prop: "seed", label: "Seed", min: 1, max: 99, step: 1 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <CloudDrift {...props} className="-z-10" />
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-foreground">Weekend forecast</p>
      <p className="m-0 max-w-md text-4xl font-black tracking-tight text-pui-foreground">Clear heads, light breeze</p>
      <p className="m-0 text-sm text-pui-foreground">Plan the trip before the clouds roll in.</p>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg">
      <CloudDrift count={4} speed={30} />
    </div>
  );
}

function DuskDemo() {
  return (
    <div className="relative isolate grid h-56 w-full max-w-md place-items-center overflow-hidden rounded-pui-2xl">
      <CloudDrift className="-z-10" sky="dusk" count={10} speed={90} softness={10} seed={17} />
      <span className="rounded-pui-full bg-pui-background px-5 py-2 text-lg font-bold text-pui-foreground shadow-md">Golden hour, 7:42 pm</span>
    </div>
  );
}

function EmptyDemo() {
  return (
    <div className="relative isolate flex h-48 w-full max-w-md flex-col items-center justify-center gap-1 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-6 text-center">
      <CloudDrift className="-z-10 opacity-60" sky="none" color="var(--pui-muted)" count={5} speed={120} softness={2} />
      <p className="m-0 text-lg font-semibold text-pui-foreground">Nothing in the cloud yet</p>
      <p className="m-0 text-sm text-pui-muted-foreground">Upload a file to start syncing.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("CloudDrift", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<CloudDriftProps>()([
    { name: "count", type: "number", default: "7", description: "Number of clouds (1 to 24)." },
    { name: "speed", type: "number", default: "60", description: "Seconds for a near cloud to cross; 0 holds still." },
    { name: "sky", type: '"day" | "dawn" | "dusk" | "none"', default: '"day"', description: "Sky gradient behind the clouds." },
    { name: "color", type: "string", default: "surface token", description: "Cloud color." },
    { name: "softness", type: "number", default: "6", description: "Edge blur in px; far clouds are softer." },
    { name: "seed", type: "number", default: "5", description: "Same seed, same sky." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. The skies are light tints of theme tokens, so foreground text keeps its contrast."],
  reducedMotion: "Clouds hold still where they are.",
  examples: [
    { title: "Dusk", description: "Warm sky, softer clouds.", Demo: DuskDemo },
    { title: "Empty state", description: "No sky, muted clouds behind an empty state.", Demo: EmptyDemo },
  ],
};

export default item;
