import { Badge, Button, LetterGlitch, type LetterGlitchProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { fontSize: number; rate: number; mask: NonNullable<LetterGlitchProps["mask"]> };
const defaults: DemoProps = { fontSize: 16, rate: 0.25, mask: "radial" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "fontSize", label: "Glyph size", min: 10, max: 32, step: 1 },
  { type: "number", prop: "rate", label: "Change rate", min: 0, max: 1, step: 0.05 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <LetterGlitch {...props} />
      <Badge tone="primary" className="relative">
        Decoder
      </Badge>
      <h2 className="relative m-0 rounded-pui-md bg-pui-background/80 px-3 font-pui-display text-3xl font-bold tracking-tight text-pui-foreground sm:text-4xl">
        Crack the cipher
      </h2>
      <p className="relative m-0 max-w-sm rounded-pui-md bg-pui-background/80 px-2 text-sm text-pui-muted-foreground">
        A wall of glyphs that never settles, for security, dev tools and CTF pages.
      </p>
    </div>
  );
}

function DarkConsoleDemo() {
  return (
    <div className="dark relative isolate flex h-72 w-full items-end overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background p-6">
      <LetterGlitch
        fontSize={13}
        rate={0.5}
        characters="01"
        colors={["var(--pui-success)", "var(--pui-chart-2)"]}
        mask="fade-bottom"
      />
      <div className="relative flex flex-col items-start gap-3">
        <p className="m-0 font-pui-mono text-xs tracking-widest text-pui-muted-foreground uppercase">Breach drill</p>
        <p className="m-0 font-pui-display text-2xl font-semibold text-pui-foreground">Red team week starts Monday</p>
        <Button size="sm">Register</Button>
      </div>
    </div>
  );
}

function CalmDemo() {
  return (
    <div className="relative isolate grid h-64 w-full place-items-center overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface">
      <LetterGlitch fontSize={24} rate={0.06} colors={["var(--pui-muted-foreground)"]} mask="fade-y" />
      <p className="relative m-0 max-w-xs rounded-pui-md bg-pui-surface/85 px-3 py-1 text-center text-lg font-semibold text-pui-surface-foreground">
        Large glyphs, slow rate, one muted colour.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-24 w-56 overflow-hidden rounded-pui-lg bg-pui-background">
      <LetterGlitch fontSize={12} />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("LetterGlitch", props, defaults, undefined, controls),
  propsTable: propDocs<LetterGlitchProps>()([
    { name: "fontSize", type: "number", default: "16", description: "Glyph size in px (8..40)." },
    { name: "characters", type: "string", default: "letters, digits, symbols", description: "Characters to draw from." },
    { name: "colors", type: "string[]", default: "primary, chart-2, chart-3", description: "Up to 5 glyph colors." },
    { name: "rate", type: "number", default: "0.25", description: "Share of glyphs that change per second (0..1)." },
    { name: "seed", type: "number", default: "7", description: "Seed for the first frame." },
    { name: "mask", type: "PatternMask", default: '"radial"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden.", "Pointer-events none, so content above keeps its events."],
  reducedMotion: "One static, seeded frame with no flicker.",
  examples: [
    { title: "Binary console", description: "0 and 1 only, success tint, faster rate.", Demo: DarkConsoleDemo, wide: true },
    { title: "Calm texture", description: "Big glyphs, slow rate, muted.", Demo: CalmDemo },
  ],
};
export default item;
