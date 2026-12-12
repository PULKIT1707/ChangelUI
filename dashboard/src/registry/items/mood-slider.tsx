import { MoodSlider, type MoodSliderProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { label: string; value: number; faceSize: number; disabled: boolean };
const defaults: DemoProps = { label: "How was your delivery?", value: 3, faceSize: 112, disabled: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "label", label: "Question", maxLength: 60 },
  { type: "number", prop: "value", label: "Value", min: 0, max: 4, step: 1 },
  { type: "number", prop: "faceSize", label: "Face size (px)", min: 64, max: 160, step: 8 },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];
function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-md flex-col items-center rounded-pui-xl border border-pui-border bg-pui-surface px-6 py-8 shadow-pui-sm">
      <MoodSlider key={props.value} label={props.label} defaultValue={props.value} faceSize={props.faceSize} disabled={props.disabled} />
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-44 scale-75">
      <MoodSlider label="" defaultValue={4} faceSize={56} />
    </div>
  );
}
/** End-of-chat CSAT card that thanks the customer differently by mood. */
function SupportDemo() {
  const [value, setValue] = React.useState(2);
  const replies = ["Sorry about that. A lead will reach out today.", "Thanks, we'll look into what went wrong.", "Thanks for the feedback.", "Glad we could help!", "That made our day!"];
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="flex w-full max-w-sm flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-6"
    >
      <MoodSlider label="Rate this conversation" name="csat" value={value} onValueChange={setValue} faceSize={88} />
      <p className="m-0 text-center text-sm text-pui-muted-foreground" aria-live="polite">
        {replies[value]}
      </p>
      <button type="submit" className="rounded-pui-md bg-pui-primary px-4 py-2 text-sm font-medium text-pui-primary-foreground">
        Send rating
      </button>
    </form>
  );
}
/** Three-step pulse check for a team retro. */
function PulseDemo() {
  return (
    <div className="flex w-full flex-wrap justify-center gap-6">
      <MoodSlider label="Workload" labels={["Drowning", "Busy", "Balanced", "Light", "Bored"]} defaultValue={1} faceSize={72} className="w-52" />
      <MoodSlider label="Team energy" labels={["Low", "Meh", "High"]} defaultValue={2} faceSize={72} className="w-52" />
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) => `<MoodSlider label="${props.label}" value={rating} onValueChange={setRating}${props.faceSize !== 112 ? ` faceSize={${props.faceSize}}` : ""} />`,
  propsTable: propDocs<MoodSliderProps>()([
    { name: "value", type: "number", description: "Selected step, 0 to labels.length - 1." },
    { name: "defaultValue", type: "number", default: "middle step", description: "Uncontrolled start step." },
    { name: "onValueChange", type: "(value: number) => void", description: "Called when the step changes." },
    { name: "labels", type: "string[]", default: "Awful … Great", description: "One label per step, saddest first." },
    { name: "label", type: "ReactNode", default: '"How did it go?"', description: "Question above the face; labels the slider." },
    { name: "name", type: "string", description: "Form field name; the step index is submitted." },
    { name: "faceSize", type: "number", default: "112", description: "Face size in px." },
    { name: "disabled", type: "boolean", description: "Disables the slider." },
  ]),
  keyboard: [
    { keys: "← → ↑ ↓", action: "Move one step" },
    { keys: "Home / End", action: "Saddest / happiest" },
  ],
  a11y: ["A native range input labelled by the question; aria-valuetext reads the mood (\"Good\"), not the number.", "The face is decorative and aria-hidden."],
  reducedMotion: "The face changes instantly with no tilt or label slide.",
  examples: [
    { title: "Support CSAT", description: "Inside a form, with a reply that follows the mood.", Demo: SupportDemo },
    { title: "Pulse check", description: "Custom labels and step counts.", Demo: PulseDemo },
  ],
};
export default item;
