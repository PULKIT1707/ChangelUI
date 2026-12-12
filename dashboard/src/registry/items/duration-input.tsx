import { DurationInput, durationToText, type DurationInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  label: string;
  defaultUnit: NonNullable<DurationInputProps["defaultUnit"]>;
  maxHours: number;
  presets: boolean;
  disabled: boolean;
};
const defaults: DemoProps = { label: "Request timeout", defaultUnit: "m", maxHours: 24, presets: true, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Label", maxLength: 30 },
  { type: "select", prop: "defaultUnit", label: "Bare number unit", options: ["s", "m", "h", "d"] },
  { type: "number", prop: "maxHours", label: "Max (hours)", min: 1, max: 168, step: 1 },
  { type: "boolean", prop: "presets", label: "Presets" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<number | null>(5400);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <DurationInput
        label={props.label}
        defaultUnit={props.defaultUnit}
        max={props.maxHours * 3600}
        presets={props.presets ? [900, 1800, 3600, 7200] : undefined}
        disabled={props.disabled}
        value={value}
        onValueChange={setValue}
      />
      <p className="m-0 font-mono text-xs text-pui-muted-foreground">value: {value == null ? "null" : `${value} seconds`}</p>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <DurationInput defaultValue={5400} />
    </div>
  );
}
/** Task estimate in a tracker: bare numbers mean hours, up to a week. */
function EstimateDemo() {
  const [v, setV] = useState<number | null>(null);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <DurationInput label="Estimate" defaultUnit="h" max={7 * 86400} placeholder="e.g. 3 or 1d 4h" value={v} onValueChange={setV} />
      <p className="m-0 text-xs text-pui-muted-foreground">{v ? `About ${(v / 3600 / 8).toFixed(1)} working days` : "Bare numbers are hours."}</p>
    </div>
  );
}
/** Video trim with clock-style input and seconds. */
function ClipDemo() {
  return <DurationInput label="Clip length" defaultUnit="s" min={5} max={600} defaultValue={95} presets={[15, 30, 60]} placeholder="e.g. 1:35 or 95s" />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [timeout, setTimeout] = useState<number | null>(5400); // seconds\n\n<DurationInput\n  label="${props.label}"${props.defaultUnit !== "m" ? `\n  defaultUnit="${props.defaultUnit}"` : ""}\n  max={${props.maxHours} * 3600}${props.presets ? "\n  presets={[900, 1800, 3600, 7200]}" : ""}\n  value={timeout}\n  onValueChange={setTimeout}\n/>\n\n// ${durationToText(5400, "long")}`,
  propsTable: propDocs<DurationInputProps>()([
    { name: "value", type: "number | null", description: "Controlled seconds; null when empty or invalid." },
    { name: "defaultValue", type: "number | null", default: "null", description: "Initial seconds." },
    { name: "onValueChange", type: "(seconds: number | null) => void", description: "Called as the parsed value changes." },
    { name: "min", type: "number", default: "0", description: "Seconds." },
    { name: "max", type: "number", description: "Seconds." },
    { name: "defaultUnit", type: '"w" | "d" | "h" | "m" | "s"', default: '"m"', description: "Unit for bare numbers." },
    { name: "presets", type: "number[]", description: "One-tap values in seconds." },
    { name: "label", type: "ReactNode", default: '"Duration"', description: "Field label." },
    { name: "placeholder", type: "string", default: '"e.g. 1h 30m"', description: "Placeholder." },
    { name: "name", type: "string", description: "Passed to the input." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the field and presets." },
  ]),
  keyboard: [
    { keys: "↑ / ↓", action: "Step by the smallest unit you typed" },
    { keys: "Shift + ↑ / ↓", action: "Step by ten of that unit" },
    { keys: "Enter", action: "Tidy the text to the short form" },
  ],
  a11y: [
    "The field is a labelled spinbutton whose aria-valuetext reads the long form, e.g. 1 hour 30 minutes.",
    "The preview and errors are a polite live line referenced by aria-describedby.",
    "Presets are toggle buttons with aria-pressed.",
  ],
  reducedMotion: "The preview line swaps without sliding.",
  examples: [
    { title: "Task estimate", description: "Bare numbers mean hours.", Demo: EstimateDemo },
    { title: "Clip length", description: "Clock format and seconds.", Demo: ClipDemo },
  ],
};
export default item;
