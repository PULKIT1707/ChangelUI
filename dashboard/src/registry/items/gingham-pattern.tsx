import { GinghamPattern, type GinghamPatternProps } from "changelui";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { variant: NonNullable<GinghamPatternProps["variant"]>; size: number; opacity: number; bias: boolean; drift: boolean };
const defaults: DemoProps = { variant: "gingham", size: 28, opacity: 0.35, bias: false, drift: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Weave", options: ["gingham", "tartan", "windowpane"] },
  { type: "number", prop: "size", label: "Check (px)", min: 6, max: 120, step: 2 },
  { type: "number", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.05 },
  { type: "boolean", prop: "bias", label: "Bias cut (45°)" },
  { type: "boolean", prop: "drift", label: "Drift" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-80 w-full max-w-3xl flex-col items-center justify-center overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background px-6 text-center">
      <GinghamPattern {...props} className="-z-10" />
      <div className="rounded-pui-xl bg-pui-background px-8 py-6 shadow-lg ring-1 ring-pui-border">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-pui-muted-foreground">Sunday market</p>
        <p className="m-0 mt-1 text-3xl font-black tracking-tight text-pui-foreground">Picnic boxes, packed fresh</p>
      </div>
    </div>
  );
}
function Mini() {
  return (
    <div className="relative isolate h-24 w-44 overflow-hidden rounded-pui-lg bg-pui-background">
      <GinghamPattern fadeIn={false} size={16} opacity={0.5} />
    </div>
  );
}
function TartanDemo() {
  return (
    <div className="relative isolate h-48 w-full max-w-md overflow-hidden rounded-pui-2xl bg-pui-background ring-1 ring-pui-border">
      <GinghamPattern className="-z-10" variant="tartan" color="var(--pui-danger)" accent="var(--pui-warning)" size={44} opacity={0.4} />
      <p className="m-0 p-6 text-lg font-semibold text-pui-foreground">Tartan with gold pinstripes</p>
    </div>
  );
}
function NotebookDemo() {
  return (
    <div className="relative isolate w-full max-w-xs overflow-hidden rounded-pui-2xl border border-pui-border bg-pui-surface p-5">
      <GinghamPattern className="-z-10" variant="windowpane" color="var(--pui-info)" accent="var(--pui-info)" size={22} opacity={0.5} />
      <p className="m-0 font-semibold text-pui-foreground">Graph paper</p>
      <p className="m-0 mt-1 text-sm text-pui-muted-foreground">Windowpane lines behind a notes card.</p>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx<Record<string, unknown>>("GinghamPattern", { ...props }, { ...defaults }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<GinghamPatternProps>()([
    { name: "variant", type: '"gingham" | "tartan" | "windowpane"', default: '"gingham"', description: "Weave." },
    { name: "color", type: "string", default: "primary", description: "Main band color." },
    { name: "accent", type: "string", default: "foreground", description: "Pinstripe color (tartan, windowpane)." },
    { name: "size", type: "number", default: "28", description: "One check in px (6 to 200)." },
    { name: "opacity", type: "number", default: "0.35", description: "How strongly the bands show." },
    { name: "bias", type: "boolean", default: "false", description: "Rotate the weave 45 degrees." },
    { name: "drift", type: "boolean", default: "false", description: "Slowly slide the weave." },
    { name: "fadeIn", type: "boolean", default: "true", description: "Fade in on mount." },
  ]),
  a11y: ["Decorative: aria-hidden with pointer-events: none. Keep text on a solid panel for contrast."],
  reducedMotion: "No fade and no drift.",
  examples: [
    { title: "Tartan", description: "Danger red with warning-gold pinstripes.", Demo: TartanDemo },
    { title: "Windowpane", description: "Thin lines, like graph paper.", Demo: NotebookDemo },
  ],
};
export default item;
