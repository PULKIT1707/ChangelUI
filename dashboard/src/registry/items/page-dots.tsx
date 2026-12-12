import { PageDots, type PageDotsProps } from "changelui";
import { useEffect, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { count: number; maxVisible: number; variant: "default" | "light" };
const defaults: DemoProps = { count: 12, maxVisible: 7, variant: "default" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "count", label: "Pages", min: 2, max: 30, step: 1 },
  { type: "number", prop: "maxVisible", label: "Max visible", min: 3, max: 11, step: 1 },
  { type: "select", prop: "variant", label: "Variant", options: ["default", "light"] },
];

const HUES = ["var(--pui-primary)", "var(--pui-info)", "var(--pui-success)", "var(--pui-warning)", "var(--pui-danger)"];

function Slide({ index, count }: { index: number; count: number }) {
  return (
    <div
      className="flex h-48 w-full items-center justify-center rounded-pui-xl text-2xl font-semibold text-pui-primary-foreground"
      style={{ background: `linear-gradient(135deg, ${HUES[index % HUES.length]}, var(--pui-foreground))` }}
    >
      {index + 1} / {count}
    </div>
  );
}

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = useState(0);
  const count = Math.max(2, props.count);
  const current = Math.min(value, count - 1);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="relative w-full">
        <Slide index={current} count={count} />
        {props.variant === "light" ? (
          <PageDots
            className="absolute bottom-3 left-1/2 -translate-x-1/2"
            count={count}
            value={current}
            onValueChange={setValue}
            maxVisible={props.maxVisible}
            variant="light"
            label="Slides"
          />
        ) : null}
      </div>
      {props.variant === "default" ? (
        <PageDots count={count} value={current} onValueChange={setValue} maxVisible={props.maxVisible} label="Slides" />
      ) : null}
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <PageDots count={9} defaultValue={4} maxVisible={7} />
    </div>
  );
}

function Autoplay() {
  const [state, setState] = useState({ page: 0, t: 0 });
  useEffect(() => {
    const id = window.setInterval(
      () => setState((s) => (s.t >= 1 ? { page: (s.page + 1) % 5, t: 0 } : { page: s.page, t: Math.min(1, s.t + 0.05) })),
      150,
    );
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <Slide index={state.page} count={5} />
      <PageDots count={5} value={state.page} onValueChange={(page) => setState({ page, t: 0 })} progress={state.t} label="Highlights" />
    </div>
  );
}

function Onboarding() {
  const [step, setStep] = useState(0);
  const steps = ["Welcome", "Invite your team", "Connect your calendar", "You're set"];
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
      <p className="m-0 text-base font-semibold text-pui-foreground">{steps[step]}</p>
      <PageDots count={steps.length} value={step} onValueChange={setStep} label="Onboarding steps" getDotLabel={(i, n) => `Step ${i} of ${n}: ${steps[i - 1]}`} />
      <button
        type="button"
        onClick={() => setStep((s) => (s + 1) % steps.length)}
        className="h-9 cursor-pointer rounded-pui-md border-0 bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-pui-ring"
      >
        {step === steps.length - 1 ? "Start over" : "Next"}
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
    `<PageDots count={${p.count}} value={page} onValueChange={setPage}${p.maxVisible !== 7 ? ` maxVisible={${p.maxVisible}}` : ""}${p.variant !== "default" ? ` variant="${p.variant}"` : ""} label="Slides" />`,
  propsTable: propDocs<PageDotsProps>()([
    { name: "count", type: "number", required: true, description: "Number of pages." },
    { name: "value", type: "number", description: "Active page, zero-based (controlled)." },
    { name: "defaultValue", type: "number", default: "0", description: "Initial page." },
    { name: "onValueChange", type: "(index: number) => void", description: "Called on click or arrow keys." },
    { name: "maxVisible", type: "number", default: "7", description: "Dots shown at once before the window slides." },
    { name: "progress", type: "number", description: "0 to 1: fills the active pill (autoplay timers)." },
    { name: "variant", type: '"default" | "light"', default: '"default"', description: "light for photos and video." },
    { name: "label", type: "string", default: '"Pages"', description: "Accessible name of the group." },
    { name: "getDotLabel", type: "(index, count) => string", default: "Page i of n", description: "Accessible name of each dot." },
  ]),
  keyboard: [
    { keys: "← / →", action: "Previous or next page" },
    { keys: "Home / End", action: "First or last page" },
  ],
  a11y: [
    "A labelled group of buttons; the active dot has aria-current and is the only tab stop.",
    "Each dot is named (\"Page 3 of 12\", or your own text such as step names).",
    "Hit areas are 20px tall even though the dots are 7px.",
  ],
  reducedMotion: "The pill and window change without springs.",
  examples: [
    { title: "Autoplay timer", description: "progress fills the active pill, like stories.", Demo: Autoplay },
    { title: "Onboarding steps", description: "Custom dot names read out each step.", Demo: Onboarding },
  ],
};
export default item;
