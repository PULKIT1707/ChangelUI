import { LikertScale, type LikertScaleProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  points: "5" | "7" | "3";
  showProgress: boolean;
  required: boolean;
  disabled: boolean;
};

const defaults: DemoProps = { points: "5", showProgress: true, required: false, disabled: false };

const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "points", label: "Scale", options: ["5", "7", "3"] },
  { type: "boolean", prop: "showProgress", label: "Progress" },
  { type: "boolean", prop: "required", label: "Required" },
  { type: "boolean", prop: "disabled", label: "Disabled" },
];

const scales: Record<DemoProps["points"], string[] | undefined> = {
  "5": undefined,
  "7": ["Strongly disagree", "Disagree", "Somewhat disagree", "Neutral", "Somewhat agree", "Agree", "Strongly agree"],
  "3": ["Disagree", "Neutral", "Agree"],
};

const statements = [
  { id: "setup", label: "Setting up my workspace was easy" },
  { id: "find", label: "I can find what I need quickly" },
  { id: "speed", label: "The app feels fast" },
  { id: "recommend", label: "I would recommend it to a colleague" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <LikertScale
      key={props.points}
      legend="How much do you agree?"
      statements={statements}
      options={scales[props.points]}
      defaultValue={{ setup: 3 }}
      showProgress={props.showProgress}
      required={props.required}
      disabled={props.disabled}
      className="w-full max-w-3xl"
    />
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-64">
      <LikertScale legend="Quick survey" statements={statements.slice(0, 2)} options={["No", "Meh", "Yes"]} defaultValue={{ setup: 2 }} />
    </div>
  );
}

function Narrow() {
  return (
    <LikertScale
      legend="Onboarding feedback"
      statements={statements.slice(0, 2)}
      className="w-full max-w-sm"
    />
  );
}

function Controlled() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const done = Object.keys(answers).length === 2;
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <LikertScale legend="Support visit" statements={[{ id: "solved", label: "My problem was solved" }, { id: "kind", label: "The agent was friendly" }]} options={scales["3"]} value={answers} onValueChange={setAnswers} />
      <button
        type="button"
        disabled={!done}
        className="h-9 w-fit cursor-pointer rounded-pui-md bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send feedback
      </button>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<LikertScale\n  legend="How much do you agree?"\n  statements={[\n    { id: "setup", label: "Setting up my workspace was easy" },\n    { id: "speed", label: "The app feels fast" },\n  ]}${scales[p.points] ? `\n  options={${JSON.stringify(scales[p.points])}}` : ""}\n  value={answers}\n  onValueChange={setAnswers}${p.showProgress ? "" : "\n  showProgress={false}"}${p.required ? "\n  required" : ""}${p.disabled ? "\n  disabled" : ""}\n/>`,
  propsTable: propDocs<LikertScaleProps>()([
    { name: "legend", type: "ReactNode", required: true, description: "The question." },
    { name: "statements", type: "{ id, label }[]", required: true, description: "One row each." },
    { name: "options", type: "string[]", default: "5-point agree scale", description: "Negative to positive." },
    { name: "value", type: "Record<string, number>", description: "Option index by statement id." },
    { name: "defaultValue", type: "Record<string, number>", default: "{}", description: "Uncontrolled start." },
    { name: "onValueChange", type: "(value) => void", description: "Every answer change." },
    { name: "showProgress", type: "boolean", default: "true", description: "'3 of 5 answered' with a bar." },
    { name: "required", type: "boolean", default: "false", description: "Every row is required." },
    { name: "name", type: "string", description: "Form name prefix: name.id." },
    { name: "disabled", type: "boolean", description: "Disables the fieldset." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Next statement row" },
    { keys: "← → ↑ ↓", action: "Choose within a row (native radios)" },
  ],
  a11y: [
    "A <fieldset> with a legend; each row is a radiogroup named by its statement.",
    "Every radio has its option label, visible on narrow layouts and screen-reader-only when the column headers show.",
    "Progress is announced politely as rows are answered.",
  ],
  reducedMotion: "The progress bar and row checks change without animation.",
  examples: [
    { title: "Narrow container", description: "Labels move under each choice below 36rem (container query).", Demo: Narrow },
    { title: "Gate a submit", description: "Controlled; the button waits for every row.", Demo: Controlled, wide: true },
  ],
};

export default item;
