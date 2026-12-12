import { FillText, type FillTextProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; value: number; indeterminate: boolean; track: number };
const defaults: DemoProps = { text: "Importing contacts", value: 64, indeterminate: false, track: 0.25 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 32 },
  { type: "number", prop: "value", label: "Value", min: 0, max: 100, step: 1 },
  { type: "boolean", prop: "indeterminate", label: "Indeterminate" },
  { type: "number", prop: "track", label: "Track opacity", min: 0, max: 0.6, step: 0.05 },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <FillText
        value={props.indeterminate ? undefined : props.value}
        track={props.track}
        className="text-5xl font-extrabold tracking-tight text-pui-foreground sm:text-7xl"
      >
        {props.text || "Importing contacts"}
      </FillText>
      <p className="m-0 text-sm tabular-nums text-pui-muted-foreground">
        {props.indeterminate ? "Preparing…" : `${props.value}% done`}
      </p>
    </div>
  );
}

function Mini() {
  return (
    <FillText aria-hidden="true" value={62} className="text-4xl font-extrabold tracking-tight text-pui-foreground">
      Loading
    </FillText>
  );
}

/** A real upload: files tick in, the headline fills and turns into "Done". */
function UploadDemo() {
  const total = 8;
  const [done, setDone] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setDone((d) => {
        if (d + 1 >= total) setRunning(false);
        return Math.min(total, d + 1);
      });
    }, 450);
    return () => clearInterval(id);
  }, [running]);
  const finished = done >= total;
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-card p-5">
      <FillText
        value={done}
        max={total}
        label="Upload progress"
        valueText={`${done} of ${total} files`}
        fill={finished ? "linear-gradient(90deg,var(--pui-success),var(--pui-success))" : undefined}
        className="text-3xl font-bold tracking-tight text-pui-foreground"
      >
        {finished ? "All files uploaded" : "Uploading photos"}
      </FillText>
      <p className="m-0 text-sm tabular-nums text-pui-muted-foreground">
        {done} of {total} files
      </p>
      <button
        type="button"
        disabled={running}
        onClick={() => {
          setDone(0);
          setRunning(true);
        }}
        className="self-start rounded-pui-md bg-pui-primary px-3 py-1.5 text-sm font-medium text-pui-primary-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        {done === 0 ? "Start upload" : running ? "Uploading…" : "Upload again"}
      </button>
    </div>
  );
}

/** Unknown duration: a highlight sweeps through the letters. */
function WaitingDemo() {
  return (
    <FillText label="Connecting to your workspace" className="text-2xl font-semibold text-pui-foreground">
      Connecting to your workspace…
    </FillText>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<FillText${props.indeterminate ? "" : ` value={${props.value}}`}${props.track !== 0.25 ? ` track={${props.track}}` : ""} className="text-7xl font-extrabold">\n  ${props.text || "Importing contacts"}\n</FillText>`,
  propsTable: propDocs<FillTextProps>()([
    { name: "value", type: "number", description: "Progress from 0 to max. Leave undefined for an indeterminate sweep." },
    { name: "max", type: "number", default: "100", description: "Upper bound of value." },
    { name: "label", type: "string", default: "the text", description: "Accessible name of the progress bar." },
    { name: "valueText", type: "string", default: '"64%"', description: "Human-readable value read by screen readers." },
    { name: "fill", type: "string", default: "theme gradient", description: "CSS background painted into the filled letters." },
    { name: "track", type: "number", default: "0.25", description: "Opacity of the unfilled letters." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag. Keep it non-heading: the element is a progressbar." },
  ]),
  a11y: [
    "The element is role=progressbar with aria-valuenow, min, max and a valuetext such as 3 of 8 files.",
    "Without a value it is an indeterminate progressbar (no aria-valuenow).",
    "The filled copy is aria-hidden; forced-colors mode paints it in the Highlight color.",
  ],
  reducedMotion: "The fill jumps to each value and the indeterminate sweep is replaced by the plain track.",
  examples: [
    { title: "Upload", description: "Counts files and turns green when done.", Demo: UploadDemo },
    { title: "Indeterminate", description: "A sweep when the duration is unknown.", Demo: WaitingDemo },
  ],
};
export default item;
