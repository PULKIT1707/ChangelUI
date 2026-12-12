import { StrikeSwap, type StrikeSwapPlacement, type StrikeSwapProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { from: string; to: string; placement: StrikeSwapPlacement; duration: number; dimOld: boolean };
const defaults: DemoProps = { from: "$99", to: "$49", placement: "after", duration: 0.45, dimOld: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "from", label: "Old text", maxLength: 24 },
  { type: "text", prop: "to", label: "New text", maxLength: 24 },
  { type: "select", prop: "placement", label: "Placement", options: ["after", "above"] },
  { type: "number", prop: "duration", label: "Strike (s)", min: 0.1, max: 2, step: 0.05 },
  { type: "boolean", prop: "dimOld", label: "Dim old text" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-pui-2xl border border-pui-border bg-pui-surface p-8 text-center shadow-sm">
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-pui-muted-foreground">Pro plan, yearly</p>
      <StrikeSwap as="p" from={props.from} to={props.to} placement={props.placement} duration={props.duration} dimOld={props.dimOld} className="text-5xl font-bold tracking-tight text-pui-foreground" />
      <p className="m-0 text-sm text-pui-muted-foreground">Launch week price, ends Sunday.</p>
    </div>
  );
}

function Mini() {
  return <StrikeSwap trigger="mount" from="$99" to="$49" className="text-2xl font-bold text-pui-foreground" />;
}

function HeadlineDemo() {
  const [k, setK] = useState(0);
  return (
    <div className="flex flex-col items-start gap-3">
      <h3 key={k} className="m-0 text-3xl font-bold tracking-tight text-pui-foreground">
        Software that <StrikeSwap trigger="mount" placement="above" from="impresses" to="helps" delay={0.3} /> people
      </h3>
      <button type="button" onClick={() => setK((v) => v + 1)} className="rounded-pui-md border border-pui-border bg-pui-surface px-3 py-1.5 text-sm text-pui-foreground hover:bg-pui-muted">
        Replay
      </button>
    </div>
  );
}

function RenameDemo() {
  return (
    <p className="m-0 text-sm text-pui-foreground">
      Your plan is now called <StrikeSwap trigger="mount" from="Basic" to="Starter" oldLabel="renamed from" newLabel="to" color="var(--pui-success-text)" strikeColor="var(--pui-muted-foreground)" />. Nothing else changes.
    </p>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<StrikeSwap from="${p.from}" to="${p.to}"${p.placement !== "after" ? ` placement="${p.placement}"` : ""}${p.duration !== 0.45 ? ` duration={${p.duration}}` : ""}${p.dimOld ? "" : " dimOld={false}"} />`,
  propsTable: propDocs<StrikeSwapProps>()([
    { name: "from", type: "ReactNode", description: "Old text that gets struck out.", required: true },
    { name: "to", type: "ReactNode", description: "New text.", required: true },
    { name: "placement", type: '"after" | "above"', default: '"after"', description: "New text after the old one, or scribbled above it." },
    { name: "strikeColor", type: "string", default: "danger token", description: "Color of the strike line." },
    { name: "color", type: "string", default: "primary text token", description: "Color of the new text." },
    { name: "duration", type: "number", default: "0.45", description: "Seconds the strike takes to draw." },
    { name: "dimOld", type: "boolean", default: "true", description: "Fade the old text once struck." },
    { name: "oldLabel", type: "string", default: '"was"', description: "Spoken before the old text." },
    { name: "newLabel", type: "string", default: '"now"', description: "Spoken before the new text." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "trigger", type: '"mount" | "inView"', default: '"inView"', description: "When the swap plays." },
    { name: "delay", type: "number", default: "0", description: "Start delay in seconds." },
  ]),
  a11y: [
    "Uses real <del> and <ins>, with sr-only \"was\" and \"now\" words, because most screen readers do not announce deletions on their own.",
    "The strike line is an aria-hidden SVG; the new text uses the primary text token, which meets text contrast.",
  ],
  reducedMotion: "The old text is shown already struck and the new text is in place.",
  examples: [
    { title: "Headline correction", description: "Scribbled above a word in a heading.", Demo: HeadlineDemo },
    { title: "Renamed plan", description: "Custom spoken words inside a sentence.", Demo: RenameDemo },
  ],
};

export default item;
