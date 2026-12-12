import { ReceiptPrinter, type ReceiptPrinterProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = { duration: number; steps: number; housing: boolean; zigzag: boolean };
const defaults: DemoProps = { duration: 2.4, steps: 14, housing: true, zigzag: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "duration", label: "Duration (s)", min: 0.5, max: 6, step: 0.1 },
  { type: "number", prop: "steps", label: "Motor steps", min: 1, max: 40, step: 1 },
  { type: "boolean", prop: "housing", label: "Printer body" },
  { type: "boolean", prop: "zigzag", label: "Torn edge" },
];
const LINES = [
  ["Flat white", "4.20"],
  ["Cardamom bun", "3.80"],
  ["Oat milk", "0.40"],
] as const;
function Receipt() {
  return (
    <>
      <p className="m-0 text-center text-sm font-bold tracking-[0.2em]">CORNER CAFE</p>
      <p className="m-0 text-center text-[11px] text-pui-muted-foreground">12 Dec 2026 · 08:41 · Till 2</p>
      <hr className="my-3 border-0 border-t border-dashed border-pui-border" />
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-1">
        {LINES.map(([k, v]) => (
          <React.Fragment key={k}>
            <dt>{k}</dt>
            <dd className="m-0 text-right tabular-nums">{v}</dd>
          </React.Fragment>
        ))}
      </dl>
      <hr className="my-3 border-0 border-t border-dashed border-pui-border" />
      <p className="m-0 flex justify-between font-bold">
        <span>Total</span>
        <span className="tabular-nums">€8.40</span>
      </p>
      <p className="m-0 mt-3 text-center text-[11px] text-pui-muted-foreground">Thank you. See you tomorrow.</p>
    </>
  );
}
function Preview({ props }: { props: DemoProps }) {
  const [done, setDone] = React.useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ReceiptPrinter {...props} label="Corner cafe" onPrinted={() => setDone(true)}>
        <Receipt />
      </ReceiptPrinter>
      <p className="m-0 text-xs text-pui-muted-foreground" aria-live="polite">
        {done ? "Printed." : "Printing..."}
      </p>
    </div>
  );
}
function Mini() {
  return (
    <ReceiptPrinter trigger="mount" duration={1.2} className="pointer-events-none w-40 origin-top scale-[0.7]">
      <p className="m-0 text-center font-bold">TOTAL €8.40</p>
    </ReceiptPrinter>
  );
}
function StatsDemo() {
  return (
    <ReceiptPrinter label="Your year" duration={3} steps={20} className="max-w-[17rem]">
      <p className="m-0 text-center text-sm font-bold tracking-[0.2em]">2026 WRAPPED</p>
      <hr className="my-3 border-0 border-t border-dashed border-pui-border" />
      <p className="m-0 flex justify-between"><span>Tasks closed</span><span className="tabular-nums">1,284</span></p>
      <p className="m-0 flex justify-between"><span>Longest streak</span><span className="tabular-nums">41 days</span></p>
      <p className="m-0 flex justify-between"><span>Busiest day</span><span>Tuesday</span></p>
      <hr className="my-3 border-0 border-t border-dashed border-pui-border" />
      <p className="m-0 text-center font-bold">TOP 3% OF TEAMS</p>
    </ReceiptPrinter>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (p) =>
    `<ReceiptPrinter label="Corner cafe"${p.duration !== 2.4 ? ` duration={${p.duration}}` : ""}${p.steps !== 14 ? ` steps={${p.steps}}` : ""}${p.housing ? "" : " housing={false}"}${p.zigzag ? "" : " zigzag={false}"} onPrinted={() => setDone(true)}>\n  <p>CORNER CAFE</p>\n  {/* lines, totals, thank-you */}\n</ReceiptPrinter>`,
  propsTable: propDocs<ReceiptPrinterProps>()([
    { name: "children", type: "ReactNode", description: "What is printed.", required: true },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When printing starts." },
    { name: "duration", type: "number", default: "2.4", description: "Seconds the paper takes to come out." },
    { name: "steps", type: "number", default: "14", description: "Motor steps (1 to 40)." },
    { name: "delay", type: "number", default: "0.2", description: "Seconds before printing." },
    { name: "housing", type: "boolean", default: "true", description: "Printer body with a slot." },
    { name: "label", type: "ReactNode", description: "Small text on the printer body." },
    { name: "zigzag", type: "boolean", default: "true", description: "Torn zigzag bottom edge." },
    { name: "onPrinted", type: "() => void", description: "Called once the paper is fully out." },
  ]),
  a11y: ["The receipt is real text in the DOM from the start; the root is aria-busy while printing.", "The printer body, light and torn edge are decorative."],
  reducedMotion: "No feeding: the receipt is shown in place at once.",
  examples: [{ title: "Year in review", description: "A slower, finer feed for a recap.", Demo: StatsDemo }],
};
export default item;
