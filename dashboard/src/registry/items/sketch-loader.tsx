import { Button, SketchLoader, type SketchLoaderProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { mode: string; value: number; shape: string; size: number; duration: number };
const defaults: DemoProps = { mode: "determinate", value: 0.55, shape: "scribble", size: 120, duration: 2.4 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "mode", label: "Mode", options: ["determinate", "indeterminate"] },
  { type: "number", prop: "value", label: "Value", min: 0, max: 1, step: 0.05 },
  { type: "select", prop: "shape", label: "Shape", options: ["scribble", "spiral", "star"] },
  { type: "number", prop: "size", label: "Size (px)", min: 48, max: 200, step: 8 },
  { type: "number", prop: "duration", label: "Loop (s)", min: 1, max: 6, step: 0.2 },
];

const STAGES = ["Reading your files", "Drafting the summary", "Checking numbers", "Polishing"];

function Preview({ props }: { props: DemoProps }) {
  return (
    <SketchLoader
      label="Generating report"
      stages={STAGES}
      value={props.mode === "determinate" ? props.value : undefined}
      shape={props.shape as SketchLoaderProps["shape"]}
      size={props.size}
      duration={props.duration}
    />
  );
}

function Mini() {
  return <SketchLoader aria-hidden="true" size={72} shape="spiral" />;
}

/** Export job that runs from 0 to done. */
function ExportDemo() {
  const [value, setValue] = useState<number | null>(null);
  useEffect(() => {
    if (value === null || value >= 1) return;
    const t = window.setTimeout(() => setValue((v) => Math.min(1, (v ?? 0) + 0.07)), 260);
    return () => window.clearTimeout(t);
  }, [value]);
  return (
    <div className="flex flex-col items-center gap-4">
      <SketchLoader label="Exporting video" shape="star" size={96} value={value ?? 0} stages={["Encoding frames", "Mixing audio", "Packaging"]} />
      <Button size="sm" variant="outline" onClick={() => setValue(0)} disabled={value !== null && value < 1}>
        {value !== null && value >= 1 ? "Export again" : "Start export"}
      </Button>
    </div>
  );
}

/** Indeterminate wait inside an empty panel. */
function PanelDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2 rounded-pui-xl border border-dashed border-pui-border bg-pui-surface px-6 py-8">
      <SketchLoader label="Designing layouts" shape="spiral" size={80} stages={["Sketching ideas", "Trying layouts", "Picking colors"]} />
      <p className="m-0 text-center text-xs text-pui-muted-foreground">This usually takes about 20 seconds.</p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<SketchLoader\n  label="Generating report"\n  stages={["Reading your files", "Drafting the summary", "Checking numbers", "Polishing"]}${props.mode === "determinate" ? `\n  value={${props.value}}` : ""}${props.shape !== "scribble" ? `\n  shape="${props.shape}"` : ""}${props.size !== 96 ? `\n  size={${props.size}}` : ""}\n/>`,
  propsTable: propDocs<SketchLoaderProps>()([
    { name: "value", type: "number", description: "0 to 1. Leave undefined for an indeterminate draw-and-erase loop." },
    { name: "stages", type: "string[]", description: "Stage labels; the current one is shown and announced." },
    { name: "stage", type: "number", description: "Current stage index; default derived from value or cycled." },
    { name: "label", type: "string", default: '"Working"', description: "Accessible name of the progress bar." },
    { name: "shape", type: '"scribble" | "spiral" | "star"', default: '"scribble"', description: "What gets sketched." },
    { name: "size", type: "number", default: "96", description: "Drawing size in px." },
    { name: "duration", type: "number", default: "2.4", description: "Seconds per loop when indeterminate." },
  ]),
  a11y: [
    'role="progressbar" with aria-valuenow when determinate and aria-valuetext naming the stage.',
    "Stage changes are announced through a polite live region next to the drawing.",
  ],
  reducedMotion: "The line shows its progress (or fully drawn) without the loop; stages swap without movement.",
  examples: [
    { title: "Export", description: "Determinate progress with stages and a completion color.", Demo: ExportDemo },
    { title: "Waiting panel", description: "Indeterminate loop cycling stage labels.", Demo: PanelDemo },
  ],
};
export default item;
