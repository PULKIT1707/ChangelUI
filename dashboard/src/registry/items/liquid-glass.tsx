import { Button, LiquidGlass, type LiquidGlassProps } from "changelui";
import type { ReactNode } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { refraction: number; blur: number; tint: number; glare: boolean; lift: boolean };
const defaults: DemoProps = { refraction: 0.5, blur: 10, tint: 0.35, glare: true, lift: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "refraction", label: "Refraction", min: 0, max: 1, step: 0.1 },
  { type: "number", prop: "blur", label: "Blur (px)", min: 0, max: 24, step: 1 },
  { type: "number", prop: "tint", label: "Tint", min: 0, max: 0.9, step: 0.05 },
  { type: "boolean", prop: "glare", label: "Glare" },
  { type: "boolean", prop: "lift", label: "Lift on hover" },
];
const art = (index: number, seed: number) => {
  const scene = SCENES[index % SCENES.length] ?? SCENES[0];
  return scene ? landscape(scene, seed, 1200, 800) : "";
};
function Backdrop({ index, seed, className, children }: { index: number; seed: number; className?: string; children: ReactNode }) {
  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-pui-xl bg-cover bg-center ${className ?? ""}`}
      style={{ backgroundImage: `url("${art(index, seed)}")` }}
    >
      {children}
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <Backdrop index={0} seed={3} className="min-h-80 max-w-2xl p-8">
      <LiquidGlass {...props} className="w-full max-w-sm p-5">
        <p className="m-0 text-xs font-medium uppercase tracking-wide text-pui-muted-foreground">Now playing</p>
        <p className="m-0 mt-1 text-lg font-semibold">Dawn ridge, side A</p>
        <p className="m-0 text-sm text-pui-muted-foreground">Field recordings · 4:12</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-pui-full bg-[color-mix(in_oklab,var(--pui-foreground)_15%,transparent)]">
          <div className="h-full w-2/5 rounded-pui-full bg-pui-foreground" />
        </div>
      </LiquidGlass>
    </Backdrop>
  );
}
function Mini() {
  return (
    <Backdrop index={4} seed={2} className="h-28 w-48 p-4">
      <LiquidGlass lift={false} className="px-4 py-2 text-sm font-medium">
        Liquid glass
      </LiquidGlass>
    </Backdrop>
  );
}
/** A floating toolbar over a photo, where flat panels usually lose contrast. */
function ToolbarDemo() {
  return (
    <Backdrop index={3} seed={5} className="min-h-72 items-end p-6">
      <LiquidGlass className="flex items-center gap-2 rounded-pui-full p-1.5" tint={0.45}>
        {["Crop", "Adjust", "Filters"].map((label) => (
          <Button key={label} size="sm" variant="ghost" tone="neutral" className="rounded-pui-full">
            {label}
          </Button>
        ))}
        <Button size="sm" className="rounded-pui-full">
          Export
        </Button>
      </LiquidGlass>
    </Backdrop>
  );
}
/** Same card at three tints: more tint, more legibility, less see-through. */
function TintDemo() {
  return (
    <Backdrop index={2} seed={8} className="min-h-64 flex-wrap gap-4 p-6">
      {[0.15, 0.4, 0.7].map((tint) => (
        <LiquidGlass key={tint} tint={tint} className="w-40 p-4">
          <p className="m-0 text-2xl font-semibold tabular-nums">{Math.round(tint * 100)}%</p>
          <p className="m-0 text-xs text-pui-muted-foreground">tint</p>
        </LiquidGlass>
      ))}
    </Backdrop>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => toJsx("LiquidGlass", props, defaults, "...", controls),
  propsTable: propDocs<LiquidGlassProps>()([
    { name: "refraction", type: "number", default: "0.5", description: "How much the backdrop bends (0-1). Chromium only; other browsers get frosted glass." },
    { name: "blur", type: "number", default: "10", description: "Backdrop blur in px." },
    { name: "tint", type: "number", default: "0.35", description: "Background-colored tint (0-1) that keeps text readable in light and dark." },
    { name: "glare", type: "boolean", default: "true", description: "Specular rim and sheen that follow the pointer." },
    { name: "lift", type: "boolean", default: "true", description: "Rise slightly on hover." },
  ]),
  a11y: [
    "The refraction filter, rim and sheen are aria-hidden layers; children keep their roles and focus order.",
    "Raise `tint` over busy or high-contrast images so text keeps a readable contrast.",
  ],
  reducedMotion: "No hover lift, and the rim stays fixed instead of following the pointer.",
  examples: [
    { title: "Floating toolbar", description: "A pill toolbar over a night photo, a common place where flat panels lose contrast.", Demo: ToolbarDemo },
    { title: "Tint levels", description: "The same glass at 15, 40 and 70 percent tint.", Demo: TintDemo },
  ],
};
export default item;
