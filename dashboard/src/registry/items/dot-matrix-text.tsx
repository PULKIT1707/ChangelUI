import { DotMatrixText, type DotMatrixTextProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { text: string; dotSize: number; gap: number; unlit: number; glow: boolean; scan: number };
const defaults: DemoProps = { text: "NOW BOARDING", dotSize: 6, gap: 2, unlit: 0.12, glow: true, scan: 12 };
const controls: ControlSpec<DemoProps>[] = [
  { type: "text", prop: "text", label: "Text", maxLength: 18 },
  { type: "number", prop: "dotSize", label: "Dot (px)", min: 2, max: 12, step: 1 },
  { type: "number", prop: "gap", label: "Gap (px)", min: 0, max: 6, step: 1 },
  { type: "number", prop: "unlit", label: "Unlit opacity", min: 0, max: 0.5, step: 0.02 },
  { type: "number", prop: "scan", label: "Scan (ms / column)", min: 0, max: 40, step: 2 },
  { type: "boolean", prop: "glow", label: "Glow" },
];

function Preview({ props }: { props: DemoProps }) {
  return (
    <div data-theme="dark" className="rounded-pui-xl border border-pui-border bg-pui-background px-6 py-5 text-pui-warning shadow-inner">
      <DotMatrixText
        as="h2"
        dotSize={props.dotSize}
        gap={props.gap}
        unlit={props.unlit}
        glow={props.glow}
        scan={props.scan}
      >
        {props.text || "NOW BOARDING"}
      </DotMatrixText>
    </div>
  );
}

function Mini() {
  return (
    <DotMatrixText aria-hidden="true" trigger="mount" dotSize={3} gap={1} className="text-pui-primary">
      LED
    </DotMatrixText>
  );
}

const FLIGHTS = [
  { time: "09:40", dest: "LISBON", gate: "B12", status: "BOARDING" },
  { time: "10:05", dest: "OSLO", gate: "C3", status: "DELAYED" },
  { time: "10:20", dest: "KYOTO", gate: "A7", status: "ON TIME" },
];

/** A departures board whose status column rescans when it changes. */
function BoardDemo() {
  const [delayed, setDelayed] = React.useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div data-theme="dark" className="rounded-pui-xl border border-pui-border bg-pui-background p-4 text-pui-warning">
        <table className="w-full border-collapse">
          <caption className="sr-only">Departures</caption>
          <thead className="sr-only">
            <tr>
              <th>Time</th>
              <th>Destination</th>
              <th>Gate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {FLIGHTS.map((f, i) => (
              <tr key={f.time}>
                {[f.time, f.dest, f.gate].map((v) => (
                  <td key={v} className="py-1 pr-4">
                    <DotMatrixText dotSize={3} gap={1} glow={false}>
                      {v}
                    </DotMatrixText>
                  </td>
                ))}
                <td className={i === 1 && delayed ? "py-1 text-pui-danger" : "py-1 text-pui-success"}>
                  <DotMatrixText dotSize={3} gap={1} scan={20}>
                    {i === 1 ? (delayed ? "CANCELLED" : f.status) : f.status}
                  </DotMatrixText>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={() => setDelayed((d) => !d)}
        className="self-start rounded-pui-md border border-pui-border bg-pui-background px-3 py-1.5 text-sm text-pui-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring"
      >
        {delayed ? "Restore Oslo flight" : "Cancel Oslo flight"}
      </button>
    </div>
  );
}

/** A live queue counter that ticks every two seconds. */
function CounterDemo() {
  const [n, setN] = React.useState(42);
  React.useEffect(() => {
    const id = setInterval(() => setN((v) => (v >= 60 ? 42 : v + 1)), 2000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex items-center gap-4 rounded-pui-xl border border-pui-border bg-pui-card px-5 py-4">
      <span className="text-sm text-pui-muted-foreground">Now serving</span>
      <DotMatrixText dotSize={7} gap={2} className="text-pui-primary" aria-live="polite">
        {`A${n}`}
      </DotMatrixText>
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<DotMatrixText${props.dotSize !== 6 ? ` dotSize={${props.dotSize}}` : ""}${props.gap !== 2 ? ` gap={${props.gap}}` : ""}${props.unlit !== 0.12 ? ` unlit={${props.unlit}}` : ""}${props.glow ? "" : " glow={false}"}${props.scan !== 12 ? ` scan={${props.scan}}` : ""} className="text-pui-warning">\n  ${props.text || "NOW BOARDING"}\n</DotMatrixText>`,
  propsTable: propDocs<DotMatrixTextProps>()([
    { name: "children", type: "string | number", description: "The value. Upper-cased; unknown characters show as ?." },
    { name: "as", type: "TextTag", default: '"span"', description: "Rendered tag." },
    { name: "dotSize", type: "number", default: "6", description: "Dot diameter in px." },
    { name: "gap", type: "number", default: "2", description: "Space between dots in px." },
    { name: "unlit", type: "number", default: "0.12", description: "Opacity of the unlit dots that form the board." },
    { name: "glow", type: "boolean", default: "true", description: "Soft LED glow in the current text color." },
    { name: "scan", type: "number", default: "12", description: "Milliseconds between columns when a new value scans in." },
    { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "When the board first lights up." },
  ]),
  a11y: [
    "The value is real text in a visually hidden span; the dot grid is an aria-hidden SVG.",
    "Add aria-live to the element when the value updates on its own, like a queue counter.",
    "Dots use currentColor, so set a color with enough contrast against the board.",
  ],
  reducedMotion: "Values appear at once with no column scan.",
  examples: [
    { title: "Departures board", description: "Statuses rescan when they change.", Demo: BoardDemo },
    { title: "Queue counter", description: "A live ticket number announced politely.", Demo: CounterDemo },
  ],
};
export default item;
