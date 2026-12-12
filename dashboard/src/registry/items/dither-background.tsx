import { Badge, Button, DitherBackground, type DitherBackgroundProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
const COLORS = {
  primary: undefined,
  "chart-2": "var(--pui-chart-2)",
  foreground: "var(--pui-foreground)",
  success: "var(--pui-success)",
} as const;
type DemoProps = {
  tone: keyof typeof COLORS;
  pixelSize: number;
  pattern: NonNullable<DitherBackgroundProps["pattern"]>;
  speed: number;
  density: number;
  opacity: number;
  mask: NonNullable<DitherBackgroundProps["mask"]>;
};
const defaults: DemoProps = { tone: "primary", pixelSize: 3, pattern: "waves", speed: 1, density: 0, opacity: 0.5, mask: "none" };
const componentDefaults: Record<string, unknown> = { pixelSize: 3, pattern: "waves", speed: 1, density: 0, opacity: 0.5, mask: "none" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tone", label: "Color", options: Object.keys(COLORS) },
  { type: "number", prop: "pixelSize", label: "Pixel size", min: 1, max: 12, step: 1 },
  { type: "select", prop: "pattern", label: "Pattern", options: ["waves", "ripple", "diagonal"] },
  { type: "number", prop: "speed", label: "Speed", min: 0, max: 4, step: 0.1 },
  { type: "number", prop: "density", label: "Density", min: -0.5, max: 0.5, step: 0.05 },
  { type: "number", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.05 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];
function toComponentProps({ tone, ...rest }: DemoProps): DitherBackgroundProps {
  const color = COLORS[tone];
  return color ? { ...rest, color } : rest;
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <DitherBackground {...toComponentProps(props)} />
      <Badge tone="primary" className="relative">
        Bayer 4×4
      </Badge>
      <h2 className="relative m-0 rounded-pui-md bg-pui-background/80 px-3 font-pui-display text-3xl font-bold tracking-tight text-pui-foreground sm:text-4xl">
        Printed in pixels
      </h2>
      <p className="relative m-0 max-w-sm rounded-pui-md bg-pui-background/80 px-2 text-sm text-pui-muted-foreground">
        An ordered dither of a slow wave, drawn in one theme color.
      </p>
    </div>
  );
}
function ZineDemo() {
  return (
    <div className="dark relative isolate flex h-72 w-full items-end overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-6">
      <DitherBackground pattern="ripple" pixelSize={4} opacity={0.65} color="var(--pui-chart-2)" mask="fade-bottom" />
      <div className="relative flex flex-col items-start gap-3">
        <p className="m-0 font-pui-mono text-xs tracking-widest text-pui-muted-foreground uppercase">Issue 07 · Winter</p>
        <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">The low-fi newsletter</p>
        <Button size="sm">Subscribe</Button>
      </div>
    </div>
  );
}
function EmptyDemo() {
  return (
    <div className="relative isolate grid h-64 w-full place-items-center overflow-hidden rounded-pui-xl border border-dashed border-pui-border bg-pui-surface p-6 text-center">
      <DitherBackground pattern="diagonal" pixelSize={2} density={-0.25} opacity={0.3} speed={0.4} color="var(--pui-foreground)" mask="radial" />
      <div className="relative">
        <p className="m-0 text-sm font-medium text-pui-foreground">No exports yet</p>
        <p className="m-0 mt-1 text-sm text-pui-muted-foreground">Your scheduled reports will show up here.</p>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-56 overflow-hidden rounded-pui-lg bg-pui-background">
      <DitherBackground speed={0.6} />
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
      "DitherBackground",
      { ...toComponentProps(props) },
      componentDefaults,
      undefined,
      controls as ControlSpec<Record<string, unknown>>[],
    ),
  propsTable: propDocs<DitherBackgroundProps>()([
    { name: "color", type: "string", default: "primary token", description: "Dot color; defaults to the current text color." },
    { name: "pixelSize", type: "number", default: "3", description: "Dither cell size in CSS px (1..12)." },
    { name: "pattern", type: '"waves" | "ripple" | "diagonal"', default: '"waves"', description: "Wave field under the dither." },
    { name: "speed", type: "number", default: "1", description: "Animation speed (0..4). 0 draws a still frame." },
    { name: "density", type: "number", default: "0", description: "Ink offset (-0.5..0.5); positive fills more cells." },
    { name: "opacity", type: "number", default: "0.5", description: "Opacity of the layer (0..1)." },
    { name: "mask", type: "PatternMask", default: '"none"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden.", "Pauses off screen and in hidden tabs; capped at 24 fps."],
  reducedMotion: "Draws one still frame.",
  examples: [
    { title: "Newsletter hero", description: "Ripple dither in a dark island.", Demo: ZineDemo, wide: true },
    { title: "Empty state texture", description: "Fine, sparse dots behind an empty panel.", Demo: EmptyDemo },
  ],
};
export default item;
