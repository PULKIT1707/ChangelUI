import { TimeInput, type TimeInputProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { hourCycle: "12" | "24"; minuteStep: number; invalid: boolean; disabled: boolean };
const defaults: DemoProps = { hourCycle: "12", minuteStep: 5, invalid: false, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "hourCycle", label: "Hour cycle", options: ["12", "24"] },
  { type: "number", prop: "minuteStep", label: "Minute step", min: 1, max: 30, step: 1 },
  { type: "boolean", prop: "invalid", label: "Invalid" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<string | null>("09:30");
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-sm font-medium text-pui-foreground" id="ti-demo-label">
        Daily digest
      </span>
      <TimeInput
        aria-labelledby="ti-demo-label"
        value={value}
        onValueChange={setValue}
        hourCycle={props.hourCycle === "24" ? 24 : 12}
        minuteStep={props.minuteStep}
        invalid={props.invalid}
        disabled={props.disabled}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Value: <code className="font-mono text-pui-foreground">{value ?? "null"}</code>
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <TimeInput defaultValue="14:45" />
    </div>
  );
}

/** A start / end pair for shift or meeting times. */
function RangeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-pui-muted-foreground">
      <TimeInput label="Start" hourCycle={24} defaultValue="08:00" />
      <span aria-hidden="true">→</span>
      <TimeInput label="End" hourCycle={24} defaultValue="16:30" />
    </div>
  );
}

/** Starts empty; type "715p" to fill it. */
function EmptyDemo() {
  return <TimeInput label="Reminder" />;
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [time, setTime] = useState<string | null>("09:30");\n\n<TimeInput\n  label="Daily digest"\n  value={time}\n  onValueChange={setTime}${props.hourCycle === "24" ? "\n  hourCycle={24}" : ""}${props.minuteStep !== 5 ? `\n  minuteStep={${props.minuteStep}}` : ""}${props.invalid ? "\n  invalid" : ""}${props.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<TimeInputProps>()([
    { name: "value", type: "string | null", description: '24-hour "HH:mm"; null while any segment is empty.' },
    { name: "defaultValue", type: "string | null", default: "null", description: "Uncontrolled start." },
    { name: "onValueChange", type: "(value) => void", description: "Fires on every complete change, and with null when a segment is cleared." },
    { name: "hourCycle", type: "12 | 24", default: "12", description: "12 adds an AM/PM segment." },
    { name: "minuteStep", type: "number", default: "5", description: "Minutes per arrow press; typed minutes stay exact." },
    { name: "label", type: "string", default: '"Time"', description: "Accessible name (or pass aria-labelledby)." },
    { name: "name", type: "string", description: "Submits the value through a hidden input." },
    { name: "disabled", type: "boolean", default: "false", description: "Not focusable or editable." },
    { name: "invalid", type: "boolean", default: "false", description: "Danger border and focus glow." },
  ]),
  keyboard: [
    { keys: "0-9", action: 'Type into a segment; it moves on once it is unambiguous ("930" gives 9:30)' },
    { keys: "↑ / ↓", action: "Step hours, minutes (by minuteStep) or flip AM/PM" },
    { keys: "← / →", action: "Move between segments" },
    { keys: "A / P", action: "Set AM or PM" },
    { keys: "Backspace", action: "Clear the segment" },
  ],
  a11y: [
    "A labelled group of spinbuttons with min, max, value and readable value text.",
    "Empty segments are announced as Empty.",
    "Focus on a segment shows as a filled highlight, not just a caret.",
  ],
  reducedMotion: "Digits change in place without the small drop-in.",
  examples: [
    { title: "Time range", description: "Two 24-hour fields.", Demo: RangeDemo },
    { title: "Empty", description: "Type 715p.", Demo: EmptyDemo },
  ],
};

export default item;
