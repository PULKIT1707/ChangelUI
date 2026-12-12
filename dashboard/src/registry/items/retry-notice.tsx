import { RetryNotice, type RetryNoticeProps } from "changelui";
import { useRef, useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  failures: number;
  firstDelay: number;
  autoRetry: boolean;
};
const defaults: DemoProps = { failures: 2, firstDelay: 3, autoRetry: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "number", prop: "failures", label: "Attempts that fail", min: 0, max: 5, step: 1 },
  { type: "number", prop: "firstDelay", label: "First delay (s)", min: 1, max: 10, step: 1 },
  { type: "boolean", prop: "autoRetry", label: "Auto retry" },
];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
function Preview({ props }: { props: DemoProps }) {
  const [run, setRun] = useState(0);
  const tries = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const d = props.firstDelay;
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-pui-xl border border-pui-border bg-pui-surface p-4 shadow-pui-sm">
        <p className="m-0 mb-3 text-sm font-semibold text-pui-foreground">Invoices</p>
        {loaded ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-pui-foreground">
            {["INV-2041 · $1,280.00 · Paid", "INV-2042 · $640.00 · Due Nov 30", "INV-2043 · $96.00 · Draft"].map((r) => (
              <li key={r} className="rounded-pui-md bg-pui-muted/50 px-3 py-2">
                {r}
              </li>
            ))}
          </ul>
        ) : null}
        <RetryNotice
          key={`${run}-${props.failures}-${d}-${props.autoRetry}`}
          className={loaded ? "mt-3" : undefined}
          title="Couldn't load invoices"
          message="The billing service took too long to respond."
          delays={[d, d * 2, d * 4, d * 8]}
          autoRetry={props.autoRetry}
          onRetry={async () => {
            await wait(700);
            tries.current += 1;
            if (tries.current <= props.failures) throw new Error("timeout");
          }}
          onRecovered={() => setLoaded(true)}
        />
      </div>
      <button
        type="button"
        onClick={() => {
          tries.current = 0;
          setLoaded(false);
          setRun((r) => r + 1);
        }}
        className="self-start rounded-pui-md border border-pui-border px-2.5 py-1 text-xs text-pui-foreground hover:bg-pui-muted"
      >
        Reset demo
      </button>
    </div>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-80 scale-90">
      <RetryNotice delays={[30]} onRetry={() => undefined} title="Couldn't sync" />
    </div>
  );
}
/** Retries run out: a final manual Retry stays available. */
function ExhaustedDemo() {
  return <RetryNotice title="Couldn't reach the payment provider" message="Your card hasn't been charged." delays={[1, 2]} onRetry={() => wait(400).then(() => Promise.reject(new Error("down")))} />;
}
/** Manual only: for actions people should trigger themselves, like resending an email. */
function ManualDemo() {
  return <RetryNotice title="Couldn't send the invite" message="ana@acme.io's mail server refused the message." autoRetry={false} onRetry={() => wait(600)} recoveredLabel="Invite sent." />;
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<RetryNotice\n  title="Couldn't load invoices"\n  message="The billing service took too long to respond."\n  delays={[${[1, 2, 4, 8].map((m) => m * props.firstDelay).join(", ")}]}${props.autoRetry ? "" : "\n  autoRetry={false}"}\n  onRetry={() => refetch()}\n  onRecovered={() => setError(null)}\n/>`,
  propsTable: propDocs<RetryNoticeProps>()([
    { name: "onRetry", type: "() => unknown", description: "Resolve to recover; reject to schedule the next attempt." },
    { name: "delays", type: "number[]", default: "[2, 5, 10, 30]", description: "Seconds before each automatic attempt." },
    { name: "title", type: "ReactNode", default: '"Couldn\'t load this"', description: "Heading." },
    { name: "message", type: "ReactNode", description: "The reason in plain words." },
    { name: "autoRetry", type: "boolean", default: "true", description: "Count down right away." },
    { name: "onRecovered", type: "() => void", description: "Called after a retry succeeds." },
    { name: "recoveredLabel", type: "ReactNode", default: '"Loaded. You\'re back on track."', description: "Shown after recovery." },
  ]),
  keyboard: [{ keys: "Tab", action: "Move between Stop and Retry now" }],
  a11y: [
    "A visually hidden status line announces state changes (retrying, still failing with the next delay, stopped, recovered) without reading every second of the countdown.",
    "The countdown ring is decorative; the text beside it carries the same information.",
  ],
  reducedMotion: "The ring drains in steps and the icon swaps without scaling.",
  examples: [
    { title: "Retries run out", description: "Back-off stops and a manual Retry remains.", Demo: ExhaustedDemo },
    { title: "Manual only", description: "No countdown; the user decides.", Demo: ManualDemo },
  ],
};
export default item;
