import { CrtScreen, type CrtScreenProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  on: boolean;
  tint: NonNullable<CrtScreenProps["tint"]>;
  scanlines: number;
  flicker: boolean;
  glow: boolean;
  vignette: boolean;
};
const defaults: DemoProps = { on: true, tint: "green", scanlines: 0.35, flicker: true, glow: true, vignette: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "boolean", prop: "on", label: "Power" },
  { type: "select", prop: "tint", label: "Tint", options: ["none", "green", "amber", "blue"] },
  { type: "number", prop: "scanlines", label: "Scanlines", min: 0, max: 1, step: 0.05 },
  { type: "boolean", prop: "flicker", label: "Flicker" },
  { type: "boolean", prop: "glow", label: "Glow" },
  { type: "boolean", prop: "vignette", label: "Vignette" },
];
function Terminal() {
  return (
    <div className="flex flex-col gap-1 p-6 font-mono text-sm">
      <p className="m-0">BOOT SEQUENCE OK</p>
      <p className="m-0">MEMORY 640K ........ PASS</p>
      <p className="m-0">LOADING ARCADE.EXE</p>
      <p className="m-0 mt-3 text-2xl font-bold tracking-widest">HIGH SCORE 012 450</p>
      <p className="m-0 mt-3">
        &gt; PRESS START<span className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-current" />
      </p>
    </div>
  );
}
function Preview({ props }: { props: DemoProps }) {
  return (
    <CrtScreen {...props} className="h-72 w-full max-w-lg">
      <Terminal />
    </CrtScreen>
  );
}
function Mini() {
  return (
    <CrtScreen tint="amber" flicker={false} bootOnMount={false} className="h-24 w-40 border-[6px]">
      <p className="m-0 p-3 font-mono text-xs">READY_</p>
    </CrtScreen>
  );
}
function PowerDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-col items-center gap-3">
      <CrtScreen on={on} tint="amber" className="h-48 w-80">
        <div className="grid h-full place-items-center font-mono text-lg tracking-widest">CHANNEL 03</div>
      </CrtScreen>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        className="h-9 cursor-pointer rounded-pui-full border border-pui-border bg-pui-surface px-4 text-sm font-medium text-pui-foreground hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        {on ? "Turn off" : "Turn on"}
      </button>
    </div>
  );
}
function ImageDemo() {
  return (
    <CrtScreen tint="none" scanlines={0.5} className="h-48 w-full max-w-sm">
      <div className="grid h-full place-items-center bg-[linear-gradient(135deg,var(--pui-chart-1),var(--pui-chart-5))] text-center">
        <p className="m-0 text-xl font-bold text-white">Retro launch trailer</p>
      </div>
    </CrtScreen>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `${toJsx<Record<string, unknown>>("CrtScreen", { ...props }, { on: true, tint: "none", scanlines: 0.35, flicker: true, glow: true, vignette: true }, undefined, controls as ControlSpec<Record<string, unknown>>[]).replace(/ ?\/>$/, ">")}\n  <p className="p-6 font-mono">PRESS START</p>\n</CrtScreen>`,
  propsTable: propDocs<CrtScreenProps>()([
    { name: "on", type: "boolean", default: "true", description: "Power state; off collapses the picture to a line, then a dot." },
    { name: "tint", type: '"none" | "green" | "amber" | "blue"', default: '"none"', description: "Phosphor tint over your content." },
    { name: "scanlines", type: "number", default: "0.35", description: "Scanline strength (0..1)." },
    { name: "flicker", type: "boolean", default: "true", description: "Subtle brightness flicker." },
    { name: "glow", type: "boolean", default: "true", description: "Phosphor glow around text." },
    { name: "vignette", type: "boolean", default: "true", description: "Dark vignette toward the corners." },
    { name: "bootOnMount", type: "boolean", default: "true", description: "Play the power-on sweep on first mount." },
  ]),
  a11y: [
    "Content stays real, selectable text; scanlines, tint, vignette and glare are aria-hidden overlays that let the pointer through.",
    "When off, the picture is hidden from assistive tech and a 'Screen off' note is read instead.",
  ],
  reducedMotion: "No flicker and no power sweep; the screen switches on and off instantly.",
  examples: [
    { title: "Power switch", description: "Turn the set off and on again.", Demo: PowerDemo },
    { title: "Over any content", description: "No tint, heavier scanlines over a gradient.", Demo: ImageDemo },
  ],
};
export default item;
