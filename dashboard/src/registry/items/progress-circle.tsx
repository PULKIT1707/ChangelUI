import { ProgressCircle, type ProgressCircleProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  value: number;
  indeterminate: boolean;
  shape: "full" | "half";
  size: "sm" | "md" | "lg";
  tone: NonNullable<ProgressCircleProps["tone"]>;
  caption: string;
};
const defaults: DemoProps = { value: 68, indeterminate: false, shape: "full", size: "lg", tone: "primary", caption: "Uploaded" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "value", label: "Value", min: 0, max: 100, step: 1 },
  { type: "boolean", prop: "indeterminate", label: "Indeterminate" },
  { type: "select", prop: "shape", label: "Shape", options: ["full", "half"] },
  { type: "select", prop: "size", label: "Size", options: ["sm", "md", "lg"] },
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "text", prop: "caption", label: "Caption", maxLength: 20 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <ProgressCircle
      value={props.indeterminate ? null : props.value}
      shape={props.shape}
      size={props.size}
      tone={props.tone}
      caption={props.caption || undefined}
      ariaLabel="Upload progress"
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-center gap-3">
      <ProgressCircle value={72} />
      <ProgressCircle value={40} shape="half" tone="warning" />
    </div>
  );
}

function Upload() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setValue((v) => (v >= 100 ? 0 : Math.min(100, v + 7))), 600);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="flex w-full max-w-sm items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <ProgressCircle value={value} size="md" ariaLabel="Uploading launch-video.mp4" />
      <div className="min-w-0">
        <p className="m-0 truncate text-sm font-medium text-pui-foreground">launch-video.mp4</p>
        <p className="m-0 text-xs text-pui-muted-foreground">{value >= 100 ? "Done. Restarting the demo…" : `${Math.round(1.26 * value)} of 126 MB`}</p>
      </div>
    </div>
  );
}

function Quotas() {
  return (
    <div className="flex flex-wrap items-end gap-6">
      {[
        { label: "Storage", v: 42, tone: "primary" as const, cap: "21 / 50 GB" },
        { label: "Seats", v: 88, tone: "warning" as const, cap: "22 / 25" },
        { label: "API calls", v: 97, tone: "danger" as const, cap: "97k / 100k" },
      ].map((q) => (
        <div key={q.label} className="flex flex-col items-center gap-2">
          <ProgressCircle value={q.v} shape="half" size={120} tone={q.tone} caption={q.cap} ariaLabel={`${q.label} used`} />
          <span className="text-sm font-medium text-pui-foreground">{q.label}</span>
        </div>
      ))}
    </div>
  );
}

function Small() {
  return (
    <div className="flex items-center gap-4">
      <ProgressCircle value={null} size="sm" ariaLabel="Syncing" />
      <ProgressCircle value={35} size="sm" tone="info" ariaLabel="Profile" />
      <ProgressCircle value={100} size="sm" ariaLabel="Backup" />
      <ProgressCircle value={4} max={5} size="md" label={<span className="text-sm font-semibold text-pui-foreground">4/5</span>} ariaLabel="Steps done" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ProgressCircle value={${p.indeterminate ? "null" : p.value}}${p.shape !== "full" ? ` shape="${p.shape}"` : ""}${p.size !== "md" ? ` size="${p.size}"` : ""}${p.tone !== "primary" ? ` tone="${p.tone}"` : ""}${p.caption ? ` caption="${p.caption}"` : ""} ariaLabel="Upload progress" />`,
  propsTable: propDocs<ProgressCircleProps>()([
    { name: "value", type: "number | null", required: true, description: "0 to max; null is indeterminate." },
    { name: "max", type: "number", default: "100", description: "Maximum value." },
    { name: "shape", type: '"full" | "half"', default: '"full"', description: "Ring or half gauge." },
    { name: "size", type: '"sm" | "md" | "lg" | number', default: '"md"', description: "40, 64, 112px, or any px." },
    { name: "thickness", type: "number", description: "Stroke width in px. Default: scales with size." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Arc color." },
    { name: "label", type: "ReactNode", description: "Center content. Default: the percentage." },
    { name: "caption", type: "ReactNode", description: "Small text under the value (md and up)." },
    { name: "showComplete", type: "boolean", default: "true", description: "Swap the number for a check at 100%." },
    { name: "ariaLabel", type: "string", default: '"Progress"', description: "Accessible name." },
  ]),
  a11y: [
    "role=\"progressbar\" with aria-valuenow, aria-valuemax and a readable aria-valuetext (\"42%\", \"Complete\").",
    "Indeterminate drops aria-valuenow, as the ARIA spec asks.",
  ],
  reducedMotion: "The arc jumps to the new value and the indeterminate arc stops spinning.",
  examples: [
    { title: "Live upload", description: "Springs between values and checks off at 100%.", Demo: Upload },
    { title: "Quota gauges", description: "Half gauges with captions and warning tones.", Demo: Quotas },
    { title: "Small and custom labels", description: "Inline sizes, a spinner and a steps label.", Demo: Small },
  ],
};
export default item;
