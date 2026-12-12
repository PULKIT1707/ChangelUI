import { Badge, Button, PlasmaBackground, type PlasmaBackgroundProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

const PALETTES = {
  chart: undefined,
  aurora: ["var(--pui-aurora-1)", "var(--pui-aurora-2)", "var(--pui-aurora-3)"],
  gradient: ["var(--pui-gradient-1)", "var(--pui-gradient-2)", "var(--pui-gradient-3)"],
  status: ["var(--pui-success)", "var(--pui-info)", "var(--pui-warning)"],
} as const;

type DemoProps = {
  palette: keyof typeof PALETTES;
  speed: number;
  scale: number;
  opacity: number;
  resolution: number;
  mask: NonNullable<PlasmaBackgroundProps["mask"]>;
};
const defaults: DemoProps = { palette: "chart", speed: 1, scale: 1, opacity: 0.55, resolution: 6, mask: "none" };
const componentDefaults: Record<string, unknown> = { speed: 1, scale: 1, opacity: 0.55, resolution: 6, mask: "none" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "palette", label: "Palette", options: Object.keys(PALETTES) },
  { type: "number", prop: "speed", label: "Speed", min: 0, max: 4, step: 0.1 },
  { type: "number", prop: "scale", label: "Scale", min: 0.25, max: 4, step: 0.05 },
  { type: "number", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.05 },
  { type: "number", prop: "resolution", label: "Softness", min: 2, max: 16, step: 1 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];

function toComponentProps({ palette, ...rest }: DemoProps): PlasmaBackgroundProps {
  const colors = PALETTES[palette];
  return colors ? { ...rest, colors: [...colors] } : rest;
}

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <PlasmaBackground {...toComponentProps(props)} />
      <Badge tone="primary" className="relative">
        No WebGL
      </Badge>
      <h2 className="relative m-0 font-pui-display text-3xl font-bold tracking-tight text-pui-foreground sm:text-4xl">
        Liquid light
      </h2>
      <p className="relative m-0 max-w-sm text-sm text-pui-muted-foreground">
        Four sine fields on a tiny buffer, upscaled and tinted with your theme tokens.
      </p>
    </div>
  );
}

function AuroraDemo() {
  return (
    <div className="dark relative isolate flex h-72 w-full items-end overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-6">
      <PlasmaBackground colors={[...PALETTES.aurora]} speed={0.5} scale={2} opacity={0.7} mask="fade-bottom" />
      <div className="relative flex flex-col items-start gap-3">
        <p className="m-0 text-xs font-medium tracking-widest text-pui-muted-foreground uppercase">Live session</p>
        <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">Northern lights, tonight 22:00</p>
        <Button size="sm">Save my seat</Button>
      </div>
    </div>
  );
}

function CardDemo() {
  return (
    <div className="grid h-64 w-full place-items-center rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <div className="relative isolate w-full max-w-xs overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-5">
        <PlasmaBackground colors={[...PALETTES.gradient]} opacity={0.35} speed={0.8} resolution={10} />
        <p className="relative m-0 text-xs font-medium text-pui-muted-foreground">Pro plan</p>
        <p className="relative m-0 mt-1 font-pui-display text-3xl font-bold text-pui-foreground">$24/mo</p>
        <p className="relative m-0 mt-2 text-sm text-pui-muted-foreground">Unlimited projects and priority support.</p>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-24 w-56 overflow-hidden rounded-pui-lg bg-pui-background">
      <PlasmaBackground speed={0.6} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => {
    return toJsx<Record<string, unknown>>(
      "PlasmaBackground",
      { ...toComponentProps(props) },
      componentDefaults,
      undefined,
      controls as ControlSpec<Record<string, unknown>>[],
    );
  },
  propsTable: propDocs<PlasmaBackgroundProps>()([
    { name: "colors", type: "string[]", default: "chart tokens 1–3", description: "2–6 colors the plasma cycles through." },
    { name: "speed", type: "number", default: "1", description: "Animation speed (0..4). 0 draws a still frame." },
    { name: "scale", type: "number", default: "1", description: "Blob size; larger is calmer (0.25..4)." },
    { name: "opacity", type: "number", default: "0.55", description: "Opacity of the field (0..1)." },
    { name: "resolution", type: "number", default: "6", description: "Buffer divisor (2..16): higher is softer and cheaper." },
    { name: "mask", type: "PatternMask", default: '"none"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden.", "Pauses off screen and in hidden tabs; capped at 30 fps."],
  reducedMotion: "Draws one still frame.",
  examples: [
    { title: "Aurora event hero", description: "Slow, wide bands in a dark island.", Demo: AuroraDemo, wide: true },
    { title: "Pricing card glow", description: "A soft plasma inside a single card.", Demo: CardDemo },
  ],
};
export default item;
