import { CandyStripes, type CandyStripesProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { color: string; opacity: number; width: number; angle: number; speed: number; reverse: boolean; paused: boolean; gloss: boolean };
const defaults: DemoProps = { color: "primary", opacity: 0.18, width: 12, angle: 45, speed: 1, reverse: false, paused: false, gloss: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "color", label: "Color", options: ["primary", "warning", "danger", "success", "chart-2", "foreground"] },
  { type: "number", prop: "opacity", label: "Strength", min: 0.05, max: 0.6, step: 0.01 },
  { type: "number", prop: "width", label: "Stripe width (px)", min: 4, max: 40, step: 1 },
  { type: "number", prop: "angle", label: "Angle (°)", min: 0, max: 180, step: 5 },
  { type: "number", prop: "speed", label: "Seconds per repeat", min: 0.3, max: 4, step: 0.1 },
  { type: "boolean", prop: "reverse", label: "Reverse" },
  { type: "boolean", prop: "paused", label: "Paused" },
  { type: "boolean", prop: "gloss", label: "Gloss" },
];
const tokenOf = (c: string) => `var(--pui-${c})`;

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="relative isolate flex h-72 w-full max-w-2xl flex-col items-center justify-center gap-2 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background text-center">
      <CandyStripes
        color={tokenOf(props.color)}
        opacity={props.opacity}
        width={props.width}
        angle={props.angle}
        speed={props.speed}
        reverse={props.reverse}
        paused={props.paused}
        gloss={props.gloss}
      />
      <h3 className="relative m-0 text-3xl font-semibold tracking-tight text-pui-foreground">Rebuilding your index</h3>
      <p className="relative m-0 rounded-pui-full bg-pui-surface/85 px-3 py-1 text-sm text-pui-muted-foreground">Search results may be stale for a few minutes.</p>
    </div>
  );
}

function Mini() {
  return (
    <div className="relative isolate h-20 w-36 overflow-hidden rounded-pui-lg border border-pui-border">
      <CandyStripes opacity={0.25} />
    </div>
  );
}

/** Upload rows: stripes while a file is processing, still once it is done. */
function UploadDemo() {
  const rows = [
    { name: "keynote-final.mov", pct: 64, done: false },
    { name: "speaker-notes.pdf", pct: 100, done: true },
  ];
  return (
    <ul className="m-0 flex w-full max-w-md list-none flex-col gap-3 p-0">
      {rows.map((r) => (
        <li key={r.name} className="flex flex-col gap-1.5 rounded-pui-lg border border-pui-border bg-pui-surface p-3">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-pui-foreground">{r.name}</span>
            <span className="tabular-nums text-pui-muted-foreground">{r.done ? "Done" : `Processing ${r.pct}%`}</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${r.name} progress`}
            aria-valuenow={r.pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 overflow-hidden rounded-pui-full bg-pui-muted"
          >
            <div className={`relative h-full rounded-pui-full ${r.done ? "bg-pui-success" : "bg-pui-primary"}`} style={{ width: `${r.pct}%` }}>
              <CandyStripes color="white" opacity={0.28} width={7} speed={0.8} paused={r.done} gloss />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Drop zone that starts moving when a file is dragged over it. */
function DropDemo() {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragEnter={() => setOver(true)}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
      }}
      onDragOver={(e) => e.preventDefault()}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      className="relative isolate flex h-36 w-full max-w-md items-center justify-center overflow-hidden rounded-pui-xl border-2 border-dashed border-pui-border bg-pui-surface text-sm text-pui-muted-foreground"
    >
      <CandyStripes color="var(--pui-primary)" opacity={over ? 0.16 : 0.06} width={16} paused={!over} />
      <span className="relative">{over ? "Release to upload" : "Drag files here (hover to preview)"}</span>
    </div>
  );
}

/** Maintenance banner in the warning tone. */
function BannerDemo() {
  return (
    <div className="relative isolate w-full max-w-xl overflow-hidden rounded-pui-lg border border-pui-warning/40 bg-pui-warning/10 px-4 py-3 text-sm text-pui-foreground">
      <CandyStripes color="var(--pui-warning)" opacity={0.14} width={18} speed={2.4} mask="fade-x" />
      <p className="relative m-0">
        <strong className="font-semibold">Scheduled maintenance</strong> · Billing is read-only until 02:00 UTC.
      </p>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<CandyStripes color="${tokenOf(p.color)}"${p.opacity !== 0.18 ? ` opacity={${p.opacity}}` : ""}${p.width !== 12 ? ` width={${p.width}}` : ""}${p.angle !== 45 ? ` angle={${p.angle}}` : ""}${p.speed !== 1 ? ` speed={${p.speed}}` : ""}${p.reverse ? " reverse" : ""}${p.paused ? " paused" : ""}${p.gloss ? " gloss" : ""} />`,
  propsTable: propDocs<CandyStripesProps>()([
    { name: "color", type: "string", default: '"var(--pui-primary)"', description: "Stripe color; any CSS color or token." },
    { name: "opacity", type: "number", default: "0.18", description: "Stripe strength, 0-1." },
    { name: "width", type: "number", default: "12", description: "Stripe width in px; the gap matches." },
    { name: "angle", type: "number", default: "45", description: "Gradient angle in degrees." },
    { name: "speed", type: "number", default: "1", description: "Seconds to travel one repeat (seamless loop)." },
    { name: "reverse", type: "boolean", default: "false", description: "Travel the other way." },
    { name: "paused", type: "boolean", default: "false", description: "Hold still, e.g. once a job finishes." },
    { name: "gloss", type: "boolean", default: "false", description: "Soft top highlight for progress bars." },
    { name: "mask", type: "PatternMask", default: '"none"', description: "Edge mask." },
  ]),
  a11y: ["Decorative and aria-hidden. Pair it with real status text or a progressbar; motion alone is not a status."],
  reducedMotion: "The stripes hold still.",
  examples: [
    { title: "Upload progress", description: "Glossy stripes while processing, still when done.", Demo: UploadDemo },
    { title: "Drop zone", description: "Stripes start moving while a file hovers.", Demo: DropDemo },
    { title: "Maintenance banner", description: "Slow warning stripes faded at the edges.", Demo: BannerDemo },
  ],
};
export default item;
