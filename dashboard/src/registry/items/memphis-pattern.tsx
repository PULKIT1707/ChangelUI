import { MemphisPattern, type MemphisPatternProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { density: number; scale: number; strokeWidth: number; seed: number; float: boolean; opacity: number; mask: "none" | "radial" | "fade-x" | "fade-y" | "fade-bottom" };
const defaults: DemoProps = { density: 10, scale: 1, strokeWidth: 5, seed: 7, float: true, opacity: 0.9, mask: "none" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "density", label: "Density", min: 4, max: 24, step: 1 },
  { type: "number", prop: "scale", label: "Shape scale", min: 0.4, max: 2.5, step: 0.1 },
  { type: "number", prop: "strokeWidth", label: "Stroke", min: 1, max: 12, step: 1 },
  { type: "number", prop: "seed", label: "Seed", min: 1, max: 99, step: 1 },
  { type: "boolean", prop: "float", label: "Float" },
  { type: "number", prop: "opacity", label: "Opacity", min: 0.1, max: 1, step: 0.05 },
  { type: "select", prop: "mask", label: "Mask", options: ["none", "radial", "fade-x", "fade-y", "fade-bottom"] },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center gap-3 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <MemphisPattern {...props} className="-z-10" />
      <div className="rounded-pui-2xl border-2 border-pui-foreground bg-pui-background px-8 py-6 shadow-[6px_6px_0_var(--pui-foreground)]">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-pui-muted-foreground">Kids' art club</p>
        <p className="m-0 mt-1 text-3xl font-black tracking-tight text-pui-foreground">Saturdays at 10</p>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg bg-pui-background">
      <MemphisPattern density={8} float={false} />
    </div>
  );
}
function SoftDemo() {
  return (
    <div className="relative isolate w-full max-w-md overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <MemphisPattern className="-z-10" opacity={0.25} density={14} mask="fade-x" shapes={["ring", "dot", "squiggle"]} />
      <p className="m-0 text-lg font-semibold text-pui-foreground">Quiet version</p>
      <p className="m-0 mt-1 text-sm text-pui-muted-foreground">Low opacity, three shapes and a side fade, safe behind body text.</p>
    </div>
  );
}
function MonoDemo() {
  return (
    <div className="relative isolate grid h-48 w-full max-w-md place-items-center overflow-hidden rounded-pui-xl bg-pui-foreground">
      <MemphisPattern className="-z-10" colors={["var(--pui-background)"]} opacity={0.35} strokeWidth={4} seed={21} />
      <span className="text-2xl font-black text-pui-background">One color</span>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("MemphisPattern", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<MemphisPatternProps>()([
    { name: "colors", type: "readonly string[]", default: "five chart tokens", description: "Shape colors, one picked per shape." },
    { name: "shapes", type: "readonly MemphisShape[]", default: "all eight", description: "squiggle, triangle, ring, dot, zigzag, half, cross, bar." },
    { name: "density", type: "number", default: "10", description: "Grid cells across (4 to 24)." },
    { name: "scale", type: "number", default: "1", description: "Shape size multiplier." },
    { name: "strokeWidth", type: "number", default: "5", description: "Stroke width in pattern px." },
    { name: "seed", type: "number", default: "7", description: "Layout seed; the same seed renders the same on server and client." },
    { name: "float", type: "boolean", default: "true", description: "Shapes bob and turn a little." },
    { name: "opacity", type: "number", default: "0.9", description: "Overall opacity of the shapes." },
    { name: "mask", type: '"none" | "radial" | "fade-x" | "fade-y" | "fade-bottom"', default: '"none"', description: "Edge mask." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. Lower opacity behind body text, or put text on a solid card as in the preview."],
  reducedMotion: "The shapes hold still.",
  examples: [
    { title: "Quiet", description: "Three shapes at low opacity.", Demo: SoftDemo },
    { title: "One color", description: "Light shapes on a dark panel.", Demo: MonoDemo },
  ],
};
export default item;
