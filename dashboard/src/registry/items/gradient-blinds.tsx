import { GradientBlinds, type GradientBlindsProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { count: number; orientation: NonNullable<GradientBlindsProps["orientation"]>; closeTo: number; speed: number };
const defaults: DemoProps = { count: 16, orientation: "vertical", closeTo: 0.45, speed: 5 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Slats", min: 4, max: 48, step: 1 },
  { type: "select", prop: "orientation", label: "Orientation", options: ["vertical", "horizontal"] },
  { type: "number", prop: "closeTo", label: "Close to", min: 0, max: 1, step: 0.05 },
  { type: "number", prop: "speed", label: "Wave (s)", min: 1, max: 20, step: 0.5 },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center overflow-hidden rounded-pui-xl bg-pui-foreground px-6 text-center">
      <GradientBlinds {...props} className="-z-10" />
      <div className="rounded-pui-xl bg-pui-background/90 px-8 py-6 shadow-lg backdrop-blur">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-muted-foreground">Launch week</p>
        <p className="m-0 mt-1 text-3xl font-black tracking-tight text-pui-foreground">Let the light in</p>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg bg-pui-foreground">
      <GradientBlinds count={10} />
    </div>
  );
}
function BannerDemo() {
  return (
    <div className="relative isolate flex h-36 w-full max-w-lg items-center overflow-hidden rounded-pui-2xl bg-pui-foreground px-6">
      <GradientBlinds className="-z-10" orientation="horizontal" count={9} colors={["var(--pui-warning)", "var(--pui-danger)"]} closeTo={0.6} speed={7} />
      <p className="m-0 rounded-pui-md bg-pui-background/90 px-3 py-2 text-lg font-semibold text-pui-foreground">Sunset sale ends tonight</p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("GradientBlinds", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<GradientBlindsProps>()([
    { name: "colors", type: "readonly string[]", default: "primary, chart 3, chart 5", description: "Gradient across all slats." },
    { name: "count", type: "number", default: "16", description: "Slats (4 to 48)." },
    { name: "orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "Slats side by side or stacked." },
    { name: "closeTo", type: "number", default: "0.45", description: "How far slats close in the wave (0 is fully)." },
    { name: "speed", type: "number", default: "5", description: "Seconds for one wave." },
    { name: "opacity", type: "number", default: "1", description: "Layer opacity." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. Put text on a solid or blurred panel."],
  reducedMotion: "The slats stay fully open and still.",
  examples: [{ title: "Horizontal banner", description: "Two warm stops, stacked slats.", Demo: BannerDemo }],
};
export default item;
