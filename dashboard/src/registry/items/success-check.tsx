import { SuccessCheck, type SuccessCheckProps, type SuccessCheckStatus } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { status: SuccessCheckStatus; size: number; burst: boolean; title: string; description: string };
const defaults: DemoProps = { status: "success", size: 72, burst: true, title: "Payment sent", description: "We emailed a receipt to you." };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "status", label: "Status", options: ["success", "error", "warning", "info", "loading"] },
  { type: "number", prop: "size", label: "Size (px)", min: 24, max: 160, step: 4 },
  { type: "boolean", prop: "burst", label: "Burst" },
  { type: "text", prop: "title", label: "Title", maxLength: 40 },
  { type: "text", prop: "description", label: "Description", maxLength: 80 },
];
function Preview({ props }: { props: DemoProps }) {
  return <SuccessCheck {...props} title={props.title || undefined} description={props.description || undefined} />;
}
function Mini() {
  return <SuccessCheck size={48} burst={false} />;
}
function FlowDemo() {
  const [status, setStatus] = useState<SuccessCheckStatus>("info");
  const run = () => {
    setStatus("loading");
    setTimeout(() => setStatus(Math.random() > 0.3 ? "success" : "error"), 1200);
  };
  const copy = {
    info: ["Ready to upload", "3 files, 12.4 MB"],
    loading: ["Uploading…", "Hang tight"],
    success: ["Upload complete", "Your files are live"],
    error: ["Upload failed", "Check your connection and try again"],
    warning: ["", ""],
  } as const;
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-6">
      <SuccessCheck status={status} size={56} title={copy[status][0]} description={copy[status][1]} />
      <button
        type="button"
        onClick={run}
        disabled={status === "loading"}
        className="h-9 cursor-pointer rounded-pui-md border border-pui-border bg-pui-background px-4 text-sm font-medium text-pui-foreground hover:bg-pui-muted disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        {status === "success" || status === "error" ? "Upload again" : "Upload"}
      </button>
    </div>
  );
}
function RowDemo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      {(["success", "error", "warning", "info"] as const).map((s) => (
        <SuccessCheck key={s} status={s} size={44} burst={false} title={s[0]!.toUpperCase() + s.slice(1)} />
      ))}
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    toJsx<Record<string, unknown>>("SuccessCheck", { ...props }, { status: "success", size: 64, burst: true, title: "", description: "" }, undefined, controls as ControlSpec<Record<string, unknown>>[]),
  propsTable: propDocs<SuccessCheckProps>()([
    { name: "status", type: '"success" | "error" | "warning" | "info" | "loading"', default: '"success"', description: "Result to draw; changing it replays the drawing." },
    { name: "size", type: "number", default: "64", description: "Icon size in px." },
    { name: "label", type: "string", default: "per status", description: "Text announced in the polite status region." },
    { name: "title", type: "ReactNode", description: "Short heading under the icon." },
    { name: "description", type: "ReactNode", description: "Supporting line under the title." },
    { name: "burst", type: "boolean", default: "true", description: "Particle burst when a success check finishes." },
    { name: "delay", type: "number", default: "0", description: "Seconds before the drawing starts." },
    { name: "children", type: "ReactNode", description: "Rendered under the text, for example a follow-up action." },
  ]),
  a11y: ["The icon is aria-hidden; a role=status region announces the label each time the status changes.", "Colors come from the tone tokens, and each status has a distinct glyph, so color is never the only cue."],
  reducedMotion: "The final icon shows at once, the loading arc does not spin and there is no burst.",
  examples: [
    { title: "Upload flow", description: "Loading, then success or error from the same component.", Demo: FlowDemo },
    { title: "Every status", description: "Distinct glyphs, not just colors.", Demo: RowDemo },
  ],
};
export default item;
