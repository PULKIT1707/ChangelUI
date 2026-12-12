import { AllocationBar, type AllocationBarProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = {
  step: number;
  minShare: number;
  total: number;
};

const defaults: DemoProps = { step: 1, minShare: 5, total: 24000 };

const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "step", label: "Step", min: 1, max: 10, step: 1 },
  { type: "number", prop: "minShare", label: "Min share", min: 0, max: 20, step: 1 },
  { type: "number", prop: "total", label: "Budget", min: 1000, max: 100000, step: 1000 },
];

const channels = [
  { id: "search", label: "Search ads" },
  { id: "social", label: "Social" },
  { id: "email", label: "Email" },
  { id: "events", label: "Events" },
];

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState<number[]>([40, 30, 20, 10]);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 rounded-pui-lg border border-pui-border bg-pui-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-pui-foreground">Q3 marketing budget</span>
        <span className="text-xs text-pui-muted-foreground tabular-nums">{usd(props.total)} total · always 100%</span>
      </div>
      <AllocationBar
        label="Q3 marketing budget"
        segments={channels}
        value={value}
        onValueChange={setValue}
        step={props.step}
        minShare={props.minShare}
        total={props.total}
        formatAmount={usd}
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-72">
      <AllocationBar segments={channels.slice(0, 3)} defaultValue={[50, 30, 20]} />
    </div>
  );
}

/** A two-way split doubles as a weighted A/B traffic control. */
function TrafficDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <span className="text-sm font-medium text-pui-foreground">Checkout experiment traffic</span>
      <AllocationBar label="Experiment traffic" segments={[{ id: "a", label: "Control" }, { id: "b", label: "New checkout" }]} defaultValue={[90, 10]} step={5} />
    </div>
  );
}

/** Units instead of percent: split 40 engineering hours. */
function HoursDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <span className="text-sm font-medium text-pui-foreground">Sprint capacity (40 h)</span>
      <AllocationBar
        label="Sprint capacity"
        max={40}
        total={40}
        formatAmount={(h) => `${Math.round(h)} h`}
        segments={[{ id: "f", label: "Features" }, { id: "b", label: "Bugs" }, { id: "d", label: "Tech debt" }]}
        defaultValue={[24, 10, 6]}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `const [split, setSplit] = useState([40, 30, 20, 10]);\n\n<AllocationBar\n  segments={[\n    { id: "search", label: "Search ads" },\n    { id: "social", label: "Social" },\n    { id: "email", label: "Email" },\n    { id: "events", label: "Events" },\n  ]}\n  value={split}\n  onValueChange={setSplit}${props.step !== 1 ? `\n  step={${props.step}}` : ""}${props.minShare ? `\n  minShare={${props.minShare}}` : ""}\n  total={${props.total}}\n/>`,
  propsTable: propDocs<AllocationBarProps>()([
    { name: "segments", type: "AllocationSegment[]", description: "{ id, label, color? }; colors default to the chart palette." },
    { name: "value", type: "number[]", description: "Controlled shares, one per segment, summing to max." },
    { name: "defaultValue", type: "number[]", default: "even split", description: "Uncontrolled start." },
    { name: "onValueChange", type: "(value: number[]) => void", description: "Fires on every divider move." },
    { name: "max", type: "number", default: "100", description: "The sum every split keeps." },
    { name: "step", type: "number", default: "1", description: "Arrow-key and drag increment (PageUp/Down moves 10 steps)." },
    { name: "minShare", type: "number", default: "0", description: "Smallest share a segment can shrink to." },
    { name: "total", type: "number", description: "Amount the bar stands for; the legend shows each share of it." },
    { name: "formatAmount", type: "(n: number) => string", description: "Formats legend amounts." },
    { name: "label", type: "string", default: '"Allocation"', description: "Accessible name of the group." },
  ]),
  keyboard: [
    { keys: "← / →", action: "Move the focused divider by one step" },
    { keys: "PageUp / PageDown", action: "Move by ten steps" },
    { keys: "Home / End", action: "Give all of the pair to the right or left segment" },
  ],
  a11y: [
    "Each divider is a slider named “Split between Ads and Email”.",
    "Value text reads both neighbours, e.g. “Ads 41%, Email 34%”.",
    "The legend repeats every share as text, so color is never the only cue.",
  ],
  reducedMotion: "Segments resize instantly instead of springing.",
  examples: [
    { title: "A/B traffic", description: "Two segments with a 5% step.", Demo: TrafficDemo },
    { title: "Hours, not percent", description: "max and total in hours.", Demo: HoursDemo },
  ],
};

export default item;
