import { IsometricGrid, type IsometricGridProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  cell: number;
  interactive: boolean;
  ambient: boolean;
  fade: number;
  mask: NonNullable<IsometricGridProps["mask"]>;
};
const defaults: DemoProps = { cell: 48, interactive: true, ambient: true, fade: 900, mask: "radial" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "cell", label: "Tile (px)", min: 24, max: 96, step: 4 },
  { type: "number", prop: "fade", label: "Fade (ms)", min: 200, max: 2400, step: 100 },
  { type: "boolean", prop: "interactive", label: "Light on hover" },
  { type: "boolean", prop: "ambient", label: "Idle shimmer" },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center gap-2 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background">
      <IsometricGrid {...props} />
      <p className="pointer-events-none relative m-0 text-xs font-medium uppercase tracking-[0.2em] text-pui-primary-text">Platform</p>
      <p className="pointer-events-none relative m-0 max-w-md text-center text-3xl font-semibold tracking-tight text-pui-foreground">
        Infrastructure that builds itself
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-20 w-36 overflow-hidden rounded-pui-lg">
      <IsometricGrid cell={20} cols={12} rows={12} interactive={false} />
    </div>
  );
}

/** A dark hero band with a success-tinted grid and a call to action. */
function HeroDemo() {
  return (
    <div data-theme="dark" className="relative isolate flex h-72 w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-pui-xl bg-pui-background text-pui-foreground">
      <IsometricGrid cell={40} color="var(--pui-success)" mask="fade-bottom" />
      <h3 className="pointer-events-none relative m-0 text-center text-3xl font-bold tracking-tight">Deploy on every push</h3>
      <a
        href="#/backgrounds/isometric-grid"
        className="relative rounded-pui-md bg-pui-primary px-4 py-2 text-sm font-medium text-pui-primary-foreground no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        Start building
      </a>
    </div>
  );
}

/** A compact empty-state card: large tiles, no idle shimmer, hover only. */
function CardDemo() {
  return (
    <div className="relative isolate flex h-56 w-full max-w-sm flex-col justify-end overflow-hidden rounded-pui-xl border border-pui-border bg-pui-card p-5">
      <IsometricGrid cell={64} cols={10} rows={10} ambient={false} color="var(--pui-chart-4)" mask="fade-y" />
      <p className="pointer-events-none relative m-0 text-base font-semibold text-pui-foreground">No regions yet</p>
      <p className="pointer-events-none relative m-0 text-sm text-pui-muted-foreground">Add a region to place your first cluster.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("IsometricGrid", props, defaults, undefined, controls),
  propsTable: propDocs<IsometricGridProps>()([
    { name: "cell", type: "number", default: "48", description: "Tile size in px before the isometric skew." },
    { name: "cols", type: "number", default: "16", description: "Tiles per row." },
    { name: "rows", type: "number", default: "16", description: "Tile rows." },
    { name: "color", type: "string", default: "var(--pui-primary)", description: "CSS color of a lit tile (mixed to 55%)." },
    { name: "interactive", type: "boolean", default: "true", description: "Light the tiles the pointer passes over." },
    { name: "ambient", type: "boolean", default: "true", description: "Light a random tile now and then when idle." },
    { name: "fade", type: "number", default: "900", description: "Milliseconds a lit tile takes to fade back." },
    { name: "mask", type: "PatternMask", default: '"radial"', description: "Edge mask." },
  ]),
  a11y: [
    "Decorative and aria-hidden; tiles only take pointer hover, never focus or clicks meant for content.",
    "Put content after the grid inside a `relative isolate` parent so it sits on top.",
  ],
  reducedMotion: "The grid is drawn but static: no hover lighting and no idle shimmer.",
  examples: [
    { title: "Dark hero", description: "Success-tinted tiles fading to the bottom.", Demo: HeroDemo },
    { title: "Empty state", description: "Big tiles, hover only.", Demo: CardDemo },
  ],
};
export default item;
