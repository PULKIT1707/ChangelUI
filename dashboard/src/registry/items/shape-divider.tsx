import { ShapeDivider, type ShapeDividerProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  shape: NonNullable<ShapeDividerProps["shape"]>;
  position: NonNullable<ShapeDividerProps["position"]>;
  height: string;
  flip: boolean;
  layered: boolean;
  count: number;
  seed: number;
  animate: boolean;
};
const defaults: DemoProps = { shape: "wave", position: "bottom", height: "4rem", flip: false, layered: true, count: 18, seed: 7, animate: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "shape", label: "Shape", options: ["wave", "curve", "tilt", "zigzag", "torn", "peaks", "arrow"] },
  { type: "select", prop: "position", label: "Edge", options: ["bottom", "top"] },
  { type: "text", prop: "height", label: "Height", maxLength: 12 },
  { type: "boolean", prop: "flip", label: "Flip" },
  { type: "boolean", prop: "layered", label: "Layered" },
  { type: "number", prop: "count", label: "Count (zigzag, torn, peaks)", min: 2, max: 60, step: 1 },
  { type: "number", prop: "seed", label: "Seed (torn, peaks)", min: 1, max: 99, step: 1 },
  { type: "boolean", prop: "animate", label: "Drift (wave)" },
];
function Preview({ props }: { props: DemoProps }) {
  const top = props.position === "top";
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-pui-xl border border-pui-border">
      {top ? <div className="h-14 bg-pui-background" /> : null}
      <div className="relative isolate flex h-56 flex-col items-center justify-center gap-2 bg-pui-primary px-6 text-center text-pui-primary-foreground">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.16em] opacity-80">Section</p>
        <p className="m-0 text-2xl font-bold tracking-tight">Sections that flow into each other</p>
        <ShapeDivider {...props} />
      </div>
      {top ? null : (
        <div className="bg-pui-background px-6 py-6 text-sm text-pui-muted-foreground">The next section starts right where the shape ends.</div>
      )}
    </div>
  );
}
function Mini() {
  return (
    <div className="relative h-20 w-44 overflow-hidden rounded-pui-lg bg-pui-primary">
      <ShapeDivider layered height="2.5rem" />
    </div>
  );
}
function TornDemo() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted">
      <div className="relative bg-pui-surface px-5 pb-12 pt-5">
        <p className="m-0 text-sm font-semibold text-pui-foreground">Receipt #2048</p>
        <dl className="m-0 mt-3 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
          <dt className="text-pui-muted-foreground">Oat latte</dt>
          <dd className="m-0 tabular-nums text-pui-foreground">$5.40</dd>
          <dt className="text-pui-muted-foreground">Almond croissant</dt>
          <dd className="m-0 tabular-nums text-pui-foreground">$4.20</dd>
        </dl>
        <ShapeDivider shape="torn" count={14} seed={21} height="1.25rem" color="var(--pui-muted)" />
      </div>
      <p className="m-0 px-5 py-3 text-xs text-pui-muted-foreground">Torn edge in the next section's color.</p>
    </div>
  );
}
function HeroDemo() {
  return (
    <div className="relative isolate h-64 w-full overflow-hidden rounded-pui-xl border border-pui-border bg-[linear-gradient(135deg,var(--pui-chart-1),var(--pui-chart-5))]">
      <ShapeDivider position="top" shape="curve" height="3rem" />
      <div className="flex h-full items-center justify-center text-xl font-bold text-white">Spring launch</div>
      <ShapeDivider shape="wave" layered animate height="4.5rem" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("ShapeDivider", { ...props }, { shape: "wave", position: "bottom", height: "4rem", flip: false, layered: false, count: 18, seed: 7, animate: false }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<ShapeDividerProps>()([
    { name: "shape", type: '"wave" | "curve" | "tilt" | "zigzag" | "torn" | "peaks" | "arrow"', default: '"wave"', description: "Edge silhouette." },
    { name: "position", type: '"top" | "bottom"', default: '"bottom"', description: "Edge of the positioned parent it pins to." },
    { name: "height", type: "string", default: '"4rem"', description: "Height of the shape (any CSS length)." },
    { name: "color", type: "string", default: '"var(--pui-background)"', description: "Fill color; match the next section." },
    { name: "flip", type: "boolean", default: "false", description: "Mirror horizontally." },
    { name: "layered", type: "boolean", default: "false", description: "Two translucent layers behind for depth." },
    { name: "count", type: "number", default: "18", description: "Teeth, tears or peaks across the width." },
    { name: "seed", type: "number", default: "7", description: "Seed for torn and peaks, so the edge is stable across renders." },
    { name: "animate", type: "boolean", default: "false", description: "Let the wave drift sideways." },
    { name: "duration", type: "number", default: "12", description: "Seconds per drift cycle." },
    { name: "strategy", type: '"absolute" | "static"', default: '"absolute"', description: "Pin to the parent's edge or render in flow." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none, so it never blocks links near the edge.", "Torn and peak edges are seeded, so server and client render the same path."],
  reducedMotion: "The wave holds still; every other shape is static anyway.",
  examples: [
    { title: "Torn receipt edge", description: "A seeded tear that fills with the next section's color.", Demo: TornDemo },
    { title: "Hero with two edges", description: "A curve on top and a drifting layered wave below.", Demo: HeroDemo },
  ],
};
export default item;
