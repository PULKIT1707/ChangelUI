import { Bokeh, type BokehProps } from "changelui";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { count: number; speed: number; blur: number; mask: NonNullable<BokehProps["mask"]>; seed: string };
const defaults: DemoProps = { count: 16, speed: 18, blur: 18, mask: "none", seed: "bokeh" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Count", min: 4, max: 40, step: 1 },
  { type: "number", prop: "speed", label: "Drift cycle (s)", min: 4, max: 40, step: 1 },
  { type: "number", prop: "blur", label: "Max blur (px)", min: 0, max: 40, step: 2 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
  { type: "text", prop: "seed", label: "Seed", maxLength: 20 },
];
const WARM = ["var(--pui-chart-3)", "var(--pui-chart-4)", "var(--pui-warning)"];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-2 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background text-center">
      <Bokeh count={props.count} speed={props.speed} blur={props.blur} mask={props.mask} seed={props.seed || "bokeh"} />
      <h3 className="relative m-0 text-3xl font-semibold tracking-tight text-pui-foreground">Your year in photos</h3>
      <p className="relative m-0 text-sm text-pui-muted-foreground">Out-of-focus lights with real depth.</p>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-20 w-36 overflow-hidden rounded-pui-lg">
      <Bokeh count={8} />
    </div>
  );
}
/** Sign-in card over warm evening lights. */
function SignInDemo() {
  return (
    <div className="relative isolate flex h-80 w-full max-w-xl items-center justify-center overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <Bokeh colors={WARM} count={22} seed="evening" mask="radial" />
      <div className="relative flex w-64 flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface/80 p-5 shadow-pui-lg backdrop-blur-md">
        <p className="m-0 text-base font-semibold text-pui-foreground">Welcome back</p>
        <span className="block h-9 rounded-pui-md border border-pui-border bg-pui-background" />
        <span className="block h-9 rounded-pui-md bg-pui-primary" />
      </div>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<Bokeh${props.count !== 16 ? ` count={${props.count}}` : ""}${props.speed !== 18 ? ` speed={${props.speed}}` : ""}${props.blur !== 18 ? ` blur={${props.blur}}` : ""}${props.mask !== "none" ? ` mask="${props.mask}"` : ""}${props.seed !== "bokeh" ? ` seed="${props.seed}"` : ""} />`,
  propsTable: propDocs<BokehProps>()([
    { name: "count", type: "number", default: "16", description: "Number of discs (1-60)." },
    { name: "colors", type: "string[]", default: "chart-1 … chart-5", description: "Disc colors." },
    { name: "speed", type: "number", default: "18", description: "Seconds per drift cycle." },
    { name: "blur", type: "number", default: "18", description: "Largest blur in px; nearer discs blur more." },
    { name: "seed", type: "string", default: '"bokeh"', description: "Layout seed, stable across server and client." },
    { name: "mask", type: "PatternMask", default: '"none"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden; keep text contrast on the content above it."],
  reducedMotion: "The lights hold still.",
  examples: [{ title: "Sign-in", description: "Warm palette, radial mask, frosted card.", Demo: SignInDemo }],
};
export default item;
