import { ElasticSlider, type ElasticSliderProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  stretch: number;
  step: number;
  showValue: boolean;
  disabled: boolean;
};
const defaults: DemoProps = { stretch: 24, step: 1, showValue: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "stretch", label: "Stretch (px)", min: 0, max: 48, step: 4 },
  { type: "number", prop: "step", label: "Step", min: 1, max: 25, step: 1 },
  { type: "boolean", prop: "showValue", label: "Show value" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
function VolumeLow() {
  return (
    <svg {...svg}>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
    </svg>
  );
}
function VolumeHigh() {
  return (
    <svg {...svg}>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}
function SunDim() {
  return (
    <svg {...svg}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5v1M12 18v1M5 12h1M18 12h1" />
    </svg>
  );
}
function SunBright() {
  return (
    <svg {...svg}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState(60);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <span className="text-sm font-medium text-pui-surface-foreground">Volume</span>
      <ElasticSlider
        label="Volume"
        value={value}
        onValueChange={setValue}
        stretch={props.stretch}
        step={props.step}
        showValue={props.showValue}
        disabled={props.disabled}
        startIcon={<VolumeLow />}
        endIcon={<VolumeHigh />}
        formatValue={(v) => `${v}%`}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">Drag past either end and let go.</p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <ElasticSlider label="Volume" defaultValue={60} startIcon={<VolumeLow />} endIcon={<VolumeHigh />} showValue={false} />
    </div>
  );
}
/** Media-style controls with a commit-only log, so you see when the change is final. */
function MediaDemo() {
  const [brightness, setBrightness] = useState(70);
  const [zoom, setZoom] = useState(1);
  const [last, setLast] = useState("Nothing committed yet");
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <ElasticSlider
        label="Brightness"
        value={brightness}
        onValueChange={setBrightness}
        onValueCommit={(v) => setLast(`Brightness saved at ${v}%`)}
        startIcon={<SunDim />}
        endIcon={<SunBright />}
        formatValue={(v) => `${v}%`}
      />
      <ElasticSlider
        label="Zoom"
        value={zoom}
        onValueChange={setZoom}
        onValueCommit={(v) => setLast(`Zoom saved at ${v.toFixed(1)}x`)}
        min={0.5}
        max={3}
        step={0.1}
        startIcon={<span className="text-xs font-semibold">A</span>}
        endIcon={<span className="text-base font-semibold">A</span>}
        formatValue={(v) => `${v.toFixed(1)}x`}
      />
      <p role="status" className="m-0 text-xs text-pui-muted-foreground">
        {last}
      </p>
    </div>
  );
}
/** No icons, a soft limit and a tight stretch: the end still gives a little. */
function BareDemo() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <ElasticSlider label="Opacity" defaultValue={100} stretch={12} formatValue={(v) => `${v}%`} />
      <ElasticSlider label="Threshold" defaultValue={0} stretch={40} step={5} />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<ElasticSlider\n  label="Volume"\n  value={volume}\n  onValueChange={setVolume}\n  startIcon={<VolumeLow />}\n  endIcon={<VolumeHigh />}${props.stretch !== 24 ? `\n  stretch={${props.stretch}}` : ""}${props.step !== 1 ? `\n  step={${props.step}}` : ""}${props.showValue ? "" : "\n  showValue={false}"}${props.disabled ? "\n  disabled" : ""}\n  formatValue={(v) => \`\${v}%\`}\n/>`,
  propsTable: propDocs<ElasticSliderProps>()([
    { name: "value", type: "number", description: "Controlled value." },
    { name: "defaultValue", type: "number", default: "min", description: "Uncontrolled starting value." },
    { name: "onValueChange", type: "(value: number) => void", description: "Every change while dragging or keying." },
    { name: "onValueCommit", type: "(value: number) => void", description: "Once per drag release or key press." },
    { name: "min", type: "number", default: "0", description: "Lowest value." },
    { name: "max", type: "number", default: "100", description: "Highest value." },
    { name: "step", type: "number", default: "1", description: "Snapping interval; decimals are kept clean." },
    { name: "startIcon", type: "ReactNode", description: "Before the track; pulled outward past the minimum." },
    { name: "endIcon", type: "ReactNode", description: "After the track; pulled outward past the maximum." },
    { name: "label", type: "string", default: '"Value"', description: "Accessible name of the slider." },
    { name: "formatValue", type: "(value: number) => string", description: "Readout and aria-valuetext." },
    { name: "showValue", type: "boolean", default: "true", description: "Show the readout after the track." },
    { name: "stretch", type: "number", default: "24", description: "Largest rubber-band stretch past an end, in px." },
    { name: "disabled", type: "boolean", default: "false", description: "Not focusable, ignores input." },
  ]),
  keyboard: [
    { keys: "Arrow keys", action: "Change by one step; pushing past an end gives a small bump" },
    { keys: "Page Up / Page Down", action: "Change by about a tenth of the range" },
    { keys: "Home / End", action: "Jump to min / max" },
  ],
  a11y: [
    'The track is a role="slider" with aria-valuemin, aria-valuemax, aria-valuenow and a formatted aria-valuetext.',
    "Icons are decorative; the visible readout repeats aria-valuetext, so it is hidden from screen readers.",
  ],
  reducedMotion: "No stretch or bump: the value stops at the limit and the track keeps its shape.",
  examples: [
    { title: "Media controls", description: "Brightness and a decimal zoom, with a status line that only updates on commit.", Demo: MediaDemo },
    { title: "Bare tracks", description: "No icons, different stretch limits and a stepped threshold.", Demo: BareDemo },
  ],
};
export default item;
