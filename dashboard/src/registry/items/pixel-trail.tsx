import { Badge, Button, PixelTrail, type PixelTrailProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { cellSize: number; gap: number; fade: number; shape: NonNullable<PixelTrailProps["shape"]> };
const defaults: DemoProps = { cellSize: 24, gap: 1, fade: 0.7, shape: "square" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "cellSize", label: "Cell size", min: 8, max: 60, step: 2 },
  { type: "number", prop: "gap", label: "Gap", min: 0, max: 6, step: 1 },
  { type: "number", prop: "fade", label: "Fade (s)", min: 0.2, max: 3, step: 0.1 },
  { type: "select", prop: "shape", label: "Shape", options: ["square", "circle"] },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <PixelTrail
      {...props}
      className="flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center"
    >
      <Badge tone="primary">Paint mode</Badge>
      <h2 className="m-0 font-pui-display text-3xl font-bold tracking-tight text-pui-foreground sm:text-4xl">Draw with the cursor</h2>
      <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">Move across the card: cells light up under the pointer and fade behind it.</p>
    </PixelTrail>
  );
}

function ArcadeDemo() {
  return (
    <PixelTrail
      cellSize={16}
      gap={2}
      fade={1.4}
      shape="circle"
      color="var(--pui-chart-3)"
      className="dark flex h-72 w-full flex-col items-start justify-end gap-3 rounded-pui-xl border border-pui-border bg-pui-background p-6"
    >
      <p className="m-0 font-pui-mono text-xs tracking-widest text-pui-muted-foreground uppercase">Insert coin</p>
      <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">Retro jam: 48 hours, 8-bit only</p>
      <Button size="sm">Join the jam</Button>
    </PixelTrail>
  );
}

function CardDemo() {
  return (
    <PixelTrail
      cellSize={40}
      gap={4}
      fade={0.5}
      color="var(--pui-success)"
      className="flex h-64 w-full flex-col justify-between rounded-pui-xl border border-pui-border bg-pui-surface p-5"
    >
      <Badge tone="success">Pro plan</Badge>
      <div>
        <p className="m-0 font-pui-display text-3xl font-bold text-pui-surface-foreground">$24</p>
        <p className="m-0 text-sm text-pui-muted-foreground">per seat, per month</p>
      </div>
    </PixelTrail>
  );
}

function Mini() {
  return (
    <PixelTrail cellSize={14} className="grid h-24 w-56 place-items-center rounded-pui-lg bg-pui-background">
      <span className="font-pui-mono text-sm text-pui-muted-foreground">hover me</span>
    </PixelTrail>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("PixelTrail", props, defaults, "{children}", controls),
  propsTable: propDocs<PixelTrailProps>()([
    { name: "cellSize", type: "number", default: "24", description: "Cell size in px (6..80)." },
    { name: "gap", type: "number", default: "1", description: "Gap between cells in px (0..8)." },
    { name: "color", type: "string", default: '"var(--pui-primary)"', description: "Cell color." },
    { name: "fade", type: "number", default: "0.7", description: "Seconds a lit cell takes to fade out." },
    { name: "shape", type: '"square" | "circle"', default: '"square"', description: "Cell shape." },
  ]),
  a11y: ["The canvas is aria-hidden and pointer-events none; children keep their roles and events."],
  reducedMotion: "No trail: the content renders as is.",
  examples: [
    { title: "Arcade hero", description: "Small round cells with a long fade.", Demo: ArcadeDemo, wide: true },
    { title: "Pricing card", description: "Big cells, quick fade, success tint.", Demo: CardDemo },
  ],
};
export default item;
