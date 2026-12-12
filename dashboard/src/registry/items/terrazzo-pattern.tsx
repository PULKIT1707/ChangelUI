import { TerrazzoPattern, type TerrazzoPatternProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { density: number; chipSize: number; tile: number; opacity: number; seed: number };
const defaults: DemoProps = { density: 26, chipSize: 22, tile: 220, opacity: 0.5, seed: 3 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "density", label: "Chips per tile", min: 4, max: 80, step: 2 },
  { type: "number", prop: "chipSize", label: "Largest chip (px)", min: 4, max: 60, step: 2 },
  { type: "number", prop: "tile", label: "Tile (px)", min: 80, max: 480, step: 20 },
  { type: "number", prop: "opacity", label: "Opacity", min: 0.1, max: 1, step: 0.05 },
  { type: "number", prop: "seed", label: "Seed", min: 1, max: 99, step: 1 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted px-6 text-center">
      <TerrazzoPattern {...props} className="-z-10" />
      <div className="rounded-pui-xl bg-pui-background px-8 py-6 shadow-lg ring-1 ring-pui-border">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-muted-foreground">Studio notes</p>
        <p className="m-0 mt-1 text-3xl font-black tracking-tight text-pui-foreground">Made by hand, poured to order</p>
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg bg-pui-muted">
      <TerrazzoPattern fadeIn={false} opacity={0.7} />
    </div>
  );
}

function WarmDemo() {
  return (
    <div className="relative isolate h-48 w-full max-w-md overflow-hidden rounded-pui-2xl bg-pui-background ring-1 ring-pui-border">
      <TerrazzoPattern className="-z-10" colors={["var(--pui-warning)", "var(--pui-danger)", "var(--pui-foreground)"]} density={60} chipSize={14} tile={180} opacity={0.35} seed={12} />
      <p className="m-0 p-6 text-lg font-semibold text-pui-foreground">Fine grain, warm stones</p>
    </div>
  );
}

function CardDemo() {
  return (
    <div className="relative isolate w-full max-w-xs overflow-hidden rounded-pui-2xl border border-pui-border bg-pui-surface">
      <div className="relative isolate h-28 overflow-hidden bg-pui-muted">
        <TerrazzoPattern chipSize={36} density={14} opacity={0.8} seed={30} />
      </div>
      <div className="p-4">
        <p className="m-0 font-semibold text-pui-foreground">Terrazzo side table</p>
        <p className="m-0 text-sm text-pui-muted-foreground">Big chips as a product card header.</p>
      </div>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("TerrazzoPattern", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<TerrazzoPatternProps>()([
    { name: "colors", type: "readonly string[]", default: "4 chart colors", description: "Chip colors." },
    { name: "density", type: "number", default: "26", description: "Chips per tile (4 to 80)." },
    { name: "chipSize", type: "number", default: "22", description: "Largest chip in px." },
    { name: "tile", type: "number", default: "220", description: "Seamless tile size in px." },
    { name: "opacity", type: "number", default: "0.5", description: "How strongly the chips show." },
    { name: "seed", type: "number", default: "3", description: "Same seed, same pattern." },
    { name: "fadeIn", type: "boolean", default: "true", description: "Fade in on mount." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. Keep text on a solid panel or lower the opacity so it keeps contrast."],
  reducedMotion: "No fade; the pattern is there at once.",
  examples: [
    { title: "Warm, fine grain", description: "Custom colors with many small chips.", Demo: WarmDemo },
    { title: "Card header", description: "A few big chips in a small header.", Demo: CardDemo },
  ],
};

export default item;
