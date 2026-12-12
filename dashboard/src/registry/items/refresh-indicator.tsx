import { RefreshIndicator, type RefreshIndicatorProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { size: string; autoSeconds: number; staleMinutes: number; failNext: boolean };
const defaults: DemoProps = { size: "md", autoSeconds: 30, staleMinutes: 5, failNext: false };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "size", label: "Size", options: ["sm", "md"] },
  { type: "number", prop: "autoSeconds", label: "Auto refresh (s, 0 = off)", min: 0, max: 120, step: 5 },
  { type: "number", prop: "staleMinutes", label: "Stale after (min)", min: 1, max: 30, step: 1 },
  { type: "boolean", prop: "failNext", label: "Fail refreshes" },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function useLoader(initialAgeMs: number, fail = false) {
  const [updated, setUpdated] = React.useState<number | null>(() => Date.now() - initialAgeMs);
  const failRef = React.useRef(fail);
  React.useEffect(() => {
    failRef.current = fail;
  }, [fail]);
  const refresh = React.useCallback(async () => {
    await wait(900);
    if (failRef.current) throw new Error("Network error");
    setUpdated(Date.now());
  }, []);
  return { updated, refresh };
}

function Preview({ props }: { props: DemoProps }) {
  const { updated, refresh } = useLoader(140_000, props.failNext);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-pui-lg border border-pui-border p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-semibold text-pui-foreground">Revenue today</p>
          <p className="m-0 text-2xl font-semibold tabular-nums text-pui-foreground">$12,480</p>
        </div>
        <RefreshIndicator
          lastUpdated={updated}
          onRefresh={refresh}
          size={props.size as "sm" | "md"}
          intervalMs={props.autoSeconds > 0 ? props.autoSeconds * 1000 : undefined}
          staleAfterMs={props.staleMinutes * 60_000}
        />
      </div>
      <p className="m-0 text-xs text-pui-muted-foreground">Hover the label for the exact time. Switch tabs and the countdown pauses.</p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <RefreshIndicator lastUpdated={null} onRefresh={() => undefined} />
    </div>
  );
}

/** Stale data: loaded 12 minutes ago, past the 5 minute threshold. */
function StaleDemo() {
  const { updated, refresh } = useLoader(12 * 60_000);
  return (
    <div className="flex w-full items-center justify-between gap-3 rounded-pui-lg border border-pui-border px-4 py-3">
      <span className="text-sm font-medium text-pui-foreground">Inventory levels</span>
      <RefreshIndicator lastUpdated={updated} onRefresh={refresh} size="sm" />
    </div>
  );
}

/** Live ops table header: auto refresh every 10 s. */
function LiveDemo() {
  const { updated, refresh } = useLoader(0);
  return (
    <div className="flex w-full items-center justify-between gap-3 rounded-pui-lg border border-pui-border px-4 py-3">
      <span className="text-sm font-medium text-pui-foreground">Open incidents · 3</span>
      <RefreshIndicator lastUpdated={updated} onRefresh={refresh} intervalMs={10_000} size="sm" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<RefreshIndicator\n  lastUpdated={data.fetchedAt}\n  onRefresh={() => refetch()}${props.autoSeconds > 0 ? `\n  intervalMs={${props.autoSeconds * 1000}}` : ""}${props.staleMinutes !== 5 ? `\n  staleAfterMs={${props.staleMinutes * 60_000}}` : ""}${props.size !== "md" ? `\n  size="${props.size}"` : ""}\n/>`,
  propsTable: propDocs<RefreshIndicatorProps>()([
    { name: "lastUpdated", type: "number | Date | string | null", required: true, description: "When the data was last loaded." },
    { name: "onRefresh", type: "() => unknown", required: true, description: "Loads fresh data; a promise keeps the spinner, a rejection shows Retry." },
    { name: "intervalMs", type: "number", description: "Auto refresh cadence; the ring fills toward the next run and pauses in hidden tabs." },
    { name: "staleAfterMs", type: "number", default: "300000", description: "Age after which the pill turns to the warning tone." },
    { name: "locale", type: "string", default: '"en"', description: "Locale for the relative label." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Text size." },
  ]),
  keyboard: [{ keys: "Enter / Space", action: "Refresh now, or Retry after a failure" }],
  a11y: [
    "The label is a status region, so a finished or failed refresh is announced.",
    "The button's name includes the seconds until the next auto refresh; stale data adds a screen-reader note.",
    "The exact time is in the title tooltip; nothing relies on color alone (stale and error add a dot and text).",
  ],
  reducedMotion: "The icon stops spinning, the ring steps instead of gliding and labels swap without sliding.",
  examples: [
    { title: "Stale data", description: "Loaded 12 minutes ago, past the threshold.", Demo: StaleDemo },
    { title: "Live table", description: "Auto refresh every 10 seconds.", Demo: LiveDemo },
  ],
};

export default item;
